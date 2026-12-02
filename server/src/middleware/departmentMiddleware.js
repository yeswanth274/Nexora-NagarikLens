
const departmentOnly = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  if (req.user.role !== "department") {
    return res.status(403).json({
      success: false,
      message: "Department access only",
    });
  }

  if (
    typeof req.user.department !== "string" ||
    !req.user.department.trim()
  ) {
    return res.status(403).json({
      success: false,
      message: "No department is assigned to this account",
    });
  }

  next();
};

module.exports = { departmentOnly };
