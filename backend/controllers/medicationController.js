const Medication = require("../models/Medication");
const { findInteractionWarnings } = require("../utils/interactionChecker");

const addMedication = async (req, res) => {
    try {
        const { name, description, dosage, color, shape, tabletsLeft, refillThreshold } = req.body;

        if (!name || !dosage) {
            return res.status(400).json({ message: "Name and dosage are required" });
        }

        const existingMedications = await Medication.find({ userId: req.user._id }).select("name");
        const interactionWarnings = findInteractionWarnings(
            existingMedications.map((medication) => medication.name),
            name,
        );

        const medication = await Medication.create({
            userId: req.user._id,
            name,
            description,
            dosage,
            color,
            shape,
            tabletsLeft:
                tabletsLeft === undefined || tabletsLeft === "" ? null : Math.max(0, Number(tabletsLeft)),
            refillThreshold:
                refillThreshold === undefined || refillThreshold === ""
                    ? 5
                    : Math.max(0, Number(refillThreshold)),
            medicationImage: req.file ? `/uploads/${req.file.filename}` : "",
        });

        return res.status(201).json({
            ...medication.toObject(),
            interactionWarnings,
        });
    } catch (error) {
        return res.status(500).json({ message: "Server error" });
    }
};

const getMedications = async (req, res) => {
    try {
        const { userId } = req.query;
        let targetUserId = req.user._id;

        if (req.user.role === "caregiver" && userId) {
            const isLinked = req.user.linkedUsers.some((linkedUserId) => linkedUserId.toString() === userId);

            if (!isLinked) {
                return res.status(403).json({ message: "Not authorized to view this user's medications" });
            }

            targetUserId = userId;
        }

        const medications = await Medication.find({ userId: targetUserId }).sort({ createdAt: -1 });

        return res.status(200).json(medications);
    } catch (error) {
        return res.status(500).json({ message: "Server error" });
    }
};

const getMedicationById = async (req, res) => {
    try {
        const medication = await Medication.findById(req.params.id);

        if (!medication) {
            return res.status(404).json({ message: "Medication not found" });
        }

        if (medication.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized to view this medication" });
        }

        return res.status(200).json(medication);
    } catch (error) {
        return res.status(500).json({ message: "Server error" });
    }
};

const updateMedication = async (req, res) => {
    try {
        const medication = await Medication.findById(req.params.id);

        if (!medication) {
            return res.status(404).json({ message: "Medication not found" });
        }

        if (medication.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized to update this medication" });
        }

        const { name, description, dosage, color, shape, tabletsLeft, refillThreshold } = req.body;

        medication.name = name ?? medication.name;
        medication.description = description ?? medication.description;
        medication.dosage = dosage ?? medication.dosage;
        medication.color = color ?? medication.color;
        medication.shape = shape ?? medication.shape;
        medication.tabletsLeft =
            tabletsLeft === undefined || tabletsLeft === ""
                ? medication.tabletsLeft
                : Math.max(0, Number(tabletsLeft));
        medication.refillThreshold =
            refillThreshold === undefined || refillThreshold === ""
                ? medication.refillThreshold
                : Math.max(0, Number(refillThreshold));

        if (req.file) {
            medication.medicationImage = `/uploads/${req.file.filename}`;
        }

        const updatedMedication = await medication.save();

        return res.status(200).json(updatedMedication);
    } catch (error) {
        return res.status(500).json({ message: "Server error" });
    }
};

const getMedicationInteractions = async (req, res) => {
    try {
        const { name } = req.query;

        if (!name || !String(name).trim()) {
            return res.status(200).json({ warnings: [] });
        }

        const existingMedications = await Medication.find({ userId: req.user._id }).select("name");
        const warnings = findInteractionWarnings(
            existingMedications.map((medication) => medication.name),
            String(name),
        );

        return res.status(200).json({ warnings });
    } catch (error) {
        return res.status(500).json({ message: "Server error" });
    }
};

const deleteMedication = async (req, res) => {
    try {
        const medication = await Medication.findById(req.params.id);

        if (!medication) {
            return res.status(404).json({ message: "Medication not found" });
        }

        if (medication.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized to delete this medication" });
        }

        await medication.deleteOne();

        return res.status(200).json({ message: "Medication deleted successfully" });
    } catch (error) {
        return res.status(500).json({ message: "Server error" });
    }
};

module.exports = {
    addMedication,
    getMedications,
    getMedicationById,
    updateMedication,
    deleteMedication,
    getMedicationInteractions,
};
