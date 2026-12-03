
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const complaintRoutes = require("./routes/complaintRoutes");
const adminRoutes = require("./routes/adminRoutes");
const departmentRoutes = require("./routes/departmentRoutes");

const app = express();

// Allowed frontend origins
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  ...(process.env.CLIENT_URL || "")
    .split(",")
    .map((url) => url.trim())
    .filter(Boolean),
];

const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests without an Origin header (e.g. Postman)
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error("Not allowed by CORS"));
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  optionsSuccessStatus: 204,
};

// Security middleware
app.use(helmet());

// CORS middleware (handles preflight requests)
app.use(cors(corsOptions));

// Request body middleware
app.use(express.json({ limit: "10kb" }));

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "NagarikLens API is running",
  });
});

// Authentication and citizen routes
app.use("/api/auth", authRoutes);
app.use("/api/complaints", complaintRoutes);

// Admin routes
app.use("/api/admin", adminRoutes);

// Department routes
app.use("/api/department", departmentRoutes);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
    console.error("MONGO_URI and JWT_SECRET must be configured");
    process.exit(1);
  }

  await connectDB();

  app.listen(PORT, () => {
    console.log(`NagarikLens server running on port ${PORT}`);
    console.log("Allowed frontend origins:", allowedOrigins);
  });
};

startServer();
