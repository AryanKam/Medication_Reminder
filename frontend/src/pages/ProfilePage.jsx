import { useMemo, useRef, useState } from "react";
import { FiCamera, FiRefreshCw, FiSave } from "react-icons/fi";
import { toast } from "react-toastify";
import api from "../api/axios";
import CaregiverLayout from "../components/CaregiverLayout";
import ElderlyLayout from "../components/ElderlyLayout";
import useAuthStore from "../store/authStore";
import { buildMediaUrl } from "../utils/media";

function ProfilePage() {
    const user = useAuthStore((state) => state.user);
    const updateUser = useAuthStore((state) => state.updateUser);
    const [saving, setSaving] = useState(false);
    const [newPassword, setNewPassword] = useState("");
    const [profileImage, setProfileImage] = useState(null);
    const [previewImage, setPreviewImage] = useState(user?.profilePicture ? buildMediaUrl(user.profilePicture) : "");
    const fileInputRef = useRef(null);

    const [formData, setFormData] = useState({
        name: user?.name || "",
        email: user?.email || "",
        phone: user?.phone || "",
        dateOfBirth: user?.dateOfBirth ? new Date(user.dateOfBirth).toISOString().split("T")[0] : "",
        gender: user?.gender || "",
        address: user?.address || "",
        emergencyContactName: user?.emergencyContactName || "",
        emergencyContactPhone: user?.emergencyContactPhone || "",
    });

    const Layout = user?.role === "caregiver" ? CaregiverLayout : ElderlyLayout;

    const initials = useMemo(() => {
        const name = formData.name || user?.name || "User";
        return name
            .split(" ")
            .map((part) => part[0])
            .join("")
            .toUpperCase()
            .slice(0, 2);
    }, [formData.name, user?.name]);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleImageSelect = (file) => {
        if (!file) {
            return;
        }

        if (!file.type.startsWith("image/")) {
            toast.error("Please select an image file");
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            toast.error("Image size should be under 5MB");
            return;
        }

        setProfileImage(file);
        setPreviewImage(URL.createObjectURL(file));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!formData.name.trim() || !formData.email.trim()) {
            toast.error("Name and email are required");
            return;
        }

        try {
            setSaving(true);

            const payload = new FormData();
            payload.append("name", formData.name.trim());
            payload.append("email", formData.email.trim());
            payload.append("phone", formData.phone.trim());
            payload.append("dateOfBirth", formData.dateOfBirth);
            payload.append("gender", formData.gender);
            payload.append("address", formData.address.trim());
            payload.append("emergencyContactName", formData.emergencyContactName.trim());
            payload.append("emergencyContactPhone", formData.emergencyContactPhone.trim());

            if (newPassword.trim()) {
                payload.append("newPassword", newPassword.trim());
            }

            if (profileImage) {
                payload.append("profilePicture", profileImage);
            }

            const { data } = await api.put("/api/auth/me", payload, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            });

            updateUser(data);
            setNewPassword("");
            toast.success("Profile updated successfully");
        } catch (error) {
            const message = error?.response?.data?.message || "Failed to update profile";
            toast.error(message);
        } finally {
            setSaving(false);
        }
    };

    return (
        <Layout>
            <div className="page-hero px-4 sm:px-6 md:px-8 py-6">
                <h1 className="page-title">👤 My Profile</h1>
                <p className="page-subtitle">Update your personal details, emergency contact and profile picture.</p>
            </div>

            <div className="px-4 sm:px-6 py-6 pb-6 md:pb-8">
                <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="panel-card p-6 lg:col-span-1 h-fit">
                        <h2 className="text-xl font-bold text-slate-800 mb-4">Profile Picture</h2>

                        <div className="flex flex-col items-center text-center">
                            {previewImage ? (
                                <img
                                    src={previewImage}
                                    alt={formData.name || "Profile"}
                                    className="h-32 w-32 rounded-3xl object-cover border border-slate-200 shadow-sm"
                                />
                            ) : (
                                <div className="h-32 w-32 rounded-3xl bg-blue-600 text-white text-4xl font-bold flex items-center justify-center">
                                    {initials}
                                </div>
                            )}

                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-700 transition-all hover:bg-slate-200"
                            >
                                <FiCamera className="w-4 h-4" />
                                Upload Photo
                            </button>
                            <p className="mt-2 text-xs text-slate-500">JPG/PNG up to 5MB</p>

                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                onChange={(event) => handleImageSelect(event.target.files?.[0])}
                                className="hidden"
                            />
                        </div>
                    </div>

                    <div className="panel-card p-6 lg:col-span-2">
                        <h2 className="text-xl font-bold text-slate-800 mb-5">Personal Information</h2>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Full Name</label>
                                <input
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    className="soft-input w-full px-4 py-3 bg-white"
                                    placeholder="Your full name"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Email</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    className="soft-input w-full px-4 py-3 bg-white"
                                    placeholder="you@example.com"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Phone</label>
                                <input
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    className="soft-input w-full px-4 py-3 bg-white"
                                    placeholder="Phone number"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Date of Birth</label>
                                <input
                                    type="date"
                                    name="dateOfBirth"
                                    value={formData.dateOfBirth}
                                    onChange={handleChange}
                                    className="soft-input w-full px-4 py-3 bg-white"
                                />
                            </div>

                            <div className="sm:col-span-2">
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Gender</label>
                                <select
                                    name="gender"
                                    value={formData.gender}
                                    onChange={handleChange}
                                    className="soft-input w-full px-4 py-3 bg-white"
                                >
                                    <option value="">Select</option>
                                    <option value="male">Male</option>
                                    <option value="female">Female</option>
                                    <option value="other">Other</option>
                                    <option value="prefer_not_to_say">Prefer not to say</option>
                                </select>
                            </div>
                        </div>

                        <div className="mb-5">
                            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Address</label>
                            <textarea
                                name="address"
                                rows="3"
                                value={formData.address}
                                onChange={handleChange}
                                className="soft-input w-full px-4 py-3 bg-white resize-none"
                                placeholder="Your address"
                            />
                        </div>

                        <h3 className="text-lg font-bold text-slate-800 mb-3">Emergency Contact</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Contact Name</label>
                                <input
                                    name="emergencyContactName"
                                    value={formData.emergencyContactName}
                                    onChange={handleChange}
                                    className="soft-input w-full px-4 py-3 bg-white"
                                    placeholder="Emergency contact name"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Contact Phone</label>
                                <input
                                    name="emergencyContactPhone"
                                    value={formData.emergencyContactPhone}
                                    onChange={handleChange}
                                    className="soft-input w-full px-4 py-3 bg-white"
                                    placeholder="Emergency contact phone"
                                />
                            </div>
                        </div>

                        <div className="mb-6">
                            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Change Password (Optional)</label>
                            <input
                                type="password"
                                value={newPassword}
                                onChange={(event) => setNewPassword(event.target.value)}
                                className="soft-input w-full px-4 py-3 bg-white"
                                placeholder="Enter new password"
                            />
                            <p className="mt-1 text-xs text-slate-500">Leave empty if you do not want to change password.</p>
                        </div>

                        <button
                            type="submit"
                            disabled={saving}
                            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition-all hover:bg-blue-700 disabled:opacity-60"
                        >
                            {saving ? <FiRefreshCw className="w-5 h-5 animate-spin" /> : <FiSave className="w-5 h-5" />}
                            <span>{saving ? "Saving..." : "Save Profile"}</span>
                        </button>
                    </div>
                </form>
            </div>
        </Layout>
    );
}

export default ProfilePage;
