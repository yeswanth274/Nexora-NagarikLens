
const mongoose = require("mongoose");
const User = require("../models/User");
const bcrypt = require("bcryptjs");

// ADMIN: CREATE A DEPARTMENT ACCOUNT
exports.createDepartmentUser = async (req, res) => {
  try {
    const { name, email, password, department } = req.body;

    if (!name || !email || !password || !department) {
      return res.status(400).json({
        success: false,
        message: "Name, email, password and department are required",
      });
    }

    if (
      typeof name !== "string" ||
      name.trim().length < 2 ||
      name.trim().length > 60
    ) {
      return res.status(400).json({
        success: false,
        message: "Name must be between 2 and 60 characters",
      });
    }

    if (typeof email !== "string") {
      return res.status(400).json({
        success: false,
        message: "Enter a valid email address",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid email address",
      });
    }

    if (typeof password !== "string" || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters",
      });
    }

    if (
      typeof department !== "string" ||
      !department.trim() ||
      department.trim().length > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid department name (maximum 100 characters)",
      });
    }

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: "department",
      department: department.trim(),
      isActive: true,
    });

    return res.status(201).json({
      success: true,
      message: "Department account created successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        isActive: user.isActive,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    console.error("Create department account error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to create department account",
    });
  }
};

// ADMIN: GET ALL DEPARTMENT ACCOUNTS
exports.getDepartmentUsers = async (req, res) => {
  try {
    const users = await User.find({ role: "department" })
      .select("name email role department isActive createdAt")
      .sort({ name: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    console.error("Get department accounts error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch department accounts",
    });
  }
};

// ADMIN: ACTIVATE OR DEACTIVATE A DEPARTMENT ACCOUNT
exports.updateDepartmentUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid department account ID",
      });
    }

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false",
      });
    }

    const user = await User.findOneAndUpdate(
      {
        _id: id,
        role: "department",
      },
      {
        $set: { isActive },
      },
      {
        new: true,
        runValidators: true,
      }
    ).select("name email role department isActive");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Department account not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: isActive
        ? "Department account activated successfully"
        : "Department account deactivated successfully",
      user,
    });
  } catch (error) {
    console.error("Update department account status error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update department account status",
    });
  }
};

// ADMIN: RESET DEPARTMENT ACCOUNT PASSWORD
exports.resetDepartmentUserPassword = async (req, res) => {
  try {
    const { id } = req.params;
    const { newPassword } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid department account ID",
      });
    }

    if (
      typeof newPassword !== "string" ||
      newPassword.length < 8
    ) {
      return res.status(400).json({
        success: false,
        message: "New password must contain at least 8 characters",
      });
    }

    const user = await User.findOne({
      _id: id,
      role: "department",
    }).select("+password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Department account not found",
      });
    }

    user.password = await bcrypt.hash(newPassword, 12);
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Department account password reset successfully",
    });
  } catch (error) {
    console.error("Reset department password error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to reset department account password",
    });
  }
};
