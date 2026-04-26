import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
    FiHome,
    FiDroplet,
    FiCalendar,
    FiBook,
    FiUser,
    FiLogOut,
    FiMenu,
    FiX,
} from "react-icons/fi";
import useAuthStore from "../store/authStore";
import { buildMediaUrl } from "../utils/media";

function ElderlyLayout({ children }) {
    const navigate = useNavigate();
    const location = useLocation();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const { user, logout } = useAuthStore();

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    const getUserInitials = () => {
        if (!user?.name) return "U";
        return user.name
            .split(" ")
            .map((n) => n[0])
            .join("")
            .toUpperCase()
            .slice(0, 2);
    };

    const navLinks = [
        {
            label: "Dashboard",
            href: "/dashboard",
            icon: FiHome,
        },
        {
            label: "Medications",
            href: "/medications",
            icon: FiDroplet,
        },
        {
            label: "Schedule",
            href: "/schedule",
            icon: FiCalendar,
        },
        {
            label: "History",
            href: "/history",
            icon: FiBook,
        },
        {
            label: "Profile",
            href: "/profile",
            icon: FiUser,
        },
    ];

    const isActive = (href) => location.pathname === href;

    return (
        <div className="app-shell flex min-h-screen bg-transparent">
            {/* Desktop Sidebar */}
            <aside className="hidden md:flex flex-col fixed left-0 top-0 h-screen w-72 bg-linear-to-b from-slate-100 via-white to-slate-100 text-slate-900 shadow-xl border-r border-slate-200">
                {/* Logo Section */}
                <div className="p-7 border-b border-slate-200">
                    <h1 className="text-xl font-semibold tracking-tight text-slate-900 flex items-center gap-2">
                        💊 MedReminder
                    </h1>
                    <p className="text-slate-600 text-sm mt-1">Medication Assistant</p>
                </div>

                {/* User Section */}
                <div className="px-5 py-5 border-b border-slate-200 flex items-center gap-3">
                    {user?.profilePicture ? (
                        <img
                            src={buildMediaUrl(user.profilePicture)}
                            alt={user?.name || "User"}
                            className="w-12 h-12 rounded-2xl object-cover border border-blue-100 shadow-lg shadow-blue-900/20"
                        />
                    ) : (
                        <div className="w-12 h-12 rounded-2xl bg-blue-500 text-white flex items-center justify-center text-lg font-bold shadow-lg shadow-blue-900/30">
                            {getUserInitials()}
                        </div>
                    )}
                    <div className="flex-1 min-w-0">
                        <p className="text-slate-900 font-semibold text-sm truncate">
                            {user?.name || "User"}
                        </p>
                        <p className="text-xs text-blue-100 bg-blue-600/85 rounded-full px-2 py-0.5 inline-block mt-1">
                            Elderly User
                        </p>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 overflow-y-auto py-5 px-2">
                    {navLinks.map((link) => {
                        const Icon = link.icon;
                        const active = isActive(link.href);
                        return (
                            <button
                                key={link.href}
                                onClick={() => navigate(link.href)}
                                className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-left transition-all duration-200 mb-2 ${active
                                    ? "bg-blue-600 text-white shadow-lg shadow-blue-900/30"
                                    : "text-slate-900 hover:bg-slate-200/80 hover:text-slate-950"
                                    }`}
                            >
                                <Icon className="w-5 h-5" />
                                <span className="font-medium">{link.label}</span>
                            </button>
                        );
                    })}
                </nav>

                {/* Logout Button */}
                <div className="p-5 border-t border-slate-200">
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-200 hover:bg-rose-600 text-slate-900 hover:text-white transition-all duration-200 font-medium"
                    >
                        <FiLogOut className="w-5 h-5" />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>

            {/* Mobile Menu Button */}
            <div className="md:hidden fixed top-0 left-0 right-0 panel-elevated border-b border-slate-200 p-4 z-40 flex items-center justify-between">
                <h1 className="text-xl font-semibold tracking-tight text-slate-900">💊 MedReminder</h1>
                <button
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                >
                    {isMobileMenuOpen ? (
                        <FiX className="w-6 h-6" />
                    ) : (
                        <FiMenu className="w-6 h-6" />
                    )}
                </button>
            </div>

            {/* Mobile Sidebar Overlay */}
            {isMobileMenuOpen && (
                <div
                    className="md:hidden fixed inset-0 bg-slate-950/45 z-30"
                    onClick={() => setIsMobileMenuOpen(false)}
                />
            )}

            {/* Mobile Sidebar */}
            <aside
                className={`md:hidden fixed left-0 top-16 h-[calc(100vh-64px)] w-72 bg-linear-to-b from-slate-100 via-white to-slate-100 text-slate-900 shadow-xl border-r border-slate-200 z-40 transform transition-transform duration-300 ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
                    }`}
            >
                <nav className="p-4">
                    {navLinks.map((link) => {
                        const Icon = link.icon;
                        const active = isActive(link.href);
                        return (
                            <button
                                key={link.href}
                                onClick={() => {
                                    navigate(link.href);
                                    setIsMobileMenuOpen(false);
                                }}
                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all duration-200 mb-2 ${active
                                    ? "bg-blue-600 text-white"
                                    : "text-slate-900 hover:bg-slate-200/80 hover:text-slate-950"
                                    }`}
                            >
                                <Icon className="w-5 h-5" />
                                <span className="font-medium">{link.label}</span>
                            </button>
                        );
                    })}
                </nav>

                <div className="p-4 border-t border-slate-200">
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-200 hover:bg-rose-600 text-slate-900 hover:text-white transition-all duration-200 font-medium"
                    >
                        <FiLogOut className="w-5 h-5" />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="md:ml-72 w-full flex flex-col md:mt-0 mt-16 pb-20 md:pb-0 overflow-x-hidden">
                {children}
            </main>

            {/* Mobile Bottom Nav */}
            <nav className="md:hidden fixed bottom-0 left-0 right-0 panel-elevated border-t border-slate-200 flex justify-around px-2 py-2 z-30">
                {navLinks.map((link) => {
                    const Icon = link.icon;
                    const active = isActive(link.href);
                    return (
                        <button
                            key={link.href}
                            onClick={() => navigate(link.href)}
                            className={`flex flex-col items-center gap-1 px-3 py-2 rounded-lg text-xs font-medium transition-all ${active
                                ? "text-blue-700 bg-blue-100"
                                : "text-slate-500 hover:text-slate-700"
                                }`}
                        >
                            <Icon className="w-5 h-5" />
                            <span>{link.label}</span>
                        </button>
                    );
                })}
            </nav>
        </div>
    );
}

export default ElderlyLayout;
