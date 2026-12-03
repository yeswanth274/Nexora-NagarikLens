
const mongoose = require("mongoose");
const Complaint = require("../models/Complaint");
const { calculatePriority } = require("../services/priorityService");

const DEPARTMENT_STATUSES = [
  "Under Review",
  "In Progress",
  "Resolved",
];

// ==========================================
// GET DEPARTMENT DASHBOARD STATISTICS
// ==========================================

exports.getDepartmentStats = async (req, res) => {
  try {
    const department = req.user.department.trim();

    const [
      totalComplaints,
      statusBreakdown,
      highPriorityComplaints,
      criticalComplaints,
    ] = await Promise.all([
      Complaint.countDocuments({ department }),

      Complaint.aggregate([
        { $match: { department } },
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]),

      Complaint.countDocuments({
        department,
        priorityScore: { $gte: 60 },
        status: { $nin: ["Resolved", "Rejected"] },
      }),

      Complaint.countDocuments({
        department,
        priorityScore: { $gte: 80 },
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
      department,
      stats: {
        totalComplaints,
        pendingComplaints:
          statusStats.Submitted + statusStats["Under Review"],
        inProgressComplaints: statusStats["In Progress"],
        resolvedComplaints: statusStats.Resolved,
        highPriorityComplaints,
        criticalComplaints,
        statusBreakdown: statusStats,
      },
    });
  } catch (error) {
    console.error("Department statistics error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch department statistics",
    });
  }
};

// ==========================================
// GET COMPLAINTS ASSIGNED TO THIS DEPARTMENT
// ==========================================

exports.getDepartmentComplaints = async (req, res) => {
  try {
    const department = req.user.department.trim();

    const {
      status,
      category,
      page = 1,
      limit = 10,
    } = req.query;

    const filter = { department };

    const allowedStatuses = [
      "Submitted",
      "Under Review",
      "In Progress",
      "Resolved",
      "Rejected",
    ];

    if (status) {
      if (!allowedStatuses.includes(status)) {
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

    const currentPage = Math.max(1, Number(page) || 1);
    const pageLimit = Math.min(100, Math.max(1, Number(limit) || 10));
    const skip = (currentPage - 1) * pageLimit;

    const [complaints, total] = await Promise.all([
      Complaint.find(filter)
        .populate("reportedBy", "name email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageLimit),

      Complaint.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      department,
      total,
      page: currentPage,
      limit: pageLimit,
      totalPages: Math.ceil(total / pageLimit),
      complaints,
    });
  } catch (error) {
    console.error("Department complaints error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch assigned complaints",
    });
  }
};

// ==========================================
// GET ONE COMPLAINT BELONGING TO THIS DEPARTMENT
// ==========================================

exports.getDepartmentComplaintById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint ID",
      });
    }

    const complaint = await Complaint.findOne({
      _id: id,
      department: req.user.department.trim(),
    }).populate("reportedBy", "name email");

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found in your department",
      });
    }

    return res.status(200).json({
      success: true,
      complaint,
    });
  } catch (error) {
    console.error("Department complaint details error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch complaint details",
    });
  }
};

// ==========================================
// UPDATE DEPARTMENT COMPLAINT STATUS + TIMELINE
// ==========================================

exports.updateDepartmentComplaintStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint ID",
      });
    }

    if (!DEPARTMENT_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status for department users",
        allowedStatuses: DEPARTMENT_STATUSES,
      });
    }

    // Restrict access to the authenticated user's department.
    const complaint = await Complaint.findOne({
      _id: id,
      department: req.user.department.trim(),
    });

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found in your department",
      });
    }

    const previousStatus = complaint.status;

    // Add timeline event only when the status changes.
    if (previousStatus !== status) {
      complaint.status = status;

      const statusDescriptions = {
        "Under Review":
          "Department staff has started reviewing this complaint.",
        "In Progress":
          "Department staff has started working on this complaint.",
        "Resolved":
          "Department staff has marked this complaint as resolved.",
      };

      complaint.timeline.push({
        action: `Status Changed: ${previousStatus} → ${status}`,
        description: statusDescriptions[status],
        status,
        performedBy: req.user.id,
        performedByName: req.user.name || "Department Staff",
        role: req.user.role || "department",
        createdAt: new Date(),
      });
    }

    // Recalculate priority.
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
      message:
        previousStatus === status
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
    console.error("Department status update error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update complaint status",
    });
  }
};
