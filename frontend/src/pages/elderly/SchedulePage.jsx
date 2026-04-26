import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
    FiPlus,
    FiX,
    FiChevronDown,
    FiRefreshCw,
    FiTrash2,
} from "react-icons/fi";
import ElderlyLayout from "../../components/ElderlyLayout";
import api from "../../api/axios";

function SchedulePage() {
    const [medications, setMedications] = useState([]);
    const [schedules, setSchedules] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [deletingId, setDeletingId] = useState(null);

    const [formData, setFormData] = useState({
        medicationId: "",
        times: [],
        currentTime: "",
        daysOfWeek: [],
        everyday: true,
        startDate: new Date().toISOString().split("T")[0],
        endDate: "",
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [medsRes, schedulesRes] = await Promise.all([
                api.get("/api/medications"),
                api.get("/api/schedules"),
            ]);

            setMedications(medsRes.data || []);
            setSchedules(schedulesRes.data || []);
        } catch (error) {
            toast.error("Failed to load data");
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddTime = () => {
        if (!formData.currentTime) {
            toast.error("Please select a time");
            return;
        }

        if (formData.times.includes(formData.currentTime)) {
            toast.error("This time is already added");
            return;
        }

        setFormData((prev) => ({
            ...prev,
            times: [...prev.times, prev.currentTime].sort(),
            currentTime: "",
        }));
    };

    const handleRemoveTime = (time) => {
        setFormData((prev) => ({
            ...prev,
            times: prev.times.filter((t) => t !== time),
        }));
    };

    const handleDayToggle = (day) => {
        setFormData((prev) => {
            const days = prev.daysOfWeek;
            if (days.includes(day)) {
                return {
                    ...prev,
                    daysOfWeek: days.filter((d) => d !== day),
                };
            } else {
                return {
                    ...prev,
                    daysOfWeek: [...days, day],
                };
            }
        });
    };

    const handleSubmitSchedule = async (e) => {
        e.preventDefault();

        if (!formData.medicationId) {
            toast.error("Please select a medication");
            return;
        }

        if (formData.times.length === 0) {
            toast.error("Please add at least one reminder time");
            return;
        }

        if (!formData.everyday && formData.daysOfWeek.length === 0) {
            toast.error("Please select days or choose everyday");
            return;
        }

        try {
            setSubmitting(true);

            await api.post("/api/schedules", {
                medicationId: formData.medicationId,
                times: formData.times,
                daysOfWeek: formData.everyday
                    ? ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
                    : formData.daysOfWeek,
                startDate: formData.startDate,
                endDate: formData.endDate || undefined,
            });

            toast.success("Schedule created successfully!");
            setFormData({
                medicationId: "",
                times: [],
                currentTime: "",
                daysOfWeek: [],
                everyday: true,
                startDate: new Date().toISOString().split("T")[0],
                endDate: "",
            });
            setShowForm(false);
            fetchData();
        } catch (error) {
            const msg =
                error?.response?.data?.message || "Failed to create schedule";
            toast.error(msg);
        } finally {
            setSubmitting(false);
        }
    };

    const handleDeleteSchedule = async (id) => {
        if (!window.confirm("Delete this schedule?")) return;

        try {
            setDeletingId(id);
            await api.delete(`/api/schedules/${id}`);
            toast.success("Schedule deleted");
            fetchData();
        } catch (error) {
            toast.error("Failed to delete schedule");
        } finally {
            setDeletingId(null);
        }
    };

    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

    return (
        <ElderlyLayout>
            {/* Top Header */}
            <div className="page-hero px-4 sm:px-6 md:px-8 py-6">
                <h1 className="page-title">🗓️ Medication Schedule</h1>
                <p className="page-subtitle">Set reminders and daily routine in one timeline.</p>
            </div>

            {/* Content */}
            <div className="px-4 sm:px-6 py-6 pb-6 md:pb-8">
                {/* Add Schedule Form */}
                {showForm && (
                    <div className="panel-card p-6 mb-6">
                        <div className="flex items-center justify-between gap-3 mb-6">
                            <h2 className="text-xl font-bold text-slate-800">
                                Create New Schedule
                            </h2>
                            <button
                                onClick={() => setShowForm(false)}
                                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                            >
                                <FiX className="w-6 h-6 text-slate-400" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmitSchedule} className="space-y-5">
                            {/* Medication Select */}
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">
                                    Select Medication <span className="text-rose-500">*</span>
                                </label>
                                <select
                                    value={formData.medicationId}
                                    onChange={(e) =>
                                        setFormData({ ...formData, medicationId: e.target.value })
                                    }
                                    className="soft-input w-full px-4 py-3 text-base bg-white"
                                >
                                    <option value="">Choose a medication...</option>
                                    {medications.map((med) => (
                                        <option key={med._id} value={med._id}>
                                            {med.name} - {med.dosage}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Times */}
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">
                                    Reminder Times <span className="text-rose-500">*</span>
                                </label>
                                <div className="flex flex-col sm:flex-row gap-2 mb-3">
                                    <input
                                        type="time"
                                        value={formData.currentTime}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                currentTime: e.target.value,
                                            })
                                        }
                                        className="soft-input flex-1 px-4 py-3 text-base bg-white"
                                    />
                                    <button
                                        type="button"
                                        onClick={handleAddTime}
                                        className="bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded-xl px-4 py-3 transition-colors flex items-center gap-2"
                                    >
                                        <FiPlus className="w-5 h-5" />
                                        Add
                                    </button>
                                </div>

                                {formData.times.length > 0 && (
                                    <div className="flex flex-wrap gap-2">
                                        {formData.times.map((time) => (
                                            <div
                                                key={time}
                                                className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 rounded-full px-3 py-1 text-sm"
                                            >
                                                <span>🕐 {time}</span>
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveTime(time)}
                                                    className="hover:text-blue-900"
                                                >
                                                    <FiX className="w-4 h-4" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Days Selection */}
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">
                                    Frequency
                                </label>

                                <div className="flex items-center gap-3 mb-3">
                                    <input
                                        type="checkbox"
                                        id="everyday"
                                        checked={formData.everyday}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                everyday: e.target.checked,
                                            })
                                        }
                                        className="w-5 h-5 rounded border-slate-300 text-blue-600 cursor-pointer"
                                    />
                                    <label htmlFor="everyday" className="text-slate-700 cursor-pointer">
                                        Every day
                                    </label>
                                </div>

                                {!formData.everyday && (
                                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                                        {days.map((day) => (
                                            <button
                                                key={day}
                                                type="button"
                                                onClick={() => handleDayToggle(day)}
                                                className={`rounded-lg px-3 py-2 text-sm font-medium transition-all ${formData.daysOfWeek.includes(day)
                                                    ? "bg-blue-600 text-white"
                                                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                                    }`}
                                            >
                                                {day.slice(0, 3)}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Date Range */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                                        Start Date <span className="text-rose-500">*</span>
                                    </label>
                                    <input
                                        type="date"
                                        value={formData.startDate}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                startDate: e.target.value,
                                            })
                                        }
                                        className="soft-input w-full px-4 py-3 text-base bg-white"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                                        End Date (Optional)
                                    </label>
                                    <input
                                        type="date"
                                        value={formData.endDate}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                endDate: e.target.value,
                                            })
                                        }
                                        className="soft-input w-full px-4 py-3 text-base bg-white"
                                    />
                                </div>
                            </div>

                            {/* Submit Button */}
                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl px-6 py-4 transition-all duration-200 disabled:opacity-60 flex items-center justify-center gap-2"
                            >
                                {submitting ? (
                                    <>
                                        <FiRefreshCw className="w-5 h-5 animate-spin" />
                                        <span>Creating...</span>
                                    </>
                                ) : (
                                    <span>✓ Create Schedule</span>
                                )}
                            </button>
                        </form>
                    </div>
                )}

                {/* Toggle Form Button */}
                {!showForm && (
                    <button
                        onClick={() => setShowForm(true)}
                        className="mb-6 inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl px-6 py-3 transition-all duration-200 shadow-sm"
                    >
                        <FiPlus className="w-5 h-5" />
                        <span>Add Schedule</span>
                    </button>
                )}

                {/* Schedules List */}
                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <FiRefreshCw className="w-8 h-8 text-blue-600 animate-spin" />
                    </div>
                ) : schedules.length === 0 ? (
                    <div className="panel-card p-12 text-center">
                        <p className="text-4xl mb-4">📅</p>
                        <p className="text-lg font-semibold text-slate-800 mb-4">
                            No schedules created yet
                        </p>
                        <button
                            onClick={() => setShowForm(true)}
                            className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-semibold"
                        >
                            <FiPlus className="w-5 h-5" />
                            Create your first schedule
                        </button>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {schedules.map((schedule) => (
                            <div
                                key={schedule._id}
                                className="panel-card p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                            >
                                <div className="flex-1">
                                    <h3 className="text-lg font-bold text-slate-800 mb-2">
                                        {schedule.medicationId?.name || "Unknown"}
                                    </h3>

                                    <div className="flex flex-wrap gap-2 mb-3">
                                        {schedule.times?.map((time) => (
                                            <span
                                                key={time}
                                                className="inline-flex items-center gap-1 bg-slate-100 text-slate-600 rounded-full px-3 py-1 text-sm"
                                            >
                                                🕐 {time}
                                            </span>
                                        ))}
                                    </div>

                                    <div className="flex flex-wrap gap-2">
                                        {schedule.daysOfWeek?.map((day) => (
                                            <span
                                                key={day}
                                                className="inline-flex text-xs bg-blue-100 text-blue-700 rounded-full px-2 py-1"
                                            >
                                                {day.slice(0, 3)}
                                            </span>
                                        ))}
                                    </div>

                                    <p className="text-sm text-slate-500 mt-3">
                                        {schedule.startDate && `From ${schedule.startDate}`}
                                        {schedule.endDate && ` to ${schedule.endDate}`}
                                    </p>
                                </div>

                                <button
                                    onClick={() => handleDeleteSchedule(schedule._id)}
                                    disabled={deletingId === schedule._id}
                                    className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg px-4 py-2 font-medium transition-colors disabled:opacity-60 flex items-center gap-2"
                                >
                                    <FiTrash2 className="w-4 h-4" />
                                    Delete
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </ElderlyLayout>
    );
}

export default SchedulePage;
