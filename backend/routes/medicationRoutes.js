const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");
const {
    addMedication,
    getMedications,
    getMedicationById,
    updateMedication,
    deleteMedication,
    getMedicationInteractions,
} = require("../controllers/medicationController");

const router = express.Router();

router.post("/", protect, upload.single("medicationImage"), addMedication);
router.get("/", protect, getMedications);
router.get("/interactions/check", protect, getMedicationInteractions);
router.get("/:id", protect, getMedicationById);
router.put("/:id", protect, upload.single("medicationImage"), updateMedication);
router.delete("/:id", protect, deleteMedication);

module.exports = router;
