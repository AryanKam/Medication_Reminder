const mongoose = require("mongoose");

const medicationSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    name: {
        type: String,
        required: true,
        trim: true,
    },
    description: {
        type: String,
        default: "",
    },
    dosage: {
        type: String,
        required: true,
        trim: true,
    },
    medicationImage: {
        type: String,
        default: "",
    },
    color: {
        type: String,
        default: "",
    },
    shape: {
        type: String,
        default: "",
    },
    tabletsLeft: {
        type: Number,
        default: null,
        min: 0,
    },
    refillThreshold: {
        type: Number,
        default: 5,
        min: 0,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

const Medication = mongoose.model("Medication", medicationSchema);

module.exports = Medication;
