
const Complaint = require("../models/Complaint");
const cloudinary = require("../config/cloudinary");

const {
  analyzeCivicImage,
} = require("../services/geminiService");

const {
  calculatePriority,
} = require("../services/priorityService");

const {
  findPossibleDuplicates,
} = require("../services/duplicateService");

// ==========================================
// CREATE COMPLAINT
// ==========================================

exports.createComplaint = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      address,
      latitude,
      longitude,
    } = req.body;

    // 1. Validate required fields
    if (
      !title?.trim() ||
      !description?.trim() ||
      !category ||
      !address?.trim() ||
      latitude === undefined ||
      longitude === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "All complaint fields are required",
      });
    }

    // 2. Validate coordinates
    const lat = Number(latitude);
    const lng = Number(longitude);

    if (
      !Number.isFinite(lat) ||
      !Number.isFinite(lng) ||
      lat < -90 ||
      lat > 90 ||
      lng < -180 ||
      lng > 180
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid location coordinates",
      });
    }

    // 3. Validate category
    const allowedCategories = [
      "Pothole",
      "Garbage",
      "Water Leakage",
      "Streetlight",
      "Drainage",
      "Road Damage",
      "Other",
    ];

    if (!allowedCategories.includes(category)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint category",
      });
    }

    // 4. Check image
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a complaint photograph",
      });
    }

    // 5. Gemini AI image analysis
    let aiAnalysis = null;

    try {
      console.log("Starting Gemini AI image analysis...");

      aiAnalysis = await analyzeCivicImage(
        req.file.buffer,
        req.file.mimetype
      );

      console.log("Gemini AI analysis completed:", aiAnalysis);

    } catch (aiError) {
      console.error("========== GEMINI AI ERROR ==========");
      console.error("Message:", aiError.message);
      console.error("Stack:", aiError.stack);
      console.error("=====================================");

      // AI failure must not prevent complaint submission.
      aiAnalysis = null;
    }

    // 6. Upload image to Cloudinary
    console.log("Uploading complaint image to Cloudinary...");

    const uploadResult = await new Promise((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          {
            folder: "nagariklens/complaints",
            resource_type: "image",
          },
          (error, result) => {
            if (error) {
              return reject(error);
            }

            resolve(result);
          }
        )
        .end(req.file.buffer);
    });

    const imageUrl = uploadResult.secure_url;

    console.log("Cloudinary image uploaded successfully.");

    // 7. Prepare AI analysis for MongoDB
    const savedAIAnalysis = aiAnalysis
      ? {
          ...aiAnalysis,
          analyzedAt: new Date(),
        }
      : undefined;

    // 8. Synchronize AI suggestions
    const finalSeverity =
      aiAnalysis &&
      ["Low", "Medium", "High", "Critical"].includes(
        aiAnalysis.severity
      )
        ? aiAnalysis.severity
        : "Medium";

    const finalDepartment =
      aiAnalysis?.isCivicIssue === true &&
      typeof aiAnalysis.department === "string" &&
      aiAnalysis.department.trim() &&
      aiAnalysis.department.toLowerCase() !== "none"
        ? aiAnalysis.department.trim()
        : "Unassigned";

    // 9. Initial public impact estimate
    const publicImpact = "Medium";

    // 10. Calculate smart priority
    const createdAt = new Date();

    const priority = calculatePriority({
      severity: finalSeverity,
      safetyRisk: aiAnalysis?.safetyRisk || "",
      publicImpact,
      createdAt,
      status: "Submitted",
    });

    console.log("Priority calculated:", priority);

    // 11. Find possible duplicate complaints
    let duplicateInfo = {
      isPossibleDuplicate: false,
      matchCount: 0,
      matches: [],
      checkedAt: new Date(),
    };

    try {
      console.log("Checking for duplicate complaints...");

      duplicateInfo = await findPossibleDuplicates({
        category,
        title: title.trim(),
        description: description.trim(),
        latitude: lat,
        longitude: lng,
      });

      console.log("Duplicate detection result:", duplicateInfo);

    } catch (duplicateError) {
      console.error(
        "Duplicate detection failed:",
        duplicateError.message
      );

      // Duplicate detection failure must not block submission.
    }

    // 12. Create initial complaint timeline event
    const initialTimeline = {
      action: "Complaint Submitted",
      description: "Complaint was successfully submitted by the citizen.",
      status: "Submitted",
      performedBy: req.user.id,
      performedByName: req.user.name || "Citizen",
      role: req.user.role || "citizen",
      createdAt: new Date(),
    };

    // 13. Save complaint in MongoDB
    const complaint = await Complaint.create({
      title: title.trim(),
      description: description.trim(),
      category,
      imageUrl,

      location: {
        address: address.trim(),
        coordinates: {
          type: "Point",
          coordinates: [lng, lat],
        },
      },

      status: "Submitted",
      severity: finalSeverity,
      department: finalDepartment,

      publicImpact,
      priorityScore: priority.priorityScore,
      priorityBreakdown: priority.priorityBreakdown,

      duplicateInfo: {
        isPossibleDuplicate: duplicateInfo.isPossibleDuplicate,
        matchCount: duplicateInfo.matchCount,
        matches: duplicateInfo.matches,
        checkedAt: duplicateInfo.checkedAt,
      },

      aiAnalysis: savedAIAnalysis,

      // Initial complaint history
      timeline: [initialTimeline],

      reportedBy: req.user.id,
    });

    console.log(
      "Complaint created successfully:",
      complaint.complaintId
    );

    // 14. Send success response
    return res.status(201).json({
      success: true,
      message: "Complaint submitted successfully",

      complaint,

      aiAnalysis: savedAIAnalysis || null,

      aiAnalysisStatus: savedAIAnalysis
        ? "completed"
        : "failed",

      priority: {
        score: priority.priorityScore,
        level: priority.priorityLevel,
        breakdown: priority.priorityBreakdown,
      },

      duplicateInfo: complaint.duplicateInfo,
    });

  } catch (error) {
    console.error("========== COMPLAINT CREATION ERROR ==========");
    console.error("Message:", error.message);
    console.error("Stack:", error.stack);
    console.error("===============================================");

    return res.status(500).json({
      success: false,
      message: "Unable to submit complaint",
    });
  }
};

