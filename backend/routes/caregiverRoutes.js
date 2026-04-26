const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { caregiverOnly } = require("../middleware/roleMiddleware");
const {
    linkElderlyUser,
    getLinkedElderlyUsers,
    getElderlyUserDashboard,
    unlinkElderlyUser,
    getCaregiverNotes,
    addCaregiverNote,
} = require("../controllers/caregiverController");

const router = express.Router();

router.post("/link", protect, caregiverOnly, linkElderlyUser);
router.get("/linked-users", protect, caregiverOnly, getLinkedElderlyUsers);
router.get("/dashboard/:elderlyUserId", protect, caregiverOnly, getElderlyUserDashboard);
router.get("/notes/:elderlyUserId", protect, caregiverOnly, getCaregiverNotes);
router.post("/notes/:elderlyUserId", protect, caregiverOnly, addCaregiverNote);
router.delete("/unlink/:elderlyUserId", protect, caregiverOnly, unlinkElderlyUser);

module.exports = router;
