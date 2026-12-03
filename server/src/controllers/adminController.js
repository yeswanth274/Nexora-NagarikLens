
const mongoose = require("mongoose");
const Complaint = require("../models/Complaint");
const { calculatePriority } = require("../services/priorityService");

const VALID_STATUSES = [
  "Submitted",
  "Under Review",
  "In Progress",
  "Resolved",
  "Rejected",
];

// ==========================================
// GET ALL COMPLAINTS
// ==========================================

exports.getAllComplaints = async (req, res) => {
  try {
    const {
      status,
      category,
      department,
      duplicate,
      page = 1,
      limit = 10,
    } = req.query;

    const filter = {};

    if (status) {
      if (!VALID_STATUSES.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid complaint status",
        });
      }

      filter.status = status;
    }

    if (category) {
      filter.category = category;
    }

    if (department) {
      filter.department = department;
    }

    if (duplicate === "true") {
      filter["duplicateInfo.isPossibleDuplicate"] = true;
    } else if (duplicate === "false") {
      filter["duplicateInfo.isPossibleDuplicate"] = false;
    }

    const currentPage = Math.max(1, Number(page) || 1);
    const pageLimit = Math.min(
      100,
      Math.max(1, Number(limit) || 10)
    );

    const skip = (currentPage - 1) * pageLimit;

    const [complaints, total] = await Promise.all([
      Complaint.find(filter)
        .populate("reportedBy", "name email")
        .populate(
          "duplicateInfo.matches.complaint",
          "complaintId title status"
        )
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageLimit),

      Complaint.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      total,
      page: currentPage,
      limit: pageLimit,
      totalPages: Math.ceil(total / pageLimit),
      complaints,
    });

  } catch (error) {
    console.error("Get all complaints error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch complaints",
    });
  }
};

// ==========================================
// GET SINGLE COMPLAINT DETAILS
// ==========================================

exports.getAdminComplaintById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint ID",
      });
    }

    const complaint = await Complaint.findById(id)
      .populate("reportedBy", "name email")
      .populate(
        "duplicateInfo.matches.complaint",
        "complaintId title status category"
      );

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found",
      });
    }

    return res.status(200).json({
      success: true,
      complaint,
    });

  } catch (error) {
    console.error("Get complaint details error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch complaint details",
    });
  }
};

// ==========================================
// UPDATE COMPLAINT STATUS
// ==========================================

exports.updateComplaintStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint ID",
      });
    }

    if (!status || !VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid complaint status",
        allowedStatuses: VALID_STATUSES,
      });
    }

    const complaint = await Complaint.findById(id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found",
      });
    }

    const previousStatus = complaint.status;

    // Only record an event when the status actually changes.
    if (previousStatus !== status) {
      complaint.status = status;

      const statusDescriptions = {
        "Submitted": "Complaint has been submitted successfully.",
        "Under Review": "The administration has started reviewing this complaint.",
        "In Progress": "Action has started to resolve this complaint.",
        "Resolved": "The complaint has been marked as resolved.",
        "Rejected": "The complaint has been rejected by the administration.",
      };

      complaint.timeline.push({
        action: `Status Changed: ${previousStatus} → ${status}`,
        description: statusDescriptions[status],
        status,
        performedBy: req.user.id,
        performedByName: req.user.name || "Admin",
        role: req.user.role || "admin",
        createdAt: new Date(),
      });
    }

    // Recalculate priority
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

    return res.status(200).json({
      success: true,
      message: previousStatus === status
        ? "Complaint status is already up to date"
        : "Complaint status and timeline updated successfully",
      complaint,
      priority: {
        score: priority.priorityScore,
        level: priority.priorityLevel,
        breakdown: priority.priorityBreakdown,
      },
    });

  } catch (error) {
    console.error("Update complaint status error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update complaint status",
    });
  }
};

// ==========================================
// ASSIGN DEPARTMENT
// ==========================================

exports.assignDepartment = async (req, res) => {
  try {
    const { id } = req.params;
    const { department } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint ID",
      });
    }

    if (
      typeof department !== "string" ||
      !department.trim() ||
      department.trim().length > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a department name (maximum 100 characters)",
      });
    }

    const complaint = await Complaint.findById(id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found",
      });
    }

    const previousDepartment = complaint.department;
    const newDepartment = department.trim();

    if (previousDepartment !== newDepartment) {
      complaint.department = newDepartment;

      complaint.timeline.push({
        action: "Department Assigned",
        description: `Complaint department changed from ${previousDepartment || "Unassigned"} to ${newDepartment}.`,
        status: complaint.status,
        performedBy: req.user.id,
        performedByName: req.user.name || "Admin",
        role: req.user.role || "admin",
        createdAt: new Date(),
      });
    }

    await complaint.save();

    return res.status(200).json({
      success: true,
      message: previousDepartment === newDepartment
        ? "Complaint is already assigned to this department"
        : "Department assigned and timeline updated successfully",
      complaint,
    });

  } catch (error) {
    console.error("Assign department error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to assign department",
    });
  }
};

// ==========================================
// ADMIN DASHBOARD STATISTICS
// ==========================================

exports.getDashboardStats = async (req, res) => {
  try {
    const [
      totalComplaints,
      totalCitizens,
      statusBreakdown,
      categoryBreakdown,
      duplicateComplaints,
      unassignedComplaints,
      highPriorityComplaints,
    ] = await Promise.all([
      Complaint.countDocuments(),

      require("../models/User").countDocuments({
        role: "citizen",
      }),

      Complaint.aggregate([
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]),

      Complaint.aggregate([
        {
          $group: {
            _id: "$category",
            count: { $sum: 1 },
          },
        },
        {
          $sort: { count: -1 },
        },
      ]),

      Complaint.countDocuments({
        "duplicateInfo.isPossibleDuplicate": true,
      }),

      Complaint.countDocuments({
        $or: [
          { department: "Unassigned" },
          { department: { $exists: false } },
          { department: "" },
        ],
      }),

      Complaint.countDocuments({
        priorityScore: { $gte: 60 },
        status: { $nin: ["Resolved", "Rejected"] },
      }),
    ]);

    const statusStats = {
      Submitted: 0,
      "Under Review": 0,
      "In Progress": 0,
      Resolved: 0,
      Rejected: 0,
    };

    statusBreakdown.forEach((item) => {
      statusStats[item._id] = item.count;
    });

    return res.status(200).json({
      success: true,
      stats: {
        totalComplaints,
        totalCitizens,
        pendingComplaints:
          statusStats.Submitted + statusStats["Under Review"],
        inProgressComplaints: statusStats["In Progress"],
        resolvedComplaints: statusStats.Resolved,
        rejectedComplaints: statusStats.Rejected,
        duplicateComplaints,
        unassignedComplaints,
        highPriorityComplaints,
        statusBreakdown: statusStats,
        categoryBreakdown,
      },
    });

  } catch (error) {
    console.error("Dashboard statistics error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch dashboard statistics",
    });
  }
};
