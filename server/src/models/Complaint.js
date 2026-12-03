
const crypto = require("crypto");
const mongoose = require("mongoose");

const timelineSchema = new mongoose.Schema(
  {
    action: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },

    status: {
      type: String,
      enum: [
        "Submitted",
        "Under Review",
        "In Progress",
        "Resolved",
        "Rejected",
      ],
      default: null,
    },

    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    performedByName: {
      type: String,
      default: "System",
      trim: true,
    },

    role: {
      type: String,
      enum: ["citizen", "admin", "department", "system"],
      default: "system",
    },

    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const complaintSchema = new mongoose.Schema(
  {
    complaintId: {
      type: String,
      unique: true,
      required: true,
      default: () =>
        `NL-${Date.now()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`,
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },

    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },

    category: {
      type: String,
      enum: [
        "Pothole",
        "Garbage",
        "Water Leakage",
        "Streetlight",
        "Drainage",
        "Road Damage",
        "Other",
      ],
      required: true,
    },

    imageUrl: {
      type: String,
      default: "",
    },

    location: {
      address: {
        type: String,
        required: true,
      },

      coordinates: {
        type: {
          type: String,
          enum: ["Point"],
          default: "Point",
        },

        coordinates: {
          type: [Number],
          required: true,
        },
      },
    },

    status: {
      type: String,
      enum: [
        "Submitted",
        "Under Review",
        "In Progress",
        "Resolved",
        "Rejected",
      ],
      default: "Submitted",
    },

    severity: {
      type: String,
      enum: ["Low", "Medium", "High", "Critical"],
      default: "Medium",
    },

    publicImpact: {
      type: String,
      enum: ["Low", "Medium", "High", "Critical"],
      default: "Medium",
    },

    priorityScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },

    priorityBreakdown: {
      severityScore: {
        type: Number,
        default: 50,
      },
      safetyScore: {
        type: Number,
        default: 0,
      },
      publicImpactScore: {
        type: Number,
        default: 50,
      },
      ageScore: {
        type: Number,
        default: 0,
      },
      calculatedAt: {
        type: Date,
        default: null,
      },
    },

    department: {
      type: String,
      default: "Unassigned",
    },

    aiAnalysis: {
      isCivicIssue: {
        type: Boolean,
        default: null,
      },
      category: {
        type: String,
        default: "",
      },
      severity: {
        type: String,
        enum: ["Low", "Medium", "High", "Critical"],
        default: "Medium",
      },
      department: {
        type: String,
        default: "Unassigned",
      },
      description: {
        type: String,
        default: "",
      },
      safetyRisk: {
        type: String,
        default: "",
      },
      analyzedAt: {
        type: Date,
        default: null,
      },
    },

    duplicateInfo: {
      isPossibleDuplicate: {
        type: Boolean,
        default: false,
      },

      matchCount: {
        type: Number,
        default: 0,
      },

      matches: [
        {
          complaint: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Complaint",
          },

          similarityScore: {
            type: Number,
            min: 0,
            max: 100,
          },

          distanceMeters: {
            type: Number,
            min: 0,
          },
        },
      ],

      checkedAt: {
        type: Date,
        default: null,
      },
    },

    // Complaint activity and status history
    timeline: {
      type: [timelineSchema],
      default: [],
    },

    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

complaintSchema.index({
  "location.coordinates": "2dsphere",
});

module.exports = mongoose.model("Complaint", complaintSchema);
