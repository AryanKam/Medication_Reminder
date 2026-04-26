import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FiRefreshCw } from "react-icons/fi";
import { toast } from "react-toastify";
import api from "../../api/axios";
import CaregiverLayout from "../../components/CaregiverLayout";
import useAuthStore from "../../store/authStore";

const calculateDoseStats = (doses = []) => ({
    total: doses.length,
    taken: doses.filter((dose) => dose.status === "taken").length,
    missed: doses.filter((dose) => dose.status === "missed").length,
    pending: doses.filter((dose) => dose.status === "pending").length,
});

const getInitials = (name = "Patient") =>
    name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);

function CaregiverDashboard() {
    const navigate = useNavigate();
    const location = useLocation();
    const user = useAuthStore((state) => state.user);

    const [loading, setLoading] = useState(true);
    const [linking, setLinking] = useState(false);
    const [linkedPatients, setLinkedPatients] = useState([]);
    const [patientStatsMap, setPatientStatsMap] = useState({});
    const [linkEmail, setLinkEmail] = useState("");
    const [linkFeedback, setLinkFeedback] = useState({ type: "", message: "" });

    const [currentTime, setCurrentTime] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    const formatDate = (date) =>
        new Intl.DateTimeFormat("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
        }).format(date);

    const formatTime = (date) =>
        new Intl.DateTimeFormat("en-US", {
            hour: "2-digit",
            minute: "2-digit",
        }).format(date);

    const fetchDashboard = async () => {
        try {
            setLoading(true);
            const { data: patients } = await api.get("/api/caregiver/linked-users");
            const patientList = Array.isArray(patients) ? patients : [];
            setLinkedPatients(patientList);

            const dashboardResponses = await Promise.all(
                patientList.map(async (patient) => {
                    try {
                        const { data } = await api.get(`/api/caregiver/dashboard/${patient._id}`);
                        return {
                            patientId: patient._id,
                            todaysDoseSchedule: data?.todaysDoseSchedule || [],
                        };
                    } catch (error) {
                        return {
                            patientId: patient._id,
                            todaysDoseSchedule: [],
                        };
                    }
                }),
            );

            const statsMap = {};
            dashboardResponses.forEach((result) => {
                statsMap[result.patientId] = calculateDoseStats(result.todaysDoseSchedule);
            });

            setPatientStatsMap(statsMap);
        } catch (error) {
            toast.error("Failed to load caregiver dashboard");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboard();
    }, []);

    useEffect(() => {
        if (location.pathname === "/caregiver/patients") {
            const element = document.getElementById("patients");
            element?.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    }, [location.pathname]);

    const aggregatedStats = useMemo(() => {
        return linkedPatients.reduce(
            (acc, patient) => {
                const stats = patientStatsMap[patient._id] || {
                    total: 0,
                    taken: 0,
                    missed: 0,
                    pending: 0,
                };

                acc.totalPatients += 1;
                acc.taken += stats.taken;
                acc.missed += stats.missed;
                acc.pending += stats.pending;
                return acc;
            },
            {
                totalPatients: 0,
                taken: 0,
                missed: 0,
                pending: 0,
            },
        );
    }, [linkedPatients, patientStatsMap]);

    const handleLinkPatient = async (event) => {
        event.preventDefault();

        if (!linkEmail.trim()) {
            setLinkFeedback({ type: "error", message: "Please enter a patient email address." });
            return;
        }

        try {
            setLinking(true);
            setLinkFeedback({ type: "", message: "" });

            await api.post("/api/caregiver/link", {
                elderlyUserEmail: linkEmail.trim(),
            });

            setLinkEmail("");
            setLinkFeedback({
                type: "success",
                message: "Patient linked successfully. Dashboard is updated.",
            });
            toast.success("Patient linked successfully");
            fetchDashboard();
        } catch (error) {
            const message = error?.response?.data?.message || "Failed to link patient";
            setLinkFeedback({ type: "error", message });
            toast.error(message);
        } finally {
            setLinking(false);
        }
    };

    return (
        <CaregiverLayout>
            <div className="page-hero px-4 sm:px-6 md:px-8 py-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <h1 className="page-title text-2xl md:text-3xl">
                            Welcome back, {user?.name?.split(" ")[0] || "Caregiver"} 👩‍⚕️
                        </h1>
                        <p className="page-subtitle text-sm">{formatDate(currentTime)}</p>
                    </div>
                    <div className="text-left md:text-right">
                        <p className="text-2xl font-bold text-emerald-600">{formatTime(currentTime)}</p>
                        <p className="text-xs text-slate-600">Current Time</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 px-4 sm:px-6 py-6">
                <div className="kpi-card p-5 border-blue-100">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-2xl">
                            👥
                        </div>
                        <div>
                            <p className="text-sm text-blue-700 uppercase tracking-wide font-semibold">Total Patients</p>
                            <p className="text-3xl font-bold text-blue-700">{aggregatedStats.totalPatients}</p>
                        </div>
                    </div>
                </div>

                <div className="kpi-card p-5 border-emerald-100">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center text-2xl">
                            ✅
                        </div>
                        <div>
                            <p className="text-sm text-emerald-700 uppercase tracking-wide font-semibold">Doses Taken Today</p>
                            <p className="text-3xl font-bold text-emerald-700">{aggregatedStats.taken}</p>
                        </div>
                    </div>
                </div>

                <div className="kpi-card p-5 border-rose-100">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-rose-50 flex items-center justify-center text-2xl">
                            ❌
                        </div>
                        <div>
                            <p className="text-sm text-rose-700 uppercase tracking-wide font-semibold">Missed Today</p>
                            <p className="text-3xl font-bold text-rose-700">{aggregatedStats.missed}</p>
                        </div>
                    </div>
                </div>

                <div className="kpi-card p-5 border-amber-100">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-amber-50 flex items-center justify-center text-2xl">
                            ⏳
                        </div>
                        <div>
                            <p className="text-sm text-amber-700 uppercase tracking-wide font-semibold">Pending Today</p>
                            <p className="text-3xl font-bold text-amber-700">{aggregatedStats.pending}</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="px-4 sm:px-6">
                <div className="panel-card p-6 mb-6">
                    <form onSubmit={handleLinkPatient}>
                        <div className="flex flex-col lg:flex-row items-start lg:items-center gap-5">
                            <div className="w-16 h-16 rounded-full bg-emerald-100 text-3xl flex items-center justify-center shrink-0">
                                🔗
                            </div>

                            <div className="flex-1 w-full">
                                <h2 className="text-xl font-bold text-slate-700">Link a New Patient</h2>
                                <p className="text-slate-600 mt-1 mb-4">
                                    Enter your patient's email address to connect
                                </p>

                                <div className="flex flex-col sm:flex-row gap-3">
                                    <input
                                        type="email"
                                        value={linkEmail}
                                        onChange={(event) => setLinkEmail(event.target.value)}
                                        placeholder="patient@example.com"
                                        className="soft-input flex-1 w-full px-4 py-3 text-slate-700"
                                    />
                                    <button
                                        type="submit"
                                        disabled={linking}
                                        className="rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white transition-all hover:bg-emerald-700 disabled:opacity-60"
                                    >
                                        {linking ? "Linking..." : "Link Patient"}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </form>

                    {linkFeedback.type === "success" && (
                        <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700 transition-all duration-300">
                            {linkFeedback.message}
                        </div>
                    )}

                    {linkFeedback.type === "error" && (
                        <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                            {linkFeedback.message}
                        </div>
                    )}
                </div>
            </div>

            <div id="patients" className="px-4 sm:px-6 pb-6 md:pb-8">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-bold text-slate-700">My Patients</h2>
                    <span className="inline-flex rounded-full bg-emerald-100 px-3 py-1 text-sm font-semibold text-emerald-700">
                        {linkedPatients.length}
                    </span>
                </div>

                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <FiRefreshCw className="w-8 h-8 text-emerald-600 animate-spin" />
                    </div>
                ) : linkedPatients.length === 0 ? (
                    <div className="panel-card p-12 text-center">
                        <p className="text-5xl mb-3">👥</p>
                        <p className="text-xl text-slate-400 font-semibold mb-4">No patients linked yet</p>
                        <button
                            type="button"
                            onClick={() => document.getElementById("patients")?.scrollIntoView({ behavior: "smooth" })}
                            className="rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white transition-all hover:bg-emerald-700"
                        >
                            Link your first patient
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                        {linkedPatients.map((patient) => {
                            const stats = patientStatsMap[patient._id] || {
                                taken: 0,
                                missed: 0,
                            };

                            return (
                                <div
                                    key={patient._id}
                                    className="panel-card overflow-hidden rounded-2xl"
                                >
                                    <div className="h-2 bg-emerald-500" />
                                    <div className="p-5">
                                        <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-2xl font-bold text-emerald-700">
                                            {getInitials(patient.name)}
                                        </div>

                                        <h3 className="text-xl font-bold text-slate-700">{patient.name}</h3>
                                        <p className="mb-3 text-sm text-slate-600">{patient.email}</p>

                                        <div className="mb-3 flex gap-3">
                                            <span className="rounded-lg bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-700">
                                                {stats.taken || 0} taken today
                                            </span>
                                            <span className="rounded-lg bg-rose-50 px-2 py-1 text-xs font-semibold text-rose-700">
                                                {stats.missed || 0} missed today
                                            </span>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => navigate(`/caregiver/patient/${patient._id}`)}
                                            className="mt-3 w-full rounded-xl bg-emerald-600 py-3 font-semibold text-white transition-all hover:bg-emerald-700"
                                        >
                                            View Dashboard →
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </CaregiverLayout>
    );
}

export default CaregiverDashboard;
