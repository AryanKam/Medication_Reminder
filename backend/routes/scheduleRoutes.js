const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const {
    createSchedule,
    getSchedules,
    updateSchedule,
    deleteSchedule,
} = require("../controllers/scheduleController");

const router = express.Router();

router.post("/", protect, createSchedule);
router.get("/", protect, getSchedules);
router.put("/:id", protect, updateSchedule);
router.delete("/:id", protect, deleteSchedule);

module.exports = router;
