const User = require("../models/User");
const Medication = require("../models/Medication");
const Schedule = require("../models/Schedule");
const DoseLog = require("../models/DoseLog");
const CaregiverNote = require("../models/CaregiverNote");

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

const isLinkedElderly = (caregiver, elderlyUserId) => {
    return caregiver.linkedUsers.some((id) => id.toString() === elderlyUserId.toString());
};

const linkElderlyUser = async (req, res) => {
    try {
        const { elderlyUserEmail } = req.body;

        if (!elderlyUserEmail) {
            return res.status(400).json({ message: "elderlyUserEmail is required" });
        }

        const elderlyUser = await User.findOne({ email: elderlyUserEmail.toLowerCase().trim() }).select(
            "_id name email role",
        );

        if (!elderlyUser || elderlyUser.role !== "elderly") {
            return res.status(404).json({ message: "Elderly user not found" });
        }

        if (elderlyUser._id.toString() === req.user._id.toString()) {
            return res.status(400).json({ message: "You cannot link your own account" });
        }

        await User.findByIdAndUpdate(req.user._id, {
            $addToSet: { linkedUsers: elderlyUser._id },
        });

        return res.status(200).json({
            message: "Elderly user linked successfully",
            elderlyUser: {
                id: elderlyUser._id,
                name: elderlyUser.name,
                email: elderlyUser.email,
            },
        });
    } catch (error) {
        return res.status(500).json({ message: "Server error" });
    }
};

const getLinkedElderlyUsers = async (req, res) => {
    try {
        const caregiver = await User.findById(req.user._id).populate({
            path: "linkedUsers",
            match: { role: "elderly" },
            select: "name email",
        });

        return res.status(200).json(caregiver ? caregiver.linkedUsers : []);
    } catch (error) {
        return res.status(500).json({ message: "Server error" });
    }
};

const getElderlyUserDashboard = async (req, res) => {
    try {
        const { elderlyUserId } = req.params;

        const caregiver = await User.findById(req.user._id).select("linkedUsers");

        if (!caregiver || !isLinkedElderly(caregiver, elderlyUserId)) {
            return res.status(403).json({ message: "Not authorized to access this elderly user" });
        }

        const elderlyUser = await User.findById(elderlyUserId).select("name email role");

        if (!elderlyUser || elderlyUser.role !== "elderly") {
            return res.status(404).json({ message: "Elderly user not found" });
        }

        const medications = await Medication.find({ userId: elderlyUserId }).sort({ createdAt: -1 });

        const now = new Date();
        const todayStart = startOfDay(now);
        const todayEnd = endOfDay(now);
        const dayName = now.toLocaleDateString("en-US", { weekday: "long" });

        const schedules = await Schedule.find({
            userId: elderlyUserId,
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

        const todayLogs = await DoseLog.find({
            userId: elderlyUserId,
            scheduledDate: { $gte: todayStart, $lte: todayEnd },
        });

        const todayLogMap = new Map();

        for (const log of todayLogs) {
            const key = `${log.scheduleId.toString()}-${log.scheduledTime}`;
            todayLogMap.set(key, log);
        }

        const todaysDoseSchedule = [];

        for (const schedule of schedules) {
            for (const time of schedule.times) {
                const key = `${schedule._id.toString()}-${time}`;
                const existingLog = todayLogMap.get(key);

                todaysDoseSchedule.push({
                    scheduleId: schedule._id,
                    medicationId: schedule.medicationId,
                    scheduledTime: time,
                    scheduledDate: todayStart,
                    status: existingLog ? existingLog.status : "pending",
                    takenAt: existingLog ? existingLog.takenAt : null,
                });
            }
        }

        const sevenDaysAgo = startOfDay(new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000));

        const last7DaysLogs = await DoseLog.find({
            userId: elderlyUserId,
            scheduledDate: { $gte: sevenDaysAgo, $lte: todayEnd },
        }).select("status");

        let taken = 0;
        let missed = 0;

        for (const log of last7DaysLogs) {
            if (log.status === "taken") {
                taken += 1;
            }

            if (log.status === "missed") {
                missed += 1;
            }
        }

        return res.status(200).json({
            elderlyUser,
            medications,
            todaysDoseSchedule,
            caregiverNotesCount: await CaregiverNote.countDocuments({ elderlyUserId }),
            last7DaysSummary: {
                taken,
                missed,
            },
        });
    } catch (error) {
        return res.status(500).json({ message: "Server error" });
    }
};

const getCaregiverNotes = async (req, res) => {
    try {
        const { elderlyUserId } = req.params;

        const caregiver = await User.findById(req.user._id).select("linkedUsers");

        if (!caregiver || !isLinkedElderly(caregiver, elderlyUserId)) {
            return res.status(403).json({ message: "Not authorized to access this elderly user" });
        }

        const notes = await CaregiverNote.find({
            caregiverId: req.user._id,
            elderlyUserId,
        }).sort({ createdAt: -1 });

        return res.status(200).json(notes);
    } catch (error) {
        return res.status(500).json({ message: "Server error" });
    }
};

const addCaregiverNote = async (req, res) => {
    try {
        const { elderlyUserId } = req.params;
        const { note } = req.body;

        if (!note || !String(note).trim()) {
            return res.status(400).json({ message: "Note is required" });
        }

        const caregiver = await User.findById(req.user._id).select("linkedUsers");

        if (!caregiver || !isLinkedElderly(caregiver, elderlyUserId)) {
            return res.status(403).json({ message: "Not authorized to access this elderly user" });
        }

        const created = await CaregiverNote.create({
            caregiverId: req.user._id,
            elderlyUserId,
            note: String(note).trim(),
        });

        return res.status(201).json(created);
    } catch (error) {
        return res.status(500).json({ message: "Server error" });
    }
};

const unlinkElderlyUser = async (req, res) => {
    try {
        const { elderlyUserId } = req.params;

        await User.findByIdAndUpdate(req.user._id, {
            $pull: { linkedUsers: elderlyUserId },
        });

        return res.status(200).json({ message: "Elderly user unlinked successfully" });
    } catch (error) {
        return res.status(500).json({ message: "Server error" });
    }
};

module.exports = {
    linkElderlyUser,
    getLinkedElderlyUsers,
    getElderlyUserDashboard,
    unlinkElderlyUser,
    getCaregiverNotes,
    addCaregiverNote,
};
