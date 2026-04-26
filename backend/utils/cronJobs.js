const cron = require("node-cron");
const Schedule = require("../models/Schedule");
const DoseLog = require("../models/DoseLog");
const User = require("../models/User");
const Medication = require("../models/Medication");
const { sendMissedDoseAlert } = require("./emailService");

const startOfDay = (date) => {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
};

const endOfDay = (date) => {
    const d = new Date(date);
    d.setHours(23, 59, 59, 999);
    return d;
};

const parseTimeForToday = (time, baseDate = new Date()) => {
    const [hours, minutes] = String(time).split(":").map(Number);
    if (Number.isNaN(hours) || Number.isNaN(minutes)) {
        return null;
    }

    const dt = new Date(baseDate);
    dt.setHours(hours, minutes, 0, 0);
    return dt;
};

const shouldRunForToday = (daysOfWeek, todayName) => {
    if (!Array.isArray(daysOfWeek) || daysOfWeek.length === 0) {
        return true;
    }

    return daysOfWeek.includes("everyday") || daysOfWeek.includes(todayName);
};

const runMissedDoseCheck = async () => {
    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
    const todayStart = startOfDay(now);
    const todayEnd = endOfDay(now);
    const todayName = now.toLocaleDateString("en-US", { weekday: "long" });

    const schedules = await Schedule.find({
        isActive: true,
        startDate: { $lte: todayEnd },
        $and: [
            {
                $or: [
                    { endDate: { $exists: false } },
                    { endDate: null },
                    { endDate: { $gte: todayStart } },
                ],
            },
        ],
    });

    for (const schedule of schedules) {
        if (!shouldRunForToday(schedule.daysOfWeek, todayName)) {
            continue;
        }

        const elderlyUser = await User.findById(schedule.userId).select("name email");
        if (!elderlyUser) {
            continue;
        }

        const medication = await Medication.findById(schedule.medicationId).select("name");

        for (const scheduledTime of schedule.times) {
            const doseDateTime = parseTimeForToday(scheduledTime, now);
            if (!doseDateTime) {
                continue;
            }

            if (doseDateTime <= oneHourAgo || doseDateTime > now) {
                continue;
            }

            const existingTakenLog = await DoseLog.findOne({
                scheduleId: schedule._id,
                medicationId: schedule.medicationId,
                userId: schedule.userId,
                scheduledTime,
                scheduledDate: { $gte: todayStart, $lte: todayEnd },
                status: "taken",
            });

            if (existingTakenLog) {
                continue;
            }

            const existingAnyLog = await DoseLog.findOne({
                scheduleId: schedule._id,
                medicationId: schedule.medicationId,
                userId: schedule.userId,
                scheduledTime,
                scheduledDate: { $gte: todayStart, $lte: todayEnd },
            });

            if (existingAnyLog) {
                continue;
            }

            await DoseLog.create({
                scheduleId: schedule._id,
                medicationId: schedule.medicationId,
                userId: schedule.userId,
                scheduledTime,
                scheduledDate: doseDateTime,
                status: "missed",
            });

            const caregiver = await User.findOne({
                role: "caregiver",
                linkedUsers: schedule.userId,
            }).select("email name");

            if (caregiver && caregiver.email) {
                await sendMissedDoseAlert(
                    caregiver.email,
                    elderlyUser.name,
                    medication ? medication.name : "Medication",
                    scheduledTime,
                );
            }
        }
    }
};

const startCronJobs = () => {
    cron.schedule("0 * * * *", async () => {
        try {
            await runMissedDoseCheck();
            console.log("Missed dose check completed");
        } catch (error) {
            console.error("Missed dose check failed:", error.message);
        }
    });
};

module.exports = {
    startCronJobs,
};
