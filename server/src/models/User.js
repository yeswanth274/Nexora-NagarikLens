
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 60,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
      minlength: 8,
      select: false,
    },

    role: {
      type: String,
      enum: ["citizen", "admin", "department"],
      default: "citizen",
    },

    // Department assigned to department users.
    // Citizens and admins do not need this field.
    department: {
      type: String,
      trim: true,
      maxlength: 100,
      default: null,
      required: function () {
        return this.role === "department";
      },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
