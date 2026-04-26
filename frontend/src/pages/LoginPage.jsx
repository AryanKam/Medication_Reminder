import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import { FiLogIn } from "react-icons/fi";
import api from "../api/axios";
import useAuthStore from "../store/authStore";

function LoginPage() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const selectedRole = searchParams.get("role") || "elderly";
    const login = useAuthStore((state) => state.login);

    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!formData.email || !formData.password) {
            toast.error("Please enter email and password.");
            return;
        }

        try {
            setIsSubmitting(true);
            const response = await api.post("/api/auth/login", formData);
            const { user, token } = response.data;

            login(user, token);
            toast.success("Login successful!");
            navigate("/dashboard");
        } catch (error) {
            console.error("Login error:", error);

            // Detailed error logging for debugging
            if (error.response) {
                console.error("Response data:", error.response.data);
                console.error("Response status:", error.response.status);
            } else if (error.request) {
                console.error("No response received:", error.request);
                toast.error("❌ Cannot connect to server. Is the backend running on port 5000?");
                return;
            }

            const message =
                error?.response?.data?.message || "Unable to login. Please try again.";
            toast.error(message);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="page-wrap">
            <main className="auth-scene" aria-labelledby="login-title">
                <section className="auth-showcase">
                    <span className="auth-chip">MedReminder Premium Care</span>
                    <h1>Stay On Track with Every Dose</h1>
                    <p>
                        Your medication timeline, smart reminders, and caregiver support in one calm
                        and reliable space.
                    </p>

                    <ul className="auth-list">
                        <li>Daily schedule with clear status tracking</li>
                        <li>Instant reminder alerts for pending doses</li>
                        <li>Caregiver visibility and adherence insights</li>
                    </ul>

                    <div className="auth-phone" aria-hidden="true">
                        <div className="auth-phone-screen">
                            <div className="auth-phone-icon">💊</div>
                            <h3 className="m-0 text-slate-700 text-lg font-extrabold">Dose Reminder</h3>
                            <p className="m-0 text-slate-600 text-sm">Next: Vitamin D3 at 08:00 AM</p>
                            <span className="btn btn-primary text-sm px-4 py-2">Turn On Alerts</span>
                        </div>
                    </div>
                </section>

                <section className="auth-form-pane">
                    <div className="auth-form-card">
                        <p className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-700 mb-4">
                            Secure Sign In
                        </p>
                        <h2 id="login-title" className="auth-title">Welcome Back</h2>
                        <p className="auth-subtitle">
                            Signing in as <span className="font-bold capitalize">{selectedRole}</span>
                        </p>

                        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                            <div>
                                <label htmlFor="email" className="field-label">
                                    Email Address
                                </label>
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    autoComplete="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    className="input mt-2"
                                    placeholder="you@example.com"
                                    required
                                />
                            </div>

                            <div>
                                <label htmlFor="password" className="field-label">
                                    Password
                                </label>
                                <input
                                    id="password"
                                    name="password"
                                    type="password"
                                    autoComplete="current-password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    className="input mt-2"
                                    placeholder="••••••••"
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                className="btn btn-primary w-full mt-6 text-lg"
                                disabled={isSubmitting}
                            >
                                <FiLogIn className="text-2xl" aria-hidden="true" />
                                <span>{isSubmitting ? "Logging in..." : "Login"}</span>
                            </button>
                        </form>

                        <p className="helper-text mt-6">
                            Don't have an account?{" "}
                            <Link to="/register" className="font-extrabold">
                                Register now
                            </Link>
                        </p>
                    </div>
                </section>
            </main>
        </div>
    );
}

export default LoginPage;
