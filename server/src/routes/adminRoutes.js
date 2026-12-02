
const express = require("express");
const router = express.Router();

const {
  getAllComplaints,
  getAdminComplaintById,
  updateComplaintStatus,
  assignDepartment,
  getDashboardStats,
} = require("../controllers/adminController");

const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/adminMiddleware");

// Every route requires authentication and admin privileges.
router.use(protect);
router.use(adminOnly);

// Dashboard statistics
router.get("/dashboard/stats", getDashboardStats);

// Complaint management
router.get("/complaints", getAllComplaints);
router.get("/complaints/:id", getAdminComplaintById);

router.patch(
  "/complaints/:id/status",
  updateComplaintStatus
);

router.patch(
  "/complaints/:id/department",
  assignDepartment
);

module.exports = router;
