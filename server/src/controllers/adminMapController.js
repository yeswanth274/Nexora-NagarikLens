
const Complaint = require("../models/Complaint");

// GET ALL COMPLAINTS WITH VALID GPS COORDINATES
exports.getComplaintsForMap = async (req, res) => {
  try {
    const complaints = await Complaint.find()
      .select(
        "complaintId title description category status severity priorityScore department imageUrl location createdAt"
      )
      .sort({ createdAt: -1 })
      .lean();

    const mappedComplaints = complaints.filter((complaint) => {
      const coordinates =
        complaint.location?.coordinates?.coordinates;

      if (!Array.isArray(coordinates) || coordinates.length !== 2) {
        return false;
      }

      const [longitude, latitude] = coordinates;

      return (
        Number.isFinite(longitude) &&
        Number.isFinite(latitude) &&
        longitude >= -180 &&
        longitude <= 180 &&
        latitude >= -90 &&
        latitude <= 90
      );
    });

    return res.status(200).json({
      success: true,
      total: mappedComplaints.length,
      complaints: mappedComplaints,
    });
  } catch (error) {
    console.error("Get map complaints error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch complaints for the map",
    });
  }
};