// ==========================================
// REFRESH COMPLAINT PRIORITY
// ==========================================

async function refreshComplaintPriority(complaint) {
  const priority = calculatePriority({
    severity: complaint.severity,
    safetyRisk: complaint.aiAnalysis?.safetyRisk || "",
    publicImpact: complaint.publicImpact,
    createdAt: complaint.createdAt,
    status: complaint.status,
  });

  complaint.priorityScore = priority.priorityScore;
  complaint.priorityBreakdown = priority.priorityBreakdown;

  await complaint.save();

  return priority;
}

// ==========================================
// GET MY COMPLAINTS
// ==========================================

exports.getMyComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({
      reportedBy: req.user.id,
    }).sort({
      createdAt: -1,
    });

    // Refresh priority scores
    for (const complaint of complaints) {
      await refreshComplaintPriority(complaint);
    }

    return res.status(200).json({
      success: true,
      count: complaints.length,
      complaints,
    });

  } catch (error) {
    console.error("Get my complaints error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch complaints",
    });
  }
};

// ==========================================
// GET SINGLE COMPLAINT
// ==========================================

exports.getComplaintById = async (req, res) => {
  try {
    const complaint = await Complaint.findOne({
      _id: req.params.id,
      reportedBy: req.user.id,
    });

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found",
      });
    }

    const priority = await refreshComplaintPriority(complaint);

    return res.status(200).json({
      success: true,
      complaint,

      priority: {
        score: priority.priorityScore,
        level: priority.priorityLevel,
        breakdown: priority.priorityBreakdown,
      },
    });

  } catch (error) {
    console.error("Get single complaint error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch complaint",
    });
  }
};
