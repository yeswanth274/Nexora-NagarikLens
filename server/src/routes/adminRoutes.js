
const express = require("express");
const router = express.Router();

const {
  getAllComplaints,
  getAdminComplaintById,
  updateComplaintStatus,
  assignDepartment,
  getDashboardStats,
} = require("../controllers/adminController");

const {
  getComplaintsForMap,
} = require("../controllers/adminMapController");

const {
  createDepartmentUser,
  getDepartmentUsers,
  updateDepartmentUserStatus,
  resetDepartmentUserPassword,
} = require("../controllers/adminDepartmentController");

const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/adminMiddleware");

router.use(protect);
router.use(adminOnly);

// Dashboard statistics
router.get("/dashboard/stats", getDashboardStats);

// Department account management
router.post("/departments/users", createDepartmentUser);
router.get("/departments/users", getDepartmentUsers);

router.patch(
  "/departments/users/:id/status",
  updateDepartmentUserStatus
);

router.patch(
  "/departments/users/:id/password",
  resetDepartmentUserPassword
);

// Complaint map - keep this before /complaints/:id
router.get("/complaints/map", getComplaintsForMap);

// Complaint management
router.get("/complaints", getAllComplaints);
router.get("/complaints/:id", getAdminComplaintById);

router.patch("/complaints/:id/status", updateComplaintStatus);
router.patch("/complaints/:id/department", assignDepartment);

module.exports = router;
