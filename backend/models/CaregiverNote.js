const mongoose = require("mongoose");

const caregiverNoteSchema = new mongoose.Schema({
    caregiverId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    elderlyUserId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    note: {
        type: String,
        required: true,
        trim: true,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

const CaregiverNote = mongoose.model("CaregiverNote", caregiverNoteSchema);

module.exports = CaregiverNote;
