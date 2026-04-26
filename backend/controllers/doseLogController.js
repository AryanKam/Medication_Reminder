const DoseLog = require("../models/DoseLog");
const Schedule = require("../models/Schedule");
const Medication = require("../models/Medication");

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

const getDateKey = (date) => {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d.toISOString().slice(0, 10);
};

const markAsTaken = async (req, res) => {
    try {
        const { scheduleId, medicationId, scheduledTime, scheduledDate } = req.body;

        if (!scheduleId || !medicationId || !scheduledTime || !scheduledDate) {
            return res.status(400).json({
                message: "scheduleId, medicationId, scheduledTime, and scheduledDate are required",
            });
        }

        const parsedScheduledDate = new Date(scheduledDate);

        if (Number.isNaN(parsedScheduledDate.getTime())) {
            return res.status(400).json({ message: "Invalid scheduledDate" });
        }

        const dayStart = startOfDay(parsedScheduledDate);
        const dayEnd = endOfDay(parsedScheduledDate);

        let doseLog = await DoseLog.findOne({
            scheduleId,
            medicationId,
            userId: req.user._id,
            scheduledTime,
            scheduledDate: { $gte: dayStart, $lte: dayEnd },
        });

        let shouldDecrementStock = false;

        if (doseLog) {
            shouldDecrementStock = doseLog.status !== "taken";
            doseLog.status = "taken";
            doseLog.takenAt = new Date();
            await doseLog.save();
        } else {
            shouldDecrementStock = true;
            doseLog = await DoseLog.create({
                scheduleId,
                medicationId,
                userId: req.user._id,
                scheduledTime,
                scheduledDate: parsedScheduledDate,
                status: "taken",
                takenAt: new Date(),
            });
        }

        if (shouldDecrementStock) {
            const medication = await Medication.findOne({ _id: medicationId, userId: req.user._id });
            if (medication && medication.tabletsLeft !== null && medication.tabletsLeft > 0) {
                medication.tabletsLeft = Math.max(0, medication.tabletsLeft - 1);
                await medication.save();
            }
        }

        return res.status(200).json(doseLog);
    } catch (error) {
        return res.status(500).json({ message: "Server error" });
    }
};

const getStreakStats = async (req, res) => {
    try {
        const now = new Date();
        const todayStart = startOfDay(now);
        const rangeStart = startOfDay(new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000));

        const schedules = await Schedule.find({ userId: req.user._id, isActive: true }).select(
            "times daysOfWeek startDate endDate",
        );

        const logs = await DoseLog.find({
            userId: req.user._id,
            scheduledDate: { $gte: rangeStart, $lte: endOfDay(now) },
        }).select("scheduledDate status");

        const dayLogMap = new Map();

        logs.forEach((log) => {
            const key = getDateKey(log.scheduledDate);
            if (!dayLogMap.has(key)) {
                dayLogMap.set(key, { taken: 0, missed: 0 });
            }

            const bucket = dayLogMap.get(key);
            if (log.status === "taken") {
                bucket.taken += 1;
            }
            if (log.status === "missed") {
                bucket.missed += 1;
            }
        });

        const scheduledCountForDay = (day) => {
            const dayStart = startOfDay(day);
            const dayEnd = endOfDay(day);
            const dayName = day.toLocaleDateString("en-US", { weekday: "long" });

            return schedules.reduce((count, schedule) => {
                if (schedule.startDate && schedule.startDate > dayEnd) {
                    return count;
                }

                if (schedule.endDate && schedule.endDate < dayStart) {
                    return count;
                }

                const days = Array.isArray(schedule.daysOfWeek) ? schedule.daysOfWeek : [];
                const appliesToday =
                    days.length === 0 || days.includes("everyday") || days.includes(dayName);

                if (!appliesToday) {
                    return count;
                }

                return count + (Array.isArray(schedule.times) ? schedule.times.length : 0);
            }, 0);
        };

        let streakDays = 0;

        for (let i = 1; i <= 90; i += 1) {
            const day = new Date(todayStart);
            day.setDate(todayStart.getDate() - i);

            const key = getDateKey(day);
            const scheduledCount = scheduledCountForDay(day);

            if (scheduledCount === 0) {
                continue;
            }

            const dayLogs = dayLogMap.get(key) || { taken: 0, missed: 0 };
            const isPerfect = dayLogs.taken >= scheduledCount && dayLogs.missed === 0;

            if (!isPerfect) {
                break;
            }

            streakDays += 1;
        }

        const totalTaken = logs.filter((log) => log.status === "taken").length;
        const totalMissed = logs.filter((log) => log.status === "missed").length;
        const badges = [];

        if (streakDays >= 7) badges.push("Perfect Week");
        if (streakDays >= 30) badges.push("30 Day Champion");
        if (totalTaken > 0 && totalMissed === 0) badges.push("Never Miss");

        return res.status(200).json({
            streakDays,
            badges,
            summary: {
                totalTaken,
                totalMissed,
            },
        });
    } catch (error) {
        return res.status(500).json({ message: "Server error" });
    }
};

