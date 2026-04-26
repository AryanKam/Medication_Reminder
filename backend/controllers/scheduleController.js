const Schedule = require("../models/Schedule");

const createSchedule = async (req, res) => {
    try {
        const { medicationId, times, daysOfWeek, startDate, endDate } = req.body;

        if (!medicationId || !startDate) {
            return res.status(400).json({ message: "medicationId and startDate are required" });
        }

        const schedule = await Schedule.create({
            medicationId,
            userId: req.user._id,
            times: times || [],
            daysOfWeek: daysOfWeek || [],
            startDate,
            endDate,
        });

        return res.status(201).json(schedule);
    } catch (error) {
        return res.status(500).json({ message: "Server error" });
    }
};

const getSchedules = async (req, res) => {
    try {
        const schedules = await Schedule.find({ userId: req.user._id, isActive: true })
            .populate("medicationId")
            .sort({ createdAt: -1 });

        return res.status(200).json(schedules);
    } catch (error) {
        return res.status(500).json({ message: "Server error" });
    }
};

const updateSchedule = async (req, res) => {
    try {
        const schedule = await Schedule.findById(req.params.id);

        if (!schedule) {
            return res.status(404).json({ message: "Schedule not found" });
        }

        if (schedule.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized to update this schedule" });
        }

        const { medicationId, times, daysOfWeek, startDate, endDate, isActive } = req.body;

        schedule.medicationId = medicationId ?? schedule.medicationId;
        schedule.times = times ?? schedule.times;
        schedule.daysOfWeek = daysOfWeek ?? schedule.daysOfWeek;
        schedule.startDate = startDate ?? schedule.startDate;
        schedule.endDate = endDate ?? schedule.endDate;
        schedule.isActive = isActive ?? schedule.isActive;

        const updatedSchedule = await schedule.save();

        return res.status(200).json(updatedSchedule);
    } catch (error) {
        return res.status(500).json({ message: "Server error" });
    }
};

const deleteSchedule = async (req, res) => {
    try {
        const schedule = await Schedule.findById(req.params.id);

        if (!schedule) {
            return res.status(404).json({ message: "Schedule not found" });
        }

        if (schedule.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized to delete this schedule" });
        }

        await schedule.deleteOne();

        return res.status(200).json({ message: "Schedule deleted successfully" });
    } catch (error) {
        return res.status(500).json({ message: "Server error" });
    }
};

module.exports = {
    createSchedule,
    getSchedules,
    updateSchedule,
    deleteSchedule,
};
