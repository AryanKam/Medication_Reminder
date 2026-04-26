import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { FiClock, FiRefreshCw } from "react-icons/fi";
import ElderlyLayout from "../../components/ElderlyLayout";
import api from "../../api/axios";
import useAuthStore from "../../store/authStore";
import {
    clearAllReminders,
    getNotificationPermission,
    requestNotificationPermission,
    scheduleReminderNotifications,
} from "../../utils/notificationService";
import { buildMediaUrl } from "../../utils/media";

function ElderlyDashboard() {
    const user = useAuthStore((state) => state.user);
    const [stats, setStats] = useState({
        today: 0,
        taken: 0,
        missed: 0,
        pending: 0,
    });
    const [todaysDoses, setTodaysDoses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentTime, setCurrentTime] = useState(new Date());
    const [submittingDose, setSubmittingDose] = useState(null);
    const [notificationPermission, setNotificationPermission] = useState("default");
    const [notificationBannerDismissed, setNotificationBannerDismissed] = useState(false);
    const [streakStats, setStreakStats] = useState({ streakDays: 0, badges: [] });
    const [lowStockMedications, setLowStockMedications] = useState([]);

    // Update time every second
    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    // Fetch today's doses
    useEffect(() => {
        fetchTodaysDoses();
        const interval = setInterval(fetchTodaysDoses, 60000); // Refresh every minute
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        const permission = getNotificationPermission();
        setNotificationPermission(permission);
    }, []);

    useEffect(() => {
        const timeoutIds = scheduleReminderNotifications(todaysDoses);

        return () => {
            clearAllReminders(timeoutIds);
        };
    }, [todaysDoses, notificationPermission]);

    const fetchTodaysDoses = async () => {
        try {
            setLoading(true);
            const [doseResponse, streakResponse, medicationsResponse] = await Promise.all([
                api.get("/api/doselogs/today"),
                api.get("/api/doselogs/streak"),
                api.get("/api/medications"),
            ]);

            const doses = doseResponse.data || [];
            const medications = medicationsResponse.data || [];
            const lowStock = medications.filter(
                (medication) =>
                    medication.tabletsLeft !== null
                    && medication.tabletsLeft !== undefined
                    && medication.tabletsLeft <= (medication.refillThreshold ?? 5),
            );

            setTodaysDoses(doses);
            setStreakStats(streakResponse?.data || { streakDays: 0, badges: [] });
            setLowStockMedications(lowStock);

            // Calculate stats
            const stats = {
                today: doses.length,
                taken: doses.filter((d) => d.status === "taken").length,
                missed: doses.filter((d) => d.status === "missed").length,
                pending: doses.filter((d) => d.status === "pending").length,
            };

            setStats(stats);
        } catch (error) {
            toast.error("Failed to load today's doses");
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleMarkAsTaken = async (dose) => {
        const scheduleId = dose?.scheduleId;
        const medicationId = dose?.medicationId?._id || dose?.medicationId;
        const scheduledTime = dose?.scheduledTime;
        const scheduledDate = dose?.scheduledDate || new Date().toISOString();

        if (!scheduleId || !medicationId || !scheduledTime) {
            toast.error("Dose details are missing");
            return;
        }

        try {
            const doseKey = `${scheduleId}-${scheduledTime}`;
            setSubmittingDose(doseKey);

            await api.post(`/api/doselogs/taken`, {
                scheduleId,
                medicationId,
                scheduledTime,
                scheduledDate,
            });

            toast.success("✅ Marked as taken!");
            fetchTodaysDoses();
        } catch (error) {
            const msg =
                error?.response?.data?.message || "Failed to mark dose as taken";
            toast.error(msg);
        } finally {
            setSubmittingDose(null);
        }
    };

    const handleEnableNotifications = async () => {
        const permission = await requestNotificationPermission();
        setNotificationPermission(permission);

        if (permission === "granted") {
            toast.success("Notifications enabled successfully");
        } else if (permission === "unsupported") {
            toast.error("This browser does not support notifications");
        } else if (permission === "insecure") {
            toast.error("Notifications require a secure context (localhost or HTTPS)");
        } else if (permission === "denied") {
            toast.info("Notifications are blocked. Please allow them from browser site settings.");
        } else {
            toast.info("Notifications are still disabled");
        }
    };

    const formatDate = (date) => {
        return new Intl.DateTimeFormat("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
        }).format(date);
    };

    const formatTime = (date) => {
        return new Intl.DateTimeFormat("en-US", {
            hour: "2-digit",
            minute: "2-digit",
        }).format(date);
    };

    const getGreeting = () => {
        const hour = currentTime.getHours();
        if (hour < 12) return "Good Morning";
        if (hour < 18) return "Good Afternoon";
        return "Good Evening";
    };

    return (
        <ElderlyLayout>
            {/* Top Header */}
            <div className="page-hero px-4 sm:px-6 md:px-8 py-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <h1 className="page-title">
                            {getGreeting()}, {user?.name?.split(" ")[0]} 👋
                        </h1>
                        <p className="page-subtitle text-sm">
                            {formatDate(currentTime)}
                        </p>
                        <div className="mt-2 inline-flex items-center rounded-full bg-orange-100 px-3 py-1 text-sm font-semibold text-orange-700">
                            🔥 {streakStats.streakDays || 0} Day Streak
                        </div>
                    </div>
                    <div className="text-left md:text-right">
                        <p className="text-2xl font-bold text-blue-600">
                            {formatTime(currentTime)}
                        </p>
                        <p className="text-xs text-slate-600">Current Time</p>
                    </div>
                </div>
            </div>

            {notificationPermission !== "granted" && !notificationBannerDismissed && (
                <div className="px-4 sm:px-6 pt-6">
                    <div className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 md:flex-row md:items-center md:justify-between">
                        <div className="flex items-center gap-3 text-amber-800">
                            <span className="text-xl">⚠️</span>
                            <p className="text-sm font-medium">
                                Enable notifications to receive medication reminders
                            </p>
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                onClick={handleEnableNotifications}
                                className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-amber-600"
                            >
                                Enable Now
                            </button>
                            <button
                                onClick={() => setNotificationBannerDismissed(true)}
                                className="rounded-lg px-2 py-2 text-amber-700 hover:bg-amber-100"
                            >
                                ✕
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {streakStats.badges?.length > 0 && (
                <div className="px-4 sm:px-6 pt-6">
                    <div className="panel-card p-4">
                        <p className="text-sm font-semibold text-slate-700 mb-2">🏅 Achievements</p>
                        <div className="flex flex-wrap gap-2">
                            {streakStats.badges.map((badge) => (
                                <span
                                    key={badge}
                                    className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700"
                                >
                                    {badge}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {lowStockMedications.length > 0 && (
                <div className="px-4 sm:px-6 pt-6">
                    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
                        <p className="text-sm font-semibold text-amber-800 mb-2">⚠️ Refill reminders</p>
                        <div className="space-y-1 text-sm text-amber-700">
                            {lowStockMedications.map((medication) => (
                                <p key={medication._id}>
                                    Only {medication.tabletsLeft} tablets left of {medication.name}
                                </p>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 px-4 sm:px-6 py-6">
                {/* Today's Doses */}
                <div className="kpi-card p-5">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-2xl">
                            💊
                        </div>
                        <div>
                            <p className="text-sm text-slate-500 uppercase tracking-wide font-semibold">
                                Today's Doses
                            </p>
                            <p className="text-3xl font-bold text-slate-700">
                                {stats.today}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Taken */}
                <div className="kpi-card p-5 border-emerald-100">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center text-2xl">
                            ✅
                        </div>
                        <div>
                            <p className="text-sm text-emerald-700 uppercase tracking-wide font-semibold">
                                Taken
                            </p>
                            <p className="text-3xl font-bold text-emerald-600">
                                {stats.taken}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Missed */}
                <div className="kpi-card p-5 border-rose-100">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-rose-50 flex items-center justify-center text-2xl">
                            ❌
                        </div>
                        <div>
                            <p className="text-sm text-rose-700 uppercase tracking-wide font-semibold">
                                Missed
                            </p>
                            <p className="text-3xl font-bold text-rose-600">
                                {stats.missed}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Pending */}
                <div className="kpi-card p-5 border-amber-100">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-amber-50 flex items-center justify-center text-2xl">
                            ⏳
                        </div>
                        <div>
                            <p className="text-sm text-amber-700 uppercase tracking-wide font-semibold">
                                Pending
                            </p>
                            <p className="text-3xl font-bold text-amber-600">
                                {stats.pending}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Today's Medications Section */}
            <div className="px-4 sm:px-6 pb-6 md:pb-8">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                    <h2 className="text-xl font-bold text-slate-700">
                        Today's Medications
                    </h2>
                    <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 rounded-full px-4 py-2 text-sm font-medium w-fit">
                        📅 {formatDate(currentTime)}
                    </div>
                </div>

                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <FiRefreshCw className="w-8 h-8 text-blue-600 animate-spin" />
                    </div>
                ) : todaysDoses.length === 0 ? (
                    <div className="panel-card p-12 text-center">
                        <p className="text-2xl mb-2">😴</p>
                        <p className="text-lg font-semibold text-slate-700 mb-1">
                            No medications today
                        </p>
                        <p className="text-slate-600">
                            You have a free day! Enjoy your rest.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                        {todaysDoses.map((dose) => {
                            const statusConfig = {
                                taken: {
                                    borderColor: "border-emerald-200",
                                    barColor: "bg-emerald-500",
                                    badge: "bg-emerald-100 text-emerald-700",
                                    label: "✅ Taken",
                                },
                                missed: {
                                    borderColor: "border-rose-200",
                                    barColor: "bg-rose-500",
                                    badge: "bg-rose-100 text-rose-700",
                                    label: "❌ Missed",
                                },
                                pending: {
                                    borderColor: "border-amber-200",
                                    barColor: "bg-amber-500",
                                    badge: "bg-amber-100 text-amber-700",
                                    label: "⏳ Pending",
                                },
                            };

                            const config = statusConfig[dose.status] || statusConfig.pending;

                            return (
                                <div
                                    key={dose._id}
                                    className={`panel-card rounded-2xl border ${config.borderColor} overflow-hidden`}
                                >
                                    {/* Top Color Bar */}
                                    <div className={`h-1.5 ${config.barColor}`} />

                                    {/* Card Content */}
                                    <div className="p-5">
                                        {/* Medication Details */}
                                        <div className="flex gap-4 mb-4">
                                            {dose.medicationId?.medicationImage ? (
                                                <img
                                                    src={buildMediaUrl(dose.medicationId.medicationImage)}
                                                    alt={dose.medicationId.name}
                                                    className="w-14 h-14 rounded-xl object-cover shadow-sm"
                                                />
                                            ) : (
                                                <div className="w-14 h-14 rounded-xl bg-slate-100 flex items-center justify-center text-2xl">
                                                    💊
                                                </div>
                                            )}
                                            <div className="flex-1">
                                                <h3 className="text-lg font-bold text-slate-700">
                                                    {dose.medicationId?.name || "Unknown"}
                                                </h3>
                                                <p className="text-sm text-slate-600">
                                                    {dose.medicationId?.dosage}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Time Badge */}
                                        <div className="inline-flex items-center gap-2 bg-slate-100 text-slate-600 rounded-full px-3 py-1 text-sm mb-3">
                                            <FiClock className="w-4 h-4" />
                                            {dose.scheduledTime || "N/A"}
                                        </div>

                                        {/* Status Badge */}
                                        <div className={`inline-block rounded-full px-4 py-1.5 text-sm font-semibold ${config.badge}`}>
                                            {config.label}
                                        </div>

                                        {/* Mark as Taken Button */}
                                        {dose.status === "pending" && (
                                            <button
                                                onClick={() => handleMarkAsTaken(dose)}
                                                disabled={submittingDose === `${dose.scheduleId}-${dose.scheduledTime}`}
                                                className="w-full mt-4 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded-xl py-3 transition-all duration-200 disabled:opacity-60 flex items-center justify-center gap-2"
                                            >
                                                {submittingDose === `${dose.scheduleId}-${dose.scheduledTime}` ? (
                                                    <>
                                                        <FiRefreshCw className="w-5 h-5 animate-spin" />
                                                        <span>Marking...</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <span>✓</span>
                                                        <span>Mark as Taken</span>
                                                    </>
                                                )}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </ElderlyLayout>
    );
}

export default ElderlyDashboard;
