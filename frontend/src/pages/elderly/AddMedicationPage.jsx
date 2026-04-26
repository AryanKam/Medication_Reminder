import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { FiArrowLeft, FiCloud, FiRefreshCw, FiX } from "react-icons/fi";
import ElderlyLayout from "../../components/ElderlyLayout";
import api from "../../api/axios";
import { buildMediaUrl } from "../../utils/media";

function AddMedicationPage() {
    const navigate = useNavigate();
    const { id } = useParams();
    const isEditMode = Boolean(id);
    const fileInputRef = useRef(null);

    const [formData, setFormData] = useState({
        name: "",
        description: "",
        dosage: "",
        color: "#5B7CE3",
        shape: "Round",
        tabletsLeft: "",
        refillThreshold: "5",
    });

    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [pageLoading, setPageLoading] = useState(false);
    const [interactionWarnings, setInteractionWarnings] = useState([]);

    useEffect(() => {
        if (!isEditMode) {
            return;
        }

        const loadMedication = async () => {
            try {
                setPageLoading(true);
                const response = await api.get(`/api/medications/${id}`);
                const medication = response.data;

                setFormData({
                    name: medication.name || "",
                    description: medication.description || "",
                    dosage: medication.dosage || "",
                    color: medication.color || "#5B7CE3",
                    shape: medication.shape || "Round",
                    tabletsLeft:
                        medication.tabletsLeft === null || medication.tabletsLeft === undefined
                            ? ""
                            : String(medication.tabletsLeft),
                    refillThreshold:
                        medication.refillThreshold === null || medication.refillThreshold === undefined
                            ? "5"
                            : String(medication.refillThreshold),
                });

                setImagePreview(medication.medicationImage ? buildMediaUrl(medication.medicationImage) : null);
            } catch (error) {
                toast.error(error?.response?.data?.message || "Failed to load medication for editing");
                navigate("/medications");
            } finally {
                setPageLoading(false);
            }
        };

        loadMedication();
    }, [id, isEditMode, navigate]);

    const handleInputChange = (event) => {
        const { name, value } = event.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleFileSelect = (file) => {
        if (!file || !file.type.startsWith("image/")) {
            toast.error("Please select a valid image file");
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            toast.error("Image must be less than 5MB");
            return;
        }

        setImageFile(file);

        const reader = new FileReader();
        reader.onload = (event) => {
            setImagePreview(event.target.result);
        };
        reader.readAsDataURL(file);
    };

    const handleDragOver = (event) => {
        event.preventDefault();
        event.currentTarget.classList.add("border-blue-400", "bg-blue-50");
    };

    const handleDragLeave = (event) => {
        event.currentTarget.classList.remove("border-blue-400", "bg-blue-50");
    };

    const handleDrop = (event) => {
        event.preventDefault();
        event.currentTarget.classList.remove("border-blue-400", "bg-blue-50");

        const files = event.dataTransfer.files;
        if (files.length > 0) {
            handleFileSelect(files[0]);
        }
    };

    useEffect(() => {
        const trimmedName = formData.name.trim();

        if (!trimmedName) {
            setInteractionWarnings([]);
            return;
        }

        const timeoutId = setTimeout(async () => {
            try {
                const response = await api.get("/api/medications/interactions/check", {
                    params: { name: trimmedName },
                });
                setInteractionWarnings(response?.data?.warnings || []);
            } catch (error) {
                setInteractionWarnings([]);
            }
        }, 350);

        return () => clearTimeout(timeoutId);
    }, [formData.name]);

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!formData.name || !formData.dosage || !formData.color || !formData.shape) {
            toast.error("Please fill in all required fields");
            return;
        }

        try {
            setLoading(true);

            const data = new FormData();
            data.append("name", formData.name);
            data.append("description", formData.description);
            data.append("dosage", formData.dosage);
            data.append("color", formData.color);
            data.append("shape", formData.shape);
            data.append("tabletsLeft", formData.tabletsLeft);
            data.append("refillThreshold", formData.refillThreshold);

            if (imageFile) {
                data.append("medicationImage", imageFile);
            }

            if (isEditMode) {
                await api.put(`/api/medications/${id}`, data, {
                    headers: { "Content-Type": "multipart/form-data" },
                });
            } else {
                await api.post("/api/medications", data, {
                    headers: { "Content-Type": "multipart/form-data" },
                });
            }

            toast.success(isEditMode ? "Medication updated successfully!" : "Medication added successfully!");
            navigate("/medications");
        } catch (error) {
            const message =
                error?.response?.data?.message ||
                (isEditMode ? "Failed to update medication" : "Failed to add medication");
            toast.error(message);
        } finally {
            setLoading(false);
        }
    };

    if (pageLoading) {
        return (
            <ElderlyLayout>
                <div className="p-10 flex items-center justify-center">
                    <FiRefreshCw className="w-8 h-8 text-blue-600 animate-spin" />
                </div>
            </ElderlyLayout>
        );
    }

    return (
        <ElderlyLayout>
            <div className="page-hero px-4 sm:px-6 md:px-8 py-6">
                <button
                    onClick={() => navigate("/medications")}
                    className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-semibold mb-4 transition-colors"
                >
                    <FiArrowLeft className="w-5 h-5" />
                    Back to Medications
                </button>
                <h1 className="page-title">{isEditMode ? "✏️ Edit Medication" : "➕ Add Medication"}</h1>
                <p className="page-subtitle">
                    {isEditMode
                        ? "Update medicine profile, stock and visuals."
                        : "Create a clear medicine profile with dosage and visual details."}
                </p>
            </div>

            <div className="px-4 sm:px-6 py-6 pb-6 md:pb-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <form onSubmit={handleSubmit} className="panel-card p-5 sm:p-8">
                        <h2 className="text-2xl font-bold text-slate-800 mb-6">Medication Details</h2>

                        {interactionWarnings.length > 0 && (
                            <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4">
                                <p className="font-semibold text-amber-800 mb-2">⚠️ Possible Interaction Warning</p>
                                <ul className="list-disc pl-5 text-sm text-amber-700 space-y-1">
                                    {interactionWarnings.map((warning) => (
                                        <li key={warning}>{warning}</li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        <div className="mb-6">
                            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                                Medication Name <span className="text-rose-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleInputChange}
                                placeholder="e.g., Aspirin"
                                className="soft-input w-full px-4 py-3 text-base bg-white"
                            />
                        </div>

                        <div className="mb-6">
                            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Description</label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleInputChange}
                                placeholder="Why are you taking this medication?"
                                rows="3"
                                className="soft-input w-full px-4 py-3 text-base bg-white resize-none"
                            />
                        </div>

                        <div className="mb-6">
                            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                                Dosage <span className="text-rose-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="dosage"
                                value={formData.dosage}
                                onChange={handleInputChange}
                                placeholder="e.g., 1 tablet twice daily"
                                className="soft-input w-full px-4 py-3 text-base bg-white"
                            />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                                    Color <span className="text-rose-500">*</span>
                                </label>
                                <div className="flex items-center gap-2">
                                    <input
                                        type="color"
                                        name="color"
                                        value={formData.color}
                                        onChange={handleInputChange}
                                        className="w-12 h-10 border border-slate-200 rounded-lg cursor-pointer"
                                    />
                                    <input
                                        type="text"
                                        name="color"
                                        value={formData.color}
                                        onChange={handleInputChange}
                                        className="soft-input flex-1 px-3 py-2 text-sm bg-white"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                                    Shape <span className="text-rose-500">*</span>
                                </label>
                                <select
                                    name="shape"
                                    value={formData.shape}
                                    onChange={handleInputChange}
                                    className="soft-input w-full px-4 py-2 text-base bg-white"
                                >
                                    <option value="Round">Round</option>
                                    <option value="Oval">Oval</option>
                                    <option value="Square">Square</option>
                                    <option value="Triangle">Triangle</option>
                                    <option value="Capsule">Capsule</option>
                                    <option value="Rectangular">Rectangular</option>
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Tablets Left</label>
                                <input
                                    type="number"
                                    min="0"
                                    name="tabletsLeft"
                                    value={formData.tabletsLeft}
                                    onChange={handleInputChange}
                                    placeholder="e.g., 30"
                                    className="soft-input w-full px-4 py-3 text-base bg-white"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                                    Refill Alert Threshold
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    name="refillThreshold"
                                    value={formData.refillThreshold}
                                    onChange={handleInputChange}
                                    placeholder="e.g., 5"
                                    className="soft-input w-full px-4 py-3 text-base bg-white"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl px-6 py-4 text-lg transition-all duration-200 disabled:opacity-60 flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <>
                                    <FiRefreshCw className="w-5 h-5 animate-spin" />
                                    <span>{isEditMode ? "Updating..." : "Saving..."}</span>
                                </>
                            ) : (
                                <span>{isEditMode ? "💾 Update Medication" : "💾 Save Medication"}</span>
                            )}
                        </button>
                    </form>

                    <div className="panel-card p-5 sm:p-8 h-fit">
                        <h2 className="text-2xl font-bold text-slate-800 mb-4">📸 Medication Photo</h2>

                        {imagePreview ? (
                            <div className="relative">
                                <img src={imagePreview} alt="Preview" className="w-full h-48 object-cover rounded-xl mb-4" />
                                <button
                                    type="button"
                                    onClick={() => {
                                        setImageFile(null);
                                        setImagePreview(null);
                                        if (fileInputRef.current) {
                                            fileInputRef.current.value = "";
                                        }
                                    }}
                                    className="absolute top-2 right-2 bg-rose-500 text-white p-2 rounded-lg hover:bg-rose-600 transition-colors"
                                >
                                    <FiX className="w-5 h-5" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl px-4 py-2 transition-colors"
                                >
                                    Change Image
                                </button>
                            </div>
                        ) : (
                            <div
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                                onClick={() => fileInputRef.current?.click()}
                                className="border-2 border-dashed border-slate-300 rounded-2xl p-8 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-all"
                            >
                                <FiCloud className="w-12 h-12 text-slate-400 mx-auto mb-3" />
                                <p className="text-slate-500 font-medium">Click to upload or drag and drop</p>
                                <p className="text-sm text-slate-400 mt-1">PNG, JPG up to 5MB</p>
                            </div>
                        )}

                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={(event) => {
                                if (event.target.files?.[0]) {
                                    handleFileSelect(event.target.files[0]);
                                }
                            }}
                            className="hidden"
                        />

                        <p className="text-sm text-slate-500 text-center mt-4">
                            Optional: Add a photo of the medication to help identify it.
                        </p>
                    </div>
                </div>
            </div>
        </ElderlyLayout>
    );
}

export default AddMedicationPage;
