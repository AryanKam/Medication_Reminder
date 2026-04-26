import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FiUserPlus } from "react-icons/fi";
import api from "../api/axios";

function RegisterPage() {
    const navigate = useNavigate();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
        role: "elderly",
    });

    const handleChange = (event) => {
        const { name, value } = event.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        const { name, email, password, confirmPassword, role } = formData;

        if (!name || !email || !password || !confirmPassword || !role) {
            toast.error("Please complete all fields.");
            return;
        }

        if (password.length < 6) {
            toast.error("Password must be at least 6 characters.");
            return;
        }

        if (password !== confirmPassword) {
            toast.error("Passwords do not match.");
            return;
        }

        try {
            setIsSubmitting(true);
            await api.post("/api/auth/register", {
                name,
                email,
                password,
                role,
            });

            toast.success("Account created! Please login.");
            navigate(`/login?role=${encodeURIComponent(role)}`);
        } catch (error) {
            console.error("Register error:", error);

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
                error?.response?.data?.message || "Unable to register. Please try again.";
            toast.error(message);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="page-wrap">
            <main className="auth-scene" aria-labelledby="register-title">
                <section className="auth-showcase">
                    <span className="auth-chip">Start Your Care Journey</span>
                    <h1>Build Your Medication Routine in Minutes</h1>
                    <p>
                        Create your account once and manage reminders, schedules, and support workflows
                        with a clear and trusted experience.
                    </p>

                    <ul className="auth-list">
                        <li>Easy setup for elderly users and caregivers</li>
                        <li>Role-based dashboards with focused insights</li>
                        <li>Secure access to medication history and plans</li>
                    </ul>

                    <div className="auth-phone" aria-hidden="true">
                        <div className="auth-phone-screen">
                            <div className="auth-phone-icon">✓</div>
                            <h3 className="m-0 text-slate-700 text-lg font-extrabold">Account Ready</h3>
                            <p className="m-0 text-slate-600 text-sm">Create profile and start medication tracking</p>
                            <span className="btn btn-secondary text-sm px-4 py-2">Get Started</span>
                        </div>
                    </div>
                </section>

                <section className="auth-form-pane">
                    <div className="auth-form-card">
                        <p className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-700 mb-4">
                            New Account
                        </p>
                        <h2 id="register-title" className="auth-title">Create Account</h2>
                        <p className="auth-subtitle">Join as an Elderly User or Caregiver</p>

                        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                            <div>
                                <label htmlFor="name" className="field-label">Full Name</label>
                                <input
                                    id="name"
                                    name="name"
                                    type="text"
                                    autoComplete="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    className="input mt-2"
                                    placeholder="John Doe"
                                    required
                                />
                            </div>

                            <div>
                                <label htmlFor="email" className="field-label">Email Address</label>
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
                                <label htmlFor="password" className="field-label">Password</label>
                                <input
                                    id="password"
                                    name="password"
                                    type="password"
                                    autoComplete="new-password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    className="input mt-2"
                                    placeholder="••••••••"
                                    required
                                />
                            </div>

                            <div>
                                <label htmlFor="confirmPassword" className="field-label">
                                    Confirm Password
                                </label>
                                <input
                                    id="confirmPassword"
                                    name="confirmPassword"
                                    type="password"
                                    autoComplete="new-password"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    className="input mt-2"
                                    placeholder="••••••••"
                                    required
                                />
                            </div>

                            <div>
                                <label htmlFor="role" className="field-label">I am a...</label>
                                <select
                                    id="role"
                                    name="role"
                                    value={formData.role}
                                    onChange={handleChange}
                                    className="input mt-2 cursor-pointer"
                                >
                                    <option value="elderly">Elderly User</option>
                                    <option value="caregiver">Caregiver</option>
                                </select>
                            </div>

                            <button
                                type="submit"
                                className="btn btn-primary w-full mt-6 text-lg"
                                disabled={isSubmitting}
                            >
                                <FiUserPlus className="text-2xl" aria-hidden="true" />
                                <span>{isSubmitting ? "Creating..." : "Create Account"}</span>
                            </button>
                        </form>

                        <p className="helper-text mt-6">
                            Already registered?{" "}
                            <Link to="/login" className="font-extrabold">
                                Login here
                            </Link>
                        </p>
                    </div>
                </section>
            </main>
        </div>
    );
}

export default RegisterPage;
