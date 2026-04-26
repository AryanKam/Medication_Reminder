const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
    },
    password: {
        type: String,
        required: true,
    },
    role: {
        type: String,
        enum: ["elderly", "caregiver"],
        required: true,
    },
    linkedUsers: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },
    ],
    profilePicture: {
        type: String,
        default: "",
    },
    phone: {
        type: String,
        default: "",
        trim: true,
    },
    dateOfBirth: {
        type: Date,
        default: null,
    },
    gender: {
        type: String,
        enum: ["", "male", "female", "other", "prefer_not_to_say"],
        default: "",
    },
    address: {
        type: String,
        default: "",
        trim: true,
    },
    emergencyContactName: {
        type: String,
        default: "",
        trim: true,
    },
    emergencyContactPhone: {
        type: String,
        default: "",
        trim: true,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

const User = mongoose.model("User", userSchema);

module.exports = User;
