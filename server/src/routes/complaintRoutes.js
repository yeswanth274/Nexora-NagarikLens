const express = require("express");
const router = express.Router();

const {
  createComplaint,
  getMyComplaints,
  getComplaintById,
} = require("../controllers/complaintController");

const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

router.use(protect);

router.post("/", upload.single("image"), createComplaint);
router.get("/my", getMyComplaints);
router.get("/:id", getComplaintById);

module.exports = router;