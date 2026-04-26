const path = require("path");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");

const User = require("../models/User");
const Medication = require("../models/Medication");
const Schedule = require("../models/Schedule");
const DoseLog = require("../models/DoseLog");

dotenv.config({ path: path.resolve(__dirname, "../.env") });

const ELDERLY_EMAIL = "elderly.test@example.com";
const CAREGIVER_EMAIL = "caregiver.test@example.com";
const DEFAULT_PASSWORD = "Test@12345";

function atTime(date, timeHHmm) {
    const [hours, minutes] = timeHHmm.split(":").map(Number);
    const d = new Date(date);
    d.setHours(hours, minutes, 0, 0);
    return d;
}

function withDayOffset(baseDate, dayOffset) {
    const d = new Date(baseDate);
    d.setDate(d.getDate() + dayOffset);
    return d;
}

async function upsertUser({ name, email, role, linkedUsers = [] }) {
    const existing = await User.findOne({ email });

    if (existing) {
        existing.name = name;
        existing.role = role;
        existing.linkedUsers = linkedUsers;
        await existing.save();
        return existing;
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(DEFAULT_PASSWORD, salt);

    return User.create({
        name,
        email,
        password: hashedPassword,
        role,
        linkedUsers,
    });
}

async function seed() {
    if (!process.env.MONGO_URI) {
        throw new Error("MONGO_URI is missing in backend/.env");
    }

    await mongoose.connect(process.env.MONGO_URI);

    const elderlyUser = await upsertUser({
        name: "Test Elderly User",
        email: ELDERLY_EMAIL,
        role: "elderly",
    });

    const caregiverUser = await upsertUser({
        name: "Test Caregiver User",
        email: CAREGIVER_EMAIL,
        role: "caregiver",
        linkedUsers: [elderlyUser._id],
    });

    if (!caregiverUser.linkedUsers.some((id) => id.toString() === elderlyUser._id.toString())) {
        caregiverUser.linkedUsers.push(elderlyUser._id);
        await caregiverUser.save();
    }

    await DoseLog.deleteMany({ userId: elderlyUser._id });
    await Schedule.deleteMany({ userId: elderlyUser._id });
    await Medication.deleteMany({ userId: elderlyUser._id });

    const medications = await Medication.insertMany([
        {
            userId: elderlyUser._id,
            name: "Aspirin",
            dosage: "100 mg",
            description: "After breakfast",
            color: "#ef4444",
            shape: "Round",
        },
        {
            userId: elderlyUser._id,
            name: "Metformin",
            dosage: "500 mg",
            description: "Twice daily with meals",
            color: "#3b82f6",
            shape: "Oval",
        },
        {
            userId: elderlyUser._id,
            name: "Vitamin D3",
            dosage: "2000 IU",
            description: "Once daily",
            color: "#f59e0b",
            shape: "Capsule",
        },
    ]);

    const scheduleStart = withDayOffset(new Date(), -14);
    const schedules = await Schedule.insertMany([
        {
            userId: elderlyUser._id,
            medicationId: medications[0]._id,
            times: ["08:00", "20:00"],
            daysOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
            startDate: scheduleStart,
            isActive: true,
        },
        {
            userId: elderlyUser._id,
            medicationId: medications[1]._id,
            times: ["09:00", "21:00"],
            daysOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
            startDate: scheduleStart,
            isActive: true,
        },
        {
            userId: elderlyUser._id,
            medicationId: medications[2]._id,
            times: ["10:00"],
            daysOfWeek: ["Monday", "Wednesday", "Friday"],
            startDate: scheduleStart,
            isActive: true,
        },
    ]);

    const now = new Date();
    const doseLogs = [];

    schedules.forEach((schedule, index) => {
        const medicationId = medications[index]._id;

        for (let dayOffset = -7; dayOffset <= -1; dayOffset += 1) {
            schedule.times.forEach((time, timeIndex) => {
                const scheduledDate = atTime(withDayOffset(now, dayOffset), time);
                const isTaken = Math.abs(dayOffset + timeIndex + index) % 3 !== 0;

                doseLogs.push({
                    scheduleId: schedule._id,
                    medicationId,
                    userId: elderlyUser._id,
                    scheduledTime: time,
                    scheduledDate,
                    status: isTaken ? "taken" : "missed",
                    takenAt: isTaken ? atTime(withDayOffset(now, dayOffset), time) : undefined,
                });
            });
        }
    });

    if (doseLogs.length > 0) {
        await DoseLog.insertMany(doseLogs);
    }

    console.log("Dummy data seeded successfully.");
    console.log(`Inserted medications: ${medications.length}`);
    console.log(`Inserted schedules: ${schedules.length}`);
    console.log(`Inserted dose logs: ${doseLogs.length}`);
    console.log(`Elderly login: ${ELDERLY_EMAIL} / ${DEFAULT_PASSWORD}`);
    console.log(`Caregiver login: ${CAREGIVER_EMAIL} / ${DEFAULT_PASSWORD}`);
}

seed()
    .catch((error) => {
        console.error("Failed to seed test data:", error.message);
        process.exitCode = 1;
    })
    .finally(async () => {
        await mongoose.connection.close();
    });