import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FiLogOut } from "react-icons/fi";
import useAuthStore from "../store/authStore";

function DashboardPage() {
    const navigate = useNavigate();
    const user = useAuthStore((state) => state.user);
    const logout = useAuthStore((state) => state.logout);

    useEffect(() => {
        // Redirect elderly users to elderly dashboard
        if (user?.role === "elderly") {
            navigate("/dashboard");
        }

        if (user?.role === "caregiver") {
            navigate("/caregiver/dashboard");
        }
    }, [user, navigate]);

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    const roleEmoji = user?.role === "caregiver" ? "🏥" : "👥";

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
            <main className="bg-white rounded-2xl shadow-sm border border-slate-100 w-full max-w-md p-8" aria-labelledby="dashboard-title">
                <div className="mb-8">
                    <h1 id="dashboard-title" className="text-4xl font-bold text-slate-800 mb-4">
                        Welcome Back!
                    </h1>
                    <p className="text-slate-600 text-xl">
                        Hi, <span className="font-bold text-slate-900">{user?.name || "User"}</span>
                    </p>
                </div>

                <div className="bg-blue-50 border-2 border-blue-200 rounded-2xl p-6 mb-6">
                    <p className="text-lg text-slate-700 mb-2">Your Role:</p>
                    <p className="text-2xl font-bold text-blue-600 flex items-center gap-2">
                        <span>{roleEmoji}</span>
                        <span className="capitalize">{user?.role || "Member"}</span>
                    </p>
                </div>

                <p className="text-slate-600 text-lg mb-8">
                    You are now logged in and can access all system features.
                </p>

                <div className="flex gap-4">
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="flex-1 inline-flex items-center justify-center gap-2 bg-rose-500 hover:bg-rose-600 text-white font-semibold rounded-xl px-6 py-3 transition-all duration-200 shadow-sm"
                    >
                        <FiLogOut className="text-2xl" aria-hidden="true" />
                        <span>Logout</span>
                    </button>
                </div>
            </main>
        </div>
    );
}


export default DashboardPage;
