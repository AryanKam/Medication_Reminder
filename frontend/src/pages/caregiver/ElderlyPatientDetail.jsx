import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FiClock, FiRefreshCw } from "react-icons/fi";
import { toast } from "react-toastify";
import api from "../../api/axios";
import CaregiverLayout from "../../components/CaregiverLayout";
import { buildMediaUrl } from "../../utils/media";

const getDoseStats = (doses = []) => ({
    today: doses.length,
    taken: doses.filter((dose) => dose.status === "taken").length,
    missed: doses.filter((dose) => dose.status === "missed").length,
    pending: doses.filter((dose) => dose.status === "pending").length,
});

const toDateKey = (date) => new Date(date).toISOString().slice(0, 10);

function ElderlyPatientDetail() {
    const navigate = useNavigate();
    const { elderlyUserId } = useParams();

    const [loading, setLoading] = useState(true);
    const [unlinking, setUnlinking] = useState(false);
    const [data, setData] = useState({
        elderlyUser: null,
        medications: [],
        todaysDoseSchedule: [],
    });
    const [historyLogs, setHistoryLogs] = useState([]);
    const [notes, setNotes] = useState([]);
    const [newNote, setNewNote] = useState("");
    const [noteSubmitting, setNoteSubmitting] = useState(false);

    const fetchDetail = async () => {
        try {
            setLoading(true);

            const [{ data: dashboardData }, { data: logsData }, { data: notesData }] = await Promise.all([
                api.get(`/api/caregiver/dashboard/${elderlyUserId}`),
                api.get(`/api/doselogs?userId=${elderlyUserId}`),
                api.get(`/api/caregiver/notes/${elderlyUserId}`),
            ]);

            setData({
                elderlyUser: dashboardData?.elderlyUser || null,
                medications: dashboardData?.medications || [],
                todaysDoseSchedule: dashboardData?.todaysDoseSchedule || [],
            });

            setHistoryLogs(Array.isArray(logsData) ? logsData : []);
            setNotes(Array.isArray(notesData) ? notesData : []);
        } catch (error) {
            toast.error(error?.response?.data?.message || "Failed to load patient dashboard");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDetail();
    }, [elderlyUserId]);

    const stats = useMemo(() => getDoseStats(data.todaysDoseSchedule), [data.todaysDoseSchedule]);

    const last7Days = useMemo(() => {
        const today = new Date();
        const days = [];

        for (let i = 6; i >= 0; i -= 1) {
            const day = new Date(today);
            day.setDate(today.getDate() - i);
            days.push({
                label: day.toLocaleDateString("en-US", { weekday: "short" }).toUpperCase(),
                dateKey: toDateKey(day),
                taken: 0,
                missed: 0,
            });
        }

        const dayMap = new Map(days.map((day) => [day.dateKey, day]));

        historyLogs.forEach((log) => {
            const key = toDateKey(log.scheduledDate);
            const bucket = dayMap.get(key);

            if (!bucket) {
                return;
            }

            if (log.status === "taken") {
                bucket.taken += 1;
            }

            if (log.status === "missed") {
                bucket.missed += 1;
            }
        });

        return days;
    }, [historyLogs]);

    const maxDayValue = useMemo(() => {
        const values = last7Days.map((day) => day.taken + day.missed);
        return Math.max(...values, 1);
    }, [last7Days]);

    const handleUnlink = async () => {
        try {
            setUnlinking(true);
            await api.delete(`/api/caregiver/unlink/${elderlyUserId}`);
            toast.success("Patient unlinked successfully");
            navigate("/caregiver/dashboard");
        } catch (error) {
            toast.error(error?.response?.data?.message || "Failed to unlink patient");
        } finally {
            setUnlinking(false);
        }
    };

    const handleAddNote = async (event) => {
        event.preventDefault();

        if (!newNote.trim()) {
            return;
        }

        try {
            setNoteSubmitting(true);
            const response = await api.post(`/api/caregiver/notes/${elderlyUserId}`, {
                note: newNote,
            });

            setNotes((prev) => [response.data, ...prev]);
            setNewNote("");
            toast.success("Note added");
        } catch (error) {
            toast.error(error?.response?.data?.message || "Failed to add note");
        } finally {
            setNoteSubmitting(false);
        }
    };

    return (
        <CaregiverLayout>
            {loading ? (
                <div className="flex items-center justify-center py-16">
                    <FiRefreshCw className="w-8 h-8 text-emerald-600 animate-spin" />
                </div>
            ) : (
                <>
                    <div className="page-hero px-6 md:px-8 py-6">
                        <div className="flex flex-col lg:flex-row gap-4 lg:items-center lg:justify-between">
                            <div>
                                <button
                                    type="button"
                                    onClick={() => navigate("/caregiver/dashboard")}
                                    className="text-emerald-600 hover:text-emerald-700 font-semibold"
                                >
                                    ← Back to Dashboard
                                </button>
                                <h1 className="page-title mt-2 text-2xl">
                                    {data.elderlyUser?.name || "Patient"}
                                </h1>
                                <p className="page-subtitle">{data.elderlyUser?.email || "-"}</p>
                            </div>

                            <button
                                type="button"
                                onClick={handleUnlink}
                                disabled={unlinking}
                                className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 font-semibold text-rose-600 transition-all hover:bg-rose-600 hover:text-white disabled:opacity-60"
                            >
                                {unlinking ? "Unlinking..." : "Unlink Patient"}
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 px-4 sm:px-6 py-6">
                        <div className="kpi-card p-5">
                            <p className="text-sm uppercase tracking-wide font-semibold text-slate-500">Doses Today</p>
                            <p className="text-3xl font-bold text-slate-800">{stats.today}</p>
                        </div>
                        <div className="kpi-card p-5 border-emerald-100">
                            <p className="text-sm uppercase tracking-wide font-semibold text-emerald-700">Taken</p>
                            <p className="text-3xl font-bold text-emerald-700">{stats.taken}</p>
                        </div>
                        <div className="kpi-card p-5 border-rose-100">
                            <p className="text-sm uppercase tracking-wide font-semibold text-rose-700">Missed</p>
                            <p className="text-3xl font-bold text-rose-700">{stats.missed}</p>
                        </div>
                        <div className="kpi-card p-5 border-amber-100">
                            <p className="text-sm uppercase tracking-wide font-semibold text-amber-700">Pending</p>
                            <p className="text-3xl font-bold text-amber-700">{stats.pending}</p>
                        </div>
                    </div>

                    <div className="px-4 sm:px-6 py-6">
                        <h2 className="mb-4 text-xl font-bold text-slate-800">Today's Medications</h2>
                        {data.todaysDoseSchedule.length === 0 ? (
                            <div className="panel-card p-8 text-center text-slate-500">
                                No doses scheduled for today.
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                                {data.todaysDoseSchedule.map((dose, index) => {
                                    const statusClass =
                                        dose.status === "taken"
                                            ? "bg-emerald-100 text-emerald-700"
                                            : dose.status === "missed"
                                                ? "bg-rose-100 text-rose-700"
                                                : "bg-amber-100 text-amber-700";

                                    return (
                                        <div key={`${dose.scheduleId}-${dose.scheduledTime}-${index}`} className="panel-card overflow-hidden rounded-2xl">
                                            <div className="h-1.5 bg-emerald-500" />
                                            <div className="p-5">
                                                <div className="mb-3 flex gap-4">
                                                    {dose?.medicationId?.medicationImage ? (
                                                        <img
                                                            src={buildMediaUrl(dose.medicationId.medicationImage)}
                                                            alt={dose?.medicationId?.name || "Medication"}
                                                            className="h-14 w-14 rounded-xl object-cover"
                                                        />
                                                    ) : (
                                                        <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-slate-100 text-2xl">💊</div>
                                                    )}
                                                    <div>
                                                        <h3 className="text-lg font-bold text-slate-800">{dose?.medicationId?.name || "Medication"}</h3>
                                                        <p className="text-sm text-slate-500">{dose?.medicationId?.dosage || "-"}</p>
                                                    </div>
                                                </div>

                                                <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600">
                                                    <FiClock className="h-4 w-4" />
                                                    {dose.scheduledTime}
                                                </div>

                                                <span className={`inline-block rounded-full px-4 py-1.5 text-sm font-semibold ${statusClass}`}>
                                                    {dose.status}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    <div className="px-4 sm:px-6 pb-6">
                        <div className="panel-card p-6">
                            <h2 className="mb-4 text-xl font-bold text-slate-800">7-Day Adherence Overview</h2>

                            <div className="overflow-x-auto">
                                <div className="flex min-w-[460px] gap-3">
                                    {last7Days.map((day) => {
                                        const total = day.taken + day.missed;
                                        const takenHeight = Math.max((day.taken / maxDayValue) * 120, 8);
                                        const missedHeight = Math.max((day.missed / maxDayValue) * 120, 8);

                                        return (
                                            <div key={day.dateKey} className="flex flex-1 flex-col items-center gap-2">
                                                <span className="text-xs uppercase text-slate-500">{day.label}</span>
                                                <div className="flex h-36 w-full max-w-[48px] flex-col justify-end overflow-hidden rounded-md bg-slate-100">
                                                    <div className="w-full bg-emerald-400" style={{ height: `${takenHeight}px` }} />
                                                    <div className="w-full bg-rose-400" style={{ height: `${missedHeight}px` }} />
                                                </div>
                                                <span className="text-xs text-slate-500">{total} total</span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            <div className="mt-4 flex gap-4 text-sm text-slate-600">
                                <span className="inline-flex items-center gap-2">
                                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                                    Taken
                                </span>
                                <span className="inline-flex items-center gap-2">
                                    <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                                    Missed
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="px-4 sm:px-6 pb-6 md:pb-8">
                        <div className="panel-card p-6">
                            <h2 className="mb-4 text-xl font-bold text-slate-800">Patient's Medications</h2>

                            {data.medications.length === 0 ? (
                                <p className="text-slate-500">No medications found.</p>
                            ) : (
                                <ul>
                                    {data.medications.map((medication) => (
                                        <li
                                            key={medication._id}
                                            className="flex items-center gap-4 border-b border-slate-100 py-3 last:border-b-0"
                                        >
                                            {medication.medicationImage ? (
                                                <img
                                                    src={buildMediaUrl(medication.medicationImage)}
                                                    alt={medication.name}
                                                    className="h-12 w-12 rounded-lg object-cover"
                                                />
                                            ) : (
                                                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-slate-100 text-xl">💊</div>
                                            )}

                                            <div className="flex-1 min-w-0">
                                                <p className="truncate font-semibold text-slate-800">{medication.name}</p>
                                                <p className="text-sm text-slate-500">{medication.dosage}</p>
                                            </div>

                                            <div className="flex gap-2">
                                                {medication.color && (
                                                    <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600">
                                                        {medication.color}
                                                    </span>
                                                )}
                                                {medication.shape && (
                                                    <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600">
                                                        {medication.shape}
                                                    </span>
                                                )}
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>

                    <div className="px-4 sm:px-6 pb-6 md:pb-8">
                        <div className="panel-card p-6">
                            <h2 className="mb-4 text-xl font-bold text-slate-800">Caregiver Notes</h2>

                            <form onSubmit={handleAddNote} className="mb-4">
                                <textarea
                                    value={newNote}
                                    onChange={(event) => setNewNote(event.target.value)}
                                    placeholder="Add clinical observation or follow-up note..."
                                    rows={3}
                                    className="soft-input w-full px-4 py-3 text-slate-700"
                                />
                                <div className="mt-3 flex justify-end">
                                    <button
                                        type="submit"
                                        disabled={noteSubmitting || !newNote.trim()}
                                        className="rounded-xl bg-emerald-600 px-4 py-2 font-semibold text-white transition-all hover:bg-emerald-700 disabled:opacity-60"
                                    >
                                        {noteSubmitting ? "Saving..." : "Add Note"}
                                    </button>
                                </div>
                            </form>

                            {notes.length === 0 ? (
                                <p className="text-slate-500">No notes yet.</p>
                            ) : (
                                <div className="space-y-3">
                                    {notes.map((note) => (
                                        <div key={note._id} className="rounded-xl border border-slate-200 bg-white p-4">
                                            <p className="text-slate-700 whitespace-pre-wrap">{note.note}</p>
                                            <p className="mt-2 text-xs text-slate-500">
                                                {new Date(note.createdAt).toLocaleString()}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </>
            )}
        </CaregiverLayout>
    );
}

export default ElderlyPatientDetail;
