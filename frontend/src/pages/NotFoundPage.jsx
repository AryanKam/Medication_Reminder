import { Link } from "react-router-dom";

function NotFoundPage() {
    return (
        <div className="min-h-screen flex items-center justify-center p-6" style={{ background: "transparent" }}>
            <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white/90 p-10 text-center shadow-xl backdrop-blur-sm">
                <p className="text-6xl mb-3">🔎</p>
                <h1 className="text-3xl md:text-4xl font-extrabold text-slate-700 mb-2">Page not found</h1>
                <p className="text-slate-600 mb-6">The page you requested does not exist or was moved.</p>
                <Link
                    to="/"
                    className="inline-flex items-center justify-center rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white transition-all hover:bg-emerald-700 hover:-translate-y-0.5"
                >
                    Back to Home
                </Link>
            </div>
        </div>
    );
}

export default NotFoundPage;
