
const express = require("express");
const router = express.Router();

const {
  getDepartmentStats,
  getDepartmentComplaints,
  getDepartmentComplaintById,
  updateDepartmentComplaintStatus,
} = require("../controllers/departmentController");

const { protect } = require("../middleware/authMiddleware");
const {
  departmentOnly,
} = require("../middleware/departmentMiddleware");

// All department routes require authentication
// and department-specific authorization.
router.use(protect);
router.use(departmentOnly);

// Dashboard statistics
router.get("/dashboard/stats", getDepartmentStats);

// Assigned complaints
router.get("/complaints", getDepartmentComplaints);
router.get("/complaints/:id", getDepartmentComplaintById);

// Update assigned complaint status
router.patch(
  "/complaints/:id/status",
  updateDepartmentComplaintStatus
);

module.exports = router;
