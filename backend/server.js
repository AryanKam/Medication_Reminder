const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const medicationRoutes = require("./routes/medicationRoutes");
const scheduleRoutes = require("./routes/scheduleRoutes");
const doseLogRoutes = require("./routes/doseLogRoutes");
const caregiverRoutes = require("./routes/caregiverRoutes");
const { startCronJobs } = require("./utils/cronJobs");

dotenv.config();

connectDB();

const app = express();

// CORS configuration
const corsOptions = {
    origin: [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://localhost:5000",
        "http://127.0.0.1:5173",
    ],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/medications", medicationRoutes);
app.use("/api/schedules", scheduleRoutes);
app.use("/api/doselogs", doseLogRoutes);
app.use("/api/caregiver", caregiverRoutes);
app.use("/uploads", express.static("uploads"));

// Health check endpoint
app.get("/", (req, res) => {
    res.status(200).json({ message: "Medication Reminder API is running", timestamp: new Date() });
});

// Health check endpoint for debugging
app.get("/api/health", (req, res) => {
    res.status(200).json({
        status: "OK",
        message: "Backend is running",
        timestamp: new Date(),
        corsEnabled: true
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ message: "Route not found" });
});

// Error handler middleware
app.use((err, req, res, next) => {
    console.error("Error:", err);
    res.status(err.status || 500).json({
        message: err.message || "Internal server error",
        error: process.env.NODE_ENV === "development" ? err : {}
    });
});

const PORT = process.env.PORT || 5000;

startCronJobs();

app.listen(PORT, () => {
    console.log(`\n🚀 Server is running on http://localhost:${PORT}`);
    console.log(`✅ CORS enabled for http://localhost:5173`);
    console.log(`📊 API Health: http://localhost:${PORT}/api/health\n`);
});
