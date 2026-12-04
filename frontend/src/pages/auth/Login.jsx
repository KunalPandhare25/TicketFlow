
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
    Mail,
    LockKeyhole,
    Eye,
    EyeOff,
    ArrowRight,
    LoaderCircle,
    CircleAlert,
    ShieldCheck,
} from "lucide-react";

import toast from "react-hot-toast";

import AuthLayout from "../../layouts/AuthLayout.jsx";
import useAuth from "../../hooks/useAuth.js";
import { getErrorMessage } from "../../utils/errorHandler.js";

const Login = () => {

    const { login } = useAuth();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        email: "",
        password: "",
    });

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Handle input changes
    const handleChange = (event) => {

        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));

        setError("");
    };

    // Handle authentication
    const handleSubmit = async (event) => {

        event.preventDefault();

        if (loading) return;

        setLoading(true);
        setError("");

        try {

            const user = await login({
                email: form.email.trim(),
                password: form.password,
            });

            toast.success(`Welcome back, ${user.name}!`);

            // Automatic role-based dashboard redirection
            navigate(
                user.role === "admin"
                    ? "/admin/dashboard"
                    : "/dashboard",
                { replace: true }
            );

        } catch (error) {

            setError(getErrorMessage(error));

        } finally {

            setLoading(false);

        }
    };

    return (

        <AuthLayout mode="login">

            <div className="tf-auth-enter tf-login-form w-full">

                {/* =================================
                    INTRODUCTION
                ================================= */}

                <div className="mb-6">

                    <div className="mb-3 flex items-center gap-2">

                        <span className="h-px w-7 bg-violet-600" />

                        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-violet-600">

                            Let's get to work

                        </p>

                    </div>

                    <h1 className="font-display text-[36px] font-bold leading-tight tracking-[-0.045em] text-[#171128] sm:text-[44px]">

                        Welcome back
                        <span className="text-violet-600">.</span>

                    </h1>

                    <p className="mt-3 text-sm leading-6 text-slate-500 sm:text-base">

                        Sign in to your workspace and make
                        every support interaction count.

                    </p>

                </div>


                {/* =================================
                    ERROR MESSAGE
                ================================= */}

                {error && (

                    <div
                        role="alert"
                        className="mb-4 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm leading-5 text-rose-700"
                    >

                        <CircleAlert
                            size={18}
                            className="mt-0.5 shrink-0"
                        />

                        <p>{error}</p>

                    </div>

                )}


                {/* =================================
                    LOGIN FORM
                ================================= */}

                <form
                    onSubmit={handleSubmit}
                    className="space-y-4"
                    aria-busy={loading}
                >

                    {/* Email address */}

                    <div>

                        <label
                            htmlFor="email"
                            className="mb-1.5 block text-sm font-semibold text-slate-700"
                        >

                            Email address

                        </label>

                        <div className="group relative">

                            <Mail
                                size={18}
                                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-violet-600"
                            />

                            <input
                                id="email"
                                name="email"
                                type="email"
                                autoComplete="email"
                                value={form.email}
                                onChange={handleChange}
                                placeholder="you@example.com"
                                required
                                disabled={loading}
                                className="tf-auth-input pl-12 pr-4"
                            />

                        </div>

                    </div>


                    {/* Password */}

                    <div>

                        <label
                            htmlFor="password"
                            className="mb-1.5 block text-sm font-semibold text-slate-700"
                        >

                            Password

                        </label>

                        <div className="group relative">

                            <LockKeyhole
                                size={18}
                                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-violet-600"
                            />

                            <input
                                id="password"
                                name="password"
                                type={
                                    showPassword
                                        ? "text"
                                        : "password"
                                }
                                autoComplete="current-password"
                                value={form.password}
                                onChange={handleChange}
                                placeholder="Enter your password"
                                required
                                disabled={loading}
                                className="tf-auth-input pl-12 pr-14"
                            />

                            <button
                                type="button"
                                disabled={loading}
                                aria-label={
                                    showPassword
                                        ? "Hide password"
                                        : "Show password"
                                }
                                aria-pressed={showPassword}
                                onClick={() =>
                                    setShowPassword(
                                        (previous) => !previous
                                    )
                                }
                                className="absolute right-1.5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition-colors hover:text-violet-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                            >

                                {showPassword
                                    ? <EyeOff size={18} />
                                    : <Eye size={18} />}

                            </button>

                        </div>

                    </div>


                    {/* Sign in button */}

                    <button
                        type="submit"
                        disabled={loading}
                        className="tf-auth-button group"
                    >

                        {loading ? (

                            <>

                                <LoaderCircle
                                    size={20}
                                    className="animate-spin"
                                />

                                Signing in...

                            </>

                        ) : (

                            <>

                                Sign in

                                <ArrowRight
                                    size={19}
                                    className="transition-transform group-hover:translate-x-1"
                                />

                            </>

                        )}

                    </button>

                </form>


                {/* =================================
                    REGISTRATION LINK
                ================================= */}

                <p className="mt-5 text-center text-sm leading-6 text-slate-500">

                    Don't have an account?{" "}

                    <Link
                        to="/register"
                        className="font-semibold text-violet-700 transition-colors hover:text-violet-900"
                    >

                        Get started

                    </Link>

                </p>


                {/* =================================
                    SECURITY INFORMATION
                ================================= */}

                <div className="mt-5 flex items-center justify-center gap-2 text-center text-xs leading-5 text-slate-500">

                    <ShieldCheck
                        size={16}
                        className="shrink-0 text-violet-500"
                    />

                    Your workspace. Securely connected.

                </div>

            </div>

        </AuthLayout>

    );
};

export default Login;