const getDoseLogs = async (req, res) => {
    try {
        const { userId, startDate, endDate } = req.query;
        const filter = {};

        if (req.user.role === "caregiver" && userId) {
            const isLinked = req.user.linkedUsers.some((linkedUserId) => linkedUserId.toString() === userId);

            if (!isLinked) {
                return res.status(403).json({ message: "Not authorized to view this user's dose logs" });
            }

            filter.userId = userId;
        } else {
            filter.userId = req.user._id;
        }

        if (startDate || endDate) {
            filter.scheduledDate = {};

            if (startDate) {
                const parsedStart = new Date(startDate);
                if (Number.isNaN(parsedStart.getTime())) {
                    return res.status(400).json({ message: "Invalid startDate" });
                }
                filter.scheduledDate.$gte = parsedStart;
            }

            if (endDate) {
                const parsedEnd = new Date(endDate);
                if (Number.isNaN(parsedEnd.getTime())) {
                    return res.status(400).json({ message: "Invalid endDate" });
                }
                filter.scheduledDate.$lte = parsedEnd;
            }
        }

        const logs = await DoseLog.find(filter)
            .populate("medicationId")
            .sort({ scheduledDate: -1 });

        return res.status(200).json(logs);
    } catch (error) {
        return res.status(500).json({ message: "Server error" });
    }
};

const getTodaysDoses = async (req, res) => {
    try {
        const today = new Date();
        const todayStart = startOfDay(today);
        const todayEnd = endOfDay(today);
        const dayName = today.toLocaleDateString("en-US", { weekday: "long" });

        const schedules = await Schedule.find({
            userId: req.user._id,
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
                {
                    $or: [
                        { daysOfWeek: { $size: 0 } },
                        { daysOfWeek: { $in: ["everyday", dayName] } },
                    ],
                },
            ],
        }).populate("medicationId");

        const logs = await DoseLog.find({
            userId: req.user._id,
            scheduledDate: { $gte: todayStart, $lte: todayEnd },
        });

        const logMap = new Map();

        logs.forEach((log) => {
            const key = `${log.scheduleId.toString()}-${log.scheduledTime}`;
            logMap.set(key, log);
        });

        const doses = [];

        schedules.forEach((schedule) => {
            schedule.times.forEach((time) => {
                const key = `${schedule._id.toString()}-${time}`;
                const existingLog = logMap.get(key);

                doses.push({
                    scheduleId: schedule._id,
                    medicationId: schedule.medicationId,
                    userId: schedule.userId,
                    scheduledTime: time,
                    scheduledDate: todayStart,
                    status: existingLog ? existingLog.status : "pending",
                    takenAt: existingLog ? existingLog.takenAt : null,
                });
            });
        });

        return res.status(200).json(doses);
    } catch (error) {
        return res.status(500).json({ message: "Server error" });
    }
};

module.exports = {
    markAsTaken,
    getDoseLogs,
    getTodaysDoses,
    getStreakStats,
};
