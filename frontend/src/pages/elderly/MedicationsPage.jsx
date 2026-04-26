import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FiEdit2, FiPlus, FiRefreshCw, FiSearch, FiTrash2 } from "react-icons/fi";
import ElderlyLayout from "../../components/ElderlyLayout";
import api from "../../api/axios";
import { buildMediaUrl } from "../../utils/media";

function MedicationsPage() {
    const navigate = useNavigate();

    const [medications, setMedications] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [loading, setLoading] = useState(true);
    const [deletingId, setDeletingId] = useState(null);
    const [refillingId, setRefillingId] = useState(null);

    const fetchMedications = async () => {
        try {
            setLoading(true);
            const response = await api.get("/api/medications");
            setMedications(response?.data || []);
        } catch (error) {
            toast.error("Failed to load medications");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMedications();
    }, []);

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this medication?")) {
            return;
        }

        try {
            setDeletingId(id);
            await api.delete(`/api/medications/${id}`);
            toast.success("Medication deleted successfully");
            fetchMedications();
        } catch (error) {
            toast.error("Failed to delete medication");
        } finally {
            setDeletingId(null);
        }
    };

    const handleRefill = async (medication) => {
        try {
            let updatedStock = 0;

            if (medication.tabletsLeft === null || medication.tabletsLeft === undefined) {
                const stockInput = window.prompt(
                    `Set current stock for ${medication.name}:`,
                    "30",
                );

                if (stockInput === null) {
                    return;
                }

                const parsed = Number(stockInput);

                if (!Number.isFinite(parsed) || parsed < 0) {
                    toast.error("Please enter a valid stock number");
                    return;
                }

                updatedStock = Math.floor(parsed);
            } else {
                const refillInput = window.prompt(
                    `How many tablets did you refill for ${medication.name}?`,
                    "10",
                );

                if (refillInput === null) {
                    return;
                }

                const parsed = Number(refillInput);

                if (!Number.isFinite(parsed) || parsed <= 0) {
                    toast.error("Please enter a valid refill quantity");
                    return;
                }

                updatedStock = Math.floor(medication.tabletsLeft + parsed);
            }

            setRefillingId(medication._id);

            await api.put(`/api/medications/${medication._id}`, {
                tabletsLeft: updatedStock,
                refillThreshold: medication.refillThreshold ?? 5,
            });

            toast.success(`Stock updated: ${updatedStock} tablets`);
            fetchMedications();
        } catch (error) {
            const message = error?.response?.data?.message || "Failed to update refill stock";
            toast.error(message);
        } finally {
            setRefillingId(null);
        }
    };

    const filteredMeds = medications.filter((medication) =>
        medication.name.toLowerCase().includes(searchQuery.toLowerCase()),
    );

    return (
        <ElderlyLayout>
            <div className="page-hero px-4 sm:px-6 md:px-8 py-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="page-title">💊 My Medications</h1>
                        <p className="page-subtitle">Track, update, and organize every medicine clearly.</p>
                    </div>
                    <button
                        onClick={() => navigate("/medications/add")}
                        className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl px-6 py-3 transition-all duration-200 shadow-sm w-fit"
                    >
                        <FiPlus className="w-5 h-5" />
                        <span>Add Medication</span>
                    </button>
                </div>
            </div>

            <div className="px-4 sm:px-6 py-6 pb-6 md:pb-8">
                <div className="mb-6 relative">
                    <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                    <input
                        type="text"
                        placeholder="Search medications..."
                        value={searchQuery}
                        onChange={(event) => setSearchQuery(event.target.value)}
                        className="soft-input w-full px-4 py-3 pl-12 text-base bg-white"
                    />
                </div>

                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <FiRefreshCw className="w-8 h-8 text-blue-600 animate-spin" />
                    </div>
                ) : filteredMeds.length === 0 ? (
                    <div className="panel-card p-12 text-center">
                        <p className="text-4xl mb-4">💊</p>
                        <p className="text-lg font-semibold text-slate-800 mb-2">No medications added yet</p>
                        <button
                            onClick={() => navigate("/medications/add")}
                            className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-semibold mt-4"
                        >
                            <FiPlus className="w-5 h-5" />
                            <span>Add your first medication</span>
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                        {filteredMeds.map((med) => (
                            <div
                                key={med._id}
                                className="panel-card overflow-hidden"
                            >
                                {med.medicationImage ? (
                                    <img
                                        src={buildMediaUrl(med.medicationImage)}
                                        alt={med.name}
                                        className="w-full h-36 object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-36 bg-gradient-to-br from-blue-100 to-blue-50 flex items-center justify-center text-5xl">
                                        💊
                                    </div>
                                )}

                                <div className="p-5">
                                    <h3 className="text-xl font-bold text-slate-800 mb-3">{med.name}</h3>

                                    <div className="space-y-2 text-sm text-slate-600 mb-4">
                                        <div>
                                            <span className="font-semibold">💊 Dosage:</span> {med.dosage}
                                        </div>
                                        <div>
                                            <span className="font-semibold">🎨 Color:</span>{" "}
                                            <span
                                                className="inline-block w-3 h-3 rounded-full border border-slate-300 mr-1"
                                                style={{ backgroundColor: med.color || "#d1d5db" }}
                                            />
                                            {med.color || "-"}
                                        </div>
                                        <div>
                                            <span className="font-semibold">⬡ Shape:</span> {med.shape || "-"}
                                        </div>
                                        {med.tabletsLeft !== null && med.tabletsLeft !== undefined && (
                                            <div>
                                                <span className="font-semibold">📦 Tablets Left:</span> {med.tabletsLeft}
                                                {med.tabletsLeft <= (med.refillThreshold ?? 5) && (
                                                    <span className="ml-2 inline-block rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700">
                                                        Low stock
                                                    </span>
                                                )}
                                            </div>
                                        )}
                                        {med.description && (
                                            <div>
                                                <span className="font-semibold">📝 Description:</span>
                                                <p className="text-slate-600 line-clamp-2 mt-1">{med.description}</p>
                                            </div>
                                        )}
                                    </div>

                                    <button
                                        onClick={() => handleRefill(med)}
                                        disabled={refillingId === med._id}
                                        className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700 transition-colors hover:bg-emerald-100 disabled:opacity-60"
                                    >
                                        {refillingId === med._id
                                            ? "Updating stock..."
                                            : med.tabletsLeft !== null && med.tabletsLeft !== undefined
                                                ? "Refill Stock"
                                                : "Set Stock"}
                                    </button>

                                    <div className="flex flex-col sm:flex-row gap-3 border-t border-slate-100 pt-3 mt-3">
                                        <button
                                            onClick={() => navigate(`/medications/edit/${med._id}`)}
                                            className="flex-1 flex items-center justify-center gap-2 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 rounded-lg px-4 py-2 text-sm font-medium transition-colors"
                                        >
                                            <FiEdit2 className="w-4 h-4" />
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => handleDelete(med._id)}
                                            disabled={deletingId === med._id}
                                            className="flex-1 flex items-center justify-center gap-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:opacity-60"
                                        >
                                            <FiTrash2 className="w-4 h-4" />
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </ElderlyLayout>
    );
}

export default MedicationsPage;
