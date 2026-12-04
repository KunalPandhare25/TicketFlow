
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
    UserRound,
    Mail,
    LockKeyhole,
    Eye,
    EyeOff,
    ArrowRight,
    LoaderCircle,
    CircleAlert,
    Check,
    Circle,
    ShieldCheck,
} from "lucide-react";

import toast from "react-hot-toast";

import AuthLayout from "../../layouts/AuthLayout.jsx";
import useAuth from "../../hooks/useAuth.js";
import { getErrorMessage } from "../../utils/errorHandler.js";

const Register = () => {
    const { register, login } = useAuth();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [passwordFocused, setPasswordFocused] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Password validation
    const requirements = [
        {
            label: "8+ characters",
            valid: Array.from(form.password).length >= 8,
        },
        {
            label: "Uppercase letter",
            valid: /[A-Z]/.test(form.password),
        },
        {
            label: "Lowercase letter",
            valid: /[a-z]/.test(form.password),
        },
        {
            label: "One number",
            valid: /[0-9]/.test(form.password),
        },
        {
            label: "Special character",
            valid: /[^A-Za-z0-9\s]/.test(form.password),
        },
        {
            label: "Maximum 72 bytes",
            valid:
                form.password.length > 0 &&
                new TextEncoder().encode(form.password).length <= 72,
        },
    ];

    const passedRequirements = requirements.filter(
        (requirement) => requirement.valid
    ).length;

    const passwordValid = requirements.every(
        (requirement) => requirement.valid
    );

    const passwordsMatch =
        form.confirmPassword.length > 0 &&
        form.password === form.confirmPassword;

    const showRequirements =
        !passwordValid &&
        (passwordFocused || form.password.length > 0);

    // Handle input changes
    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));

        setError("");
    };

    // Handle registration
    const handleSubmit = async (event) => {
        event.preventDefault();

        if (loading) return;

        setError("");

        if (
            form.name.trim().length < 2 ||
            form.name.trim().length > 50
        ) {
            setError("Name must contain 2 to 50 characters.");
            return;
        }

        if (!passwordValid) {
            setError("Please meet all password requirements.");
            return;
        }

        if (!passwordsMatch) {
            setError("Passwords do not match.");
            return;
        }

        setLoading(true);

        let accountCreated = false;

        try {
            // Create user account
            await register({
                name: form.name.trim(),
                email: form.email.trim(),
                password: form.password,
            });

            accountCreated = true;

            // Automatically sign in
            const user = await login({
                email: form.email.trim(),
                password: form.password,
            });

            toast.success(`Welcome to TicketFlow, ${user.name}!`);

            navigate(
                user.role === "admin"
                    ? "/admin/dashboard"
                    : "/dashboard",
                { replace: true }
            );
        } catch (error) {
            if (accountCreated) {
                toast.error(
                    "Account created. Please sign in to continue."
                );

                navigate("/login", { replace: true });
            } else {
                setError(getErrorMessage(error));
            }
        } finally {
            setLoading(false);
        }
    };

    // Registration fields
    const fields = [
        {
            name: "name",
            label: "Full name",
            type: "text",
            placeholder: "Enter your full name",
            icon: UserRound,
            autoComplete: "name",
        },
        {
            name: "email",
            label: "Email address",
            type: "email",
            placeholder: "you@example.com",
            icon: Mail,
            autoComplete: "email",
        },
        {
            name: "password",
            label: "Password",
            type: showPassword ? "text" : "password",
            placeholder: "Create a strong password",
            icon: LockKeyhole,
            autoComplete: "new-password",
        },
        {
            name: "confirmPassword",
            label: "Confirm password",
            type: showConfirmPassword ? "text" : "password",
            placeholder: "Re-enter your password",
            icon: LockKeyhole,
            autoComplete: "new-password",
        },
    ];

    return (
        <AuthLayout mode="register">
            <div className="tf-auth-enter tf-register-form w-full">

                {/* Introduction */}
                <div className="tf-register-intro mb-6">
                    <div className="mb-3 flex items-center gap-2">
                        <span className="h-px w-7 bg-violet-600" />

                        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-violet-600">
                            Your next chapter
                        </p>
                    </div>

                    <h1 className="font-display text-[36px] font-bold leading-tight tracking-[-0.045em] text-[#171128] sm:text-[44px]">
                        Create your account
                        <span className="text-violet-600">.</span>
                    </h1>

                    <p className="mt-3 text-sm leading-6 text-slate-500 sm:text-base">
                        Create your account and experience a smarter
                        way to manage support.
                    </p>
                </div>

                {/* Error message */}
                {error && (
                    <div
                        role="alert"
                        className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm leading-5 text-rose-700"
                    >
                        <CircleAlert
                            size={18}
                            className="mt-0.5 shrink-0"
                        />

                        <p>{error}</p>
                    </div>
                )}

                {/* Registration form */}
                <form
                    onSubmit={handleSubmit}
                    className="tf-register-fields flex flex-col gap-3.5"
                    aria-busy={loading}
                >
                    {fields.map((field) => {
                        const Icon = field.icon;

                        const isPassword = field.name === "password";
                        const isConfirm = field.name === "confirmPassword";
                        const isPasswordField = isPassword || isConfirm;

                        const passwordVisible = isPassword
                            ? showPassword
                            : showConfirmPassword;

                        return (
                            <div key={field.name}>
                                <label
                                    htmlFor={field.name}
                                    className="mb-1.5 block text-sm font-semibold text-slate-700"
                                >
                                    {field.label}
                                </label>

                                <div className="group relative">
                                    <Icon
                                        size={18}
                                        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-violet-600"
                                    />

                                    <input
                                        id={field.name}
                                        name={field.name}
                                        type={field.type}
                                        autoComplete={field.autoComplete}
                                        value={form[field.name]}
                                        onChange={handleChange}
                                        onFocus={
                                            isPassword
                                                ? () => setPasswordFocused(true)
                                                : undefined
                                        }
                                        onBlur={
                                            isPassword
                                                ? () => setPasswordFocused(false)
                                                : undefined
                                        }
                                        placeholder={field.placeholder}
                                        required
                                        disabled={loading}
                                        maxLength={
                                            field.name === "name"
                                                ? 50
                                                : undefined
                                        }
                                        aria-describedby={
                                            isPassword
                                                ? "password-requirements"
                                                : isConfirm
                                                    ? "password-match"
                                                    : undefined
                                        }
                                        aria-invalid={
                                            isConfirm &&
                                            form.confirmPassword.length > 0 &&
                                            !passwordsMatch
                                        }
                                        className={`tf-auth-input pl-12 ${
                                            isPasswordField
                                                ? "pr-14"
                                                : "pr-4"
                                        } ${
                                            isConfirm && passwordsMatch
                                                ? "tf-password-match"
                                                : ""
                                        }`}
                                    />

                                    {/* Password visibility */}
                                    {isPasswordField && (
                                        <button
                                            type="button"
                                            disabled={loading}
                                            aria-label={
                                                passwordVisible
                                                    ? `Hide ${field.label}`
                                                    : `Show ${field.label}`
                                            }
                                            aria-pressed={passwordVisible}
                                            onClick={() => {
                                                if (isPassword) {
                                                    setShowPassword(
                                                        (previous) => !previous
                                                    );
                                                } else {
                                                    setShowConfirmPassword(
                                                        (previous) => !previous
                                                    );
                                                }
                                            }}
                                            className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition-colors hover:text-violet-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                                        >
                                            {passwordVisible
                                                ? <EyeOff size={18} />
                                                : <Eye size={18} />}
                                        </button>
                                    )}
                                </div>

                                {/* Dynamic password requirements */}
                                {isPassword && (
                                    <div
                                        id="password-requirements"
                                        className={
                                            passwordValid || showRequirements
                                                ? "mt-2"
                                                : ""
                                        }
                                    >
                                        {passwordValid ? (
                                            <div
                                                role="status"
                                                className="flex items-center gap-1.5 text-xs font-medium text-emerald-600"
                                            >
                                                <Check
                                                    size={14}
                                                    className="shrink-0"
                                                />

                                                All password requirements met
                                            </div>
                                        ) : showRequirements ? (
                                            <div className="tf-password-panel rounded-xl border border-slate-200 bg-slate-50">

                                                {/* Validation progress */}
                                                <div className="mb-2 flex items-center justify-between gap-2">
                                                    <p className="text-[11px] font-semibold text-slate-600">
                                                        Password requirements
                                                    </p>

                                                    <span className="text-[11px] font-semibold text-violet-600">
                                                        {passedRequirements}/6 met
                                                    </span>
                                                </div>

                                                <div
                                                    className="mb-2.5 flex gap-1"
                                                    aria-hidden="true"
                                                >
                                                    {requirements.map(
                                                        (item, index) => (
                                                            <div
                                                                key={item.label}
                                                                className={`h-1 flex-1 rounded-full transition-colors ${
                                                                    index < passedRequirements
                                                                        ? "bg-violet-500"
                                                                        : "bg-slate-200"
                                                                }`}
                                                            />
                                                        )
                                                    )}
                                                </div>

                                                {/* Requirement checklist */}
                                                <div className="grid grid-cols-1 gap-x-3 gap-y-1.5 min-[400px]:grid-cols-2">
                                                    {requirements.map((item) => (
                                                        <div
                                                            key={item.label}
                                                            className={`flex items-center gap-1.5 text-[11px] ${
                                                                item.valid
                                                                    ? "text-emerald-600"
                                                                    : "text-slate-500"
                                                            }`}
                                                        >
                                                            {item.valid ? (
                                                                <Check
                                                                    size={13}
                                                                    className="shrink-0"
                                                                />
                                                            ) : (
                                                                <Circle
                                                                    size={11}
                                                                    className="shrink-0"
                                                                />
                                                            )}

                                                            <span className="sr-only">
                                                                {item.valid
                                                                    ? "Met: "
                                                                    : "Not met: "}
                                                            </span>

                                                            {item.label}
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        ) : null}
                                    </div>
                                )}

                                {/* Password match feedback */}
                                {isConfirm && (
                                    <div
                                        id="password-match"
                                        aria-live="polite"
                                    >
                                        {form.confirmPassword && (
                                            <p
                                                className={`mt-1.5 flex items-center gap-1.5 text-xs ${
                                                    passwordsMatch
                                                        ? "text-emerald-600"
                                                        : "text-rose-600"
                                                }`}
                                            >
                                                {passwordsMatch ? (
                                                    <Check size={14} />
                                                ) : (
                                                    <CircleAlert size={14} />
                                                )}

                                                {passwordsMatch
                                                    ? "Passwords match"
                                                    : "Passwords do not match"}
                                            </p>
                                        )}
                                    </div>
                                )}
                            </div>
                        );
                    })}

                    {/* Create account button */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="tf-auth-button group"
                    >
                        {loading ? (
                            <>
                                <LoaderCircle
                                    size={19}
                                    className="animate-spin"
                                />

                                Creating your account...
                            </>
                        ) : (
                            <>
                                Create account

                                <ArrowRight
                                    size={19}
                                    className="transition-transform group-hover:translate-x-1"
                                />
                            </>
                        )}
                    </button>
                </form>

                {/* Sign in link */}
                <p className="tf-register-link mt-5 text-center text-sm text-slate-500">
                    Already have an account?{" "}

                    <Link
                        to="/login"
                        className="font-semibold text-violet-700 transition-colors hover:text-violet-900"
                    >
                        Sign in
                    </Link>
                </p>

                {/* Security information */}
                <div className="tf-register-security mt-4 flex items-center justify-center gap-2 text-center text-xs text-slate-500">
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

export default Register;
