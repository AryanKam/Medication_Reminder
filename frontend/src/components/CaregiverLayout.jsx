import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FiHome, FiLogOut, FiMenu, FiUser, FiUsers, FiX } from "react-icons/fi";
import useAuthStore from "../store/authStore";
import { buildMediaUrl } from "../utils/media";

function CaregiverLayout({ children }) {
    const location = useLocation();
    const navigate = useNavigate();
    const [mobileOpen, setMobileOpen] = useState(false);
    const { user, logout } = useAuthStore();

    const navLinks = useMemo(
        () => [
            { label: "Dashboard", href: "/caregiver/dashboard", icon: FiHome },
            { label: "My Patients", href: "/caregiver/patients", icon: FiUsers },
            { label: "Profile", href: "/profile", icon: FiUser },
        ],
        [],
    );

    const userInitials = useMemo(() => {
        const name = user?.name || "Caregiver";
        return name
            .split(" ")
            .map((part) => part[0])
            .join("")
            .toUpperCase()
            .slice(0, 2);
    }, [user?.name]);

    const isActive = (href) => {
        const cleanHref = href.split("#")[0];
        if (cleanHref === "/caregiver/dashboard") {
            return location.pathname === "/caregiver/dashboard";
        }

        if (cleanHref === "/caregiver/patients") {
            return location.pathname === "/caregiver/patients";
        }

        return location.pathname === cleanHref;
    };

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    const goTo = (href) => {
        navigate(href);
        setMobileOpen(false);
    };

    return (
        <div className="app-shell flex min-h-screen bg-transparent">
            <aside className="hidden md:flex fixed left-0 top-0 h-screen w-72 flex-col bg-linear-to-b from-slate-100 via-white to-slate-100 text-slate-900 shadow-xl border-r border-slate-200">
                <div className="border-b border-slate-200 p-7">
                    <h1 className="flex items-center gap-2 text-xl font-semibold tracking-tight text-slate-900">💊 MedReminder</h1>
                    <p className="mt-1 text-sm text-slate-600">Caregiver Portal</p>
                </div>

                <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-5">
                    {user?.profilePicture ? (
                        <img
                            src={buildMediaUrl(user.profilePicture)}
                            alt={user?.name || "Caregiver"}
                            className="h-12 w-12 rounded-2xl object-cover border border-emerald-100 shadow-lg shadow-emerald-900/20"
                        />
                    ) : (
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500 text-lg font-bold text-white shadow-lg shadow-emerald-900/30">
                            {userInitials}
                        </div>
                    )}
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-900">{user?.name || "Caregiver"}</p>
                        <span className="mt-1 inline-block rounded-full bg-emerald-500/85 px-2 py-0.5 text-xs font-semibold text-white">
                            Caregiver
                        </span>
                    </div>
                </div>

                <nav className="flex-1 overflow-y-auto py-5 px-2">
                    {navLinks.map((link) => {
                        const Icon = link.icon;
                        const active = isActive(link.href);

                        return (
                            <button
                                key={link.href}
                                onClick={() => goTo(link.href)}
                                className={`mb-2 flex w-full items-center gap-3 rounded-xl px-4 py-3.5 text-left transition-all ${active
                                    ? "bg-emerald-600 text-white shadow-lg shadow-emerald-900/30"
                                    : "text-slate-900 hover:bg-slate-200/80 hover:text-slate-950"
                                    }`}
                            >
                                <Icon className="h-5 w-5" />
                                <span className="font-medium">{link.label}</span>
                            </button>
                        );
                    })}
                </nav>

                <div className="border-t border-slate-200 p-5">
                    <button
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 rounded-xl bg-slate-200 px-4 py-3 font-medium text-slate-900 transition-all hover:bg-rose-600 hover:text-white"
                    >
                        <FiLogOut className="h-5 w-5" />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>

            <div className="fixed left-0 right-0 top-0 z-40 flex items-center justify-between panel-elevated border-b border-slate-200 p-4 md:hidden">
                <h1 className="text-xl font-semibold tracking-tight text-slate-900">💊 MedReminder</h1>
                <button
                    onClick={() => setMobileOpen((prev) => !prev)}
                    className="rounded-lg p-2 hover:bg-slate-100 transition-colors"
                >
                    {mobileOpen ? <FiX className="h-6 w-6" /> : <FiMenu className="h-6 w-6" />}
                </button>
            </div>

            {mobileOpen && (
                <div
                    className="fixed inset-0 z-30 bg-slate-950/45 md:hidden"
                    onClick={() => setMobileOpen(false)}
                />
            )}

            <aside
                className={`fixed left-0 top-16 z-40 h-[calc(100vh-64px)] w-72 bg-linear-to-b from-slate-100 via-white to-slate-100 text-slate-900 shadow-xl border-r border-slate-200 transition-transform md:hidden ${mobileOpen ? "translate-x-0" : "-translate-x-full"
                    }`}
            >
                <nav className="p-4">
                    {navLinks.map((link) => {
                        const Icon = link.icon;
                        const active = isActive(link.href);

                        return (
                            <button
                                key={link.href}
                                onClick={() => goTo(link.href)}
                                className={`mb-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left transition-all ${active
                                    ? "bg-emerald-600 text-white"
                                    : "text-slate-900 hover:bg-slate-200/80 hover:text-slate-950"
                                    }`}
                            >
                                <Icon className="h-5 w-5" />
                                <span className="font-medium">{link.label}</span>
                            </button>
                        );
                    })}
                </nav>

                <div className="border-t border-slate-200 p-4">
                    <button
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 rounded-xl bg-slate-200 px-4 py-3 font-medium text-slate-900 transition-all hover:bg-rose-600 hover:text-white"
                    >
                        <FiLogOut className="h-5 w-5" />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>

            <main className="mt-16 w-full md:ml-72 md:mt-0 pb-20 md:pb-0 overflow-x-hidden">{children}</main>

            <nav className="fixed bottom-0 left-0 right-0 z-30 flex justify-around panel-elevated border-t border-slate-200 px-2 py-2 md:hidden">
                {navLinks.map((link) => {
                    const Icon = link.icon;
                    const active = isActive(link.href);

                    return (
                        <button
                            key={link.href}
                            onClick={() => goTo(link.href)}
                            className={`flex flex-col items-center gap-1 rounded-lg px-3 py-2 text-xs font-medium transition-all ${active ? "bg-emerald-50 text-emerald-600" : "text-slate-500 hover:text-slate-700"
                                }`}
                        >
                            <Icon className="h-5 w-5" />
                            <span>{link.label}</span>
                        </button>
                    );
                })}
            </nav>
        </div>
    );
}

export default CaregiverLayout;
