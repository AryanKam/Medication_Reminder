const mongoose = require("mongoose");

const doseLogSchema = new mongoose.Schema({
    scheduleId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Schedule",
        required: true,
    },
    medicationId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Medication",
        required: true,
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    scheduledTime: {
        type: String,
        required: true,
        trim: true,
    },
    scheduledDate: {
        type: Date,
        required: true,
    },
    status: {
        type: String,
        enum: ["taken", "missed", "pending"],
        default: "pending",
    },
    takenAt: {
        type: Date,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

const DoseLog = mongoose.model("DoseLog", doseLogSchema);

module.exports = DoseLog;
