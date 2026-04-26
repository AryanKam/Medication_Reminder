const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const {
    markAsTaken,
    getDoseLogs,
    getTodaysDoses,
    getStreakStats,
} = require("../controllers/doseLogController");

const router = express.Router();

router.post("/taken", protect, markAsTaken);
router.get("/", protect, getDoseLogs);
router.get("/today", protect, getTodaysDoses);
router.get("/streak", protect, getStreakStats);

module.exports = router;
