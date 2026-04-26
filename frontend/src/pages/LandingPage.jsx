import { useNavigate } from "react-router-dom";

function LandingPage() {
    const navigate = useNavigate();

    return (
        <div className="page-wrap">
            <main className="card card-wide" aria-labelledby="landing-title">
                <div className="text-center mb-10">
                    <p className="inline-flex rounded-full bg-blue-100 px-4 py-1.5 text-sm font-semibold text-blue-700 mb-5">
                        Medication Management Platform
                    </p>
                    <h1 id="landing-title" className="text-4xl md:text-5xl mb-4 font-extrabold">
                        Care with Clarity,
                        <span className="block text-blue-700">Every Dose on Time</span>
                    </h1>
                    <p className="subtitle text-lg md:text-xl max-w-2xl mx-auto">
                        A professional reminder workspace for elderly users and caregivers to track medicines,
                        schedules, and daily adherence with confidence.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <button
                        type="button"
                        className="group rounded-2xl border border-blue-200 bg-linear-to-br from-blue-50 to-white p-6 text-left transition-all hover:-translate-y-1 hover:shadow-lg"
                        onClick={() => navigate("/login?role=elderly")}
                    >
                        <p className="text-3xl mb-3">👥</p>
                        <h2 className="text-2xl font-extrabold text-slate-700 mb-2">Elderly User</h2>
                        <p className="text-slate-600 mb-5">Manage your medication routine with simple, daily reminders.</p>
                        <span className="btn btn-primary text-base px-5 py-2.5">Continue</span>
                    </button>

                    <button
                        type="button"
                        className="group rounded-2xl border border-emerald-200 bg-linear-to-br from-emerald-50 to-white p-6 text-left transition-all hover:-translate-y-1 hover:shadow-lg"
                        onClick={() => navigate("/login?role=caregiver")}
                    >
                        <p className="text-3xl mb-3">🏥</p>
                        <h2 className="text-2xl font-extrabold text-slate-700 mb-2">Caregiver</h2>
                        <p className="text-slate-600 mb-5">Monitor linked patients and medication adherence from one dashboard.</p>
                        <span className="btn btn-secondary text-base px-5 py-2.5">Continue</span>
                    </button>
                </div>
            </main>
        </div>
    );
}

export default LandingPage;
