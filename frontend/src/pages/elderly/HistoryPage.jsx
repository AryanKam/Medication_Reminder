import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { FiRefreshCw, FiFilter, FiX } from "react-icons/fi";
import ElderlyLayout from "../../components/ElderlyLayout";
import api from "../../api/axios";
import { buildMediaUrl } from "../../utils/media";

function HistoryPage() {
    const [histories, setHistories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        scheduled: 0,
        taken: 0,
        missed: 0,
    });

    const [filters, setFilters] = useState({
        startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
            .toISOString()
            .split("T")[0],
        endDate: new Date().toISOString().split("T")[0],
    });

    useEffect(() => {
        fetchHistory();
    }, []);

    const fetchHistory = async () => {
        try {
            setLoading(true);
            const params = {
                startDate: filters.startDate,
                endDate: filters.endDate,
            };

            const response = await api.get("/api/doselogs", { params });
            const logs = response.data || [];

            setHistories(logs);

            // Calculate stats
            setStats({
                scheduled: logs.length,
                taken: logs.filter((l) => l.status === "taken").length,
                missed: logs.filter((l) => l.status === "missed").length,
            });
        } catch (error) {
            toast.error("Failed to load history");
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleFilter = () => {
        fetchHistory();
    };

    const handleClear = () => {
        setFilters({
            startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
                .toISOString()
                .split("T")[0],
            endDate: new Date().toISOString().split("T")[0],
        });
    };

    const formatDate = (date) => {
        return new Intl.DateTimeFormat("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        }).format(new Date(date));
    };

    return (
        <ElderlyLayout>
            {/* Top Header */}
            <div className="page-hero px-4 sm:px-6 md:px-8 py-6">
                <h1 className="page-title">📋 Dose History</h1>
                <p className="page-subtitle">Review adherence trends and missed doses with clarity.</p>
            </div>

            {/* Content */}
            <div className="px-4 sm:px-6 py-6 pb-6 md:pb-8">
                {/* Filter Bar */}
                <div className="panel-card p-4 mb-6">
                    <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-end flex-wrap">
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                                Start Date
                            </label>
                            <input
                                type="date"
                                value={filters.startDate}
                                onChange={(e) =>
                                    setFilters({
                                        ...filters,
                                        startDate: e.target.value,
                                    })
                                }
                                className="soft-input px-4 py-2 text-base bg-white"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                                End Date
                            </label>
                            <input
                                type="date"
                                value={filters.endDate}
                                onChange={(e) =>
                                    setFilters({
                                        ...filters,
                                        endDate: e.target.value,
                                    })
                                }
                                className="soft-input px-4 py-2 text-base bg-white"
                            />
                        </div>

                        <button
                            onClick={handleFilter}
                            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl px-6 py-2 transition-colors"
                        >
                            <FiFilter className="w-5 h-5" />
                            Filter
                        </button>

                        <button
                            onClick={handleClear}
                            className="inline-flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold rounded-xl px-6 py-2 transition-colors"
                        >
                            <FiX className="w-5 h-5" />
                            Clear
                        </button>
                    </div>
                </div>

                {/* Summary Stats */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                    {/* Total Scheduled */}
                    <div className="kpi-card p-4">
                        <p className="text-sm text-slate-500 uppercase tracking-wide font-semibold">
                            Total Scheduled
                        </p>
                        <p className="text-3xl font-bold text-slate-800">{stats.scheduled}</p>
                    </div>

                    {/* Total Taken */}
                    <div className="kpi-card p-4 border-emerald-100">
                        <p className="text-sm text-emerald-700 uppercase tracking-wide font-semibold">
                            Taken
                        </p>
                        <p className="text-3xl font-bold text-emerald-600">{stats.taken}</p>
                    </div>

                    {/* Total Missed */}
                    <div className="kpi-card p-4 border-rose-100">
                        <p className="text-sm text-rose-700 uppercase tracking-wide font-semibold">
                            Missed
                        </p>
                        <p className="text-3xl font-bold text-rose-600">{stats.missed}</p>
                    </div>
                </div>

                {/* History List */}
                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <FiRefreshCw className="w-8 h-8 text-blue-600 animate-spin" />
                    </div>
                ) : histories.length === 0 ? (
                    <div className="panel-card p-12 text-center">
                        <p className="text-4xl mb-4">📭</p>
                        <p className="text-lg font-semibold text-slate-800">
                            No history found for selected period
                        </p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {histories.map((entry) => {
                            const statusConfig = {
                                taken: {
                                    badge: "bg-emerald-100 text-emerald-700",
                                    label: "✅ Taken",
                                },
                                missed: {
                                    badge: "bg-rose-100 text-rose-700",
                                    label: "❌ Missed",
                                },
                                pending: {
                                    badge: "bg-amber-100 text-amber-700",
                                    label: "⏳ Pending",
                                },
                            };

                            const config = statusConfig[entry.status] || statusConfig.pending;

                            return (
                                <div
                                    key={entry._id}
                                    className="panel-card rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                                >
                                    <div className="flex items-center gap-3 flex-1">
                                        {/* Medication Image */}
                                        {entry.medicationId?.medicationImage ? (
                                            <img
                                                src={buildMediaUrl(entry.medicationId.medicationImage)}
                                                alt={entry.medicationId.name}
                                                className="w-12 h-12 rounded-xl object-cover"
                                            />
                                        ) : (
                                            <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-xl">
                                                💊
                                            </div>
                                        )}

                                        <div className="flex-1 min-w-0">
                                            <p className="font-semibold text-slate-800">
                                                {entry.medicationId?.name || "Unknown"}
                                            </p>
                                            <p className="text-sm text-slate-500">
                                                {formatDate(entry.createdAt)}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Status Badge */}
                                    <div className={`rounded-full px-4 py-2 text-sm font-semibold text-center whitespace-nowrap self-start sm:self-auto sm:ml-4 ${config.badge}`}>
                                        {config.label}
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

export default HistoryPage;
