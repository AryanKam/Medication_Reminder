const mongoose = require("mongoose");

const scheduleSchema = new mongoose.Schema({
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
    times: {
        type: [String],
        default: [],
    },
    daysOfWeek: {
        type: [String],
        default: [],
    },
    startDate: {
        type: Date,
        required: true,
    },
    endDate: {
        type: Date,
    },
    isActive: {
        type: Boolean,
        default: true,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

const Schedule = mongoose.model("Schedule", scheduleSchema);

module.exports = Schedule;
