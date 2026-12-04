
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    ChevronDown,
    UserRound,
    ShieldCheck,
    LogOut,
    CircleCheck,
} from "lucide-react";

import toast from "react-hot-toast";

import useAuth from "../../hooks/useAuth.js";

const ProfileDropdown = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [isOpen, setIsOpen] = useState(false);

    const dropdownRef = useRef(null);
    const triggerRef = useRef(null);

    const isAdmin = user?.role === "admin";

    const roleLabel = isAdmin
        ? "Administrator"
        : "User account";

    // Generate profile initials
    const initials =
        user?.name
            ?.trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((name) => name.charAt(0).toUpperCase())
            .join("") || "U";

    // Close dropdown when clicking outside
    useEffect(() => {
        if (!isOpen) return;

        const handleClickOutside = (event) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target)
            ) {
                setIsOpen(false);
            }
        };

        // Close dropdown with Escape
        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                setIsOpen(false);
                triggerRef.current?.focus();
            }
        };

        document.addEventListener(
            "pointerdown",
            handleClickOutside
        );

        document.addEventListener(
            "keydown",
            handleKeyDown
        );

        return () => {
            document.removeEventListener(
                "pointerdown",
                handleClickOutside
            );

            document.removeEventListener(
                "keydown",
                handleKeyDown
            );
        };
    }, [isOpen]);

    // Handle logout
    const handleLogout = () => {
        setIsOpen(false);

        logout();

        toast.success("Signed out successfully");

        navigate("/login", { replace: true });
    };

    return (
        <div
            ref={dropdownRef}
            className="relative"
        >
            {/* Profile trigger */}
            <button
                ref={triggerRef}
                type="button"
                onClick={() =>
                    setIsOpen((previous) => !previous)
                }
                aria-label="Account options"
                aria-expanded={isOpen}
                aria-controls="profile-dropdown"
                className="flex items-center gap-2.5 rounded-xl p-1 transition-colors hover:bg-violet-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:hover:bg-white/5"
            >
                {/* Avatar */}
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet-100 bg-violet-100 text-sm font-bold text-primary dark:border-violet-400/15 dark:bg-violet-500/15 dark:text-violet-200">
                    {initials}
                </div>

                {/* Account preview */}
                <div className="hidden max-w-36 min-w-0 text-left lg:block">
                    <p className="truncate text-sm font-semibold text-slate-800 dark:text-white">
                        {user?.name || "Account"}
                    </p>

                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {roleLabel}
                    </p>
                </div>

                <ChevronDown
                    size={16}
                    className={`hidden shrink-0 text-slate-400 transition-transform sm:block ${
                        isOpen ? "rotate-180" : ""
                    }`}
                />
            </button>

            {/* Profile dropdown */}
            {isOpen && (
                <div
                    id="profile-dropdown"
                    className="tf-profile-dropdown absolute right-0 top-full z-50 mt-3 w-72 max-w-[calc(100vw-32px)] rounded-2xl border border-slate-200/80 bg-white p-2 shadow-xl shadow-slate-900/10 dark:border-white/10 dark:bg-[#211932] dark:shadow-black/30"
                >
                    {/* Account information */}
                    <div className="flex items-start gap-3 px-3 py-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-violet-500 to-violet-700 font-display text-lg font-bold text-white shadow-md shadow-violet-500/15">
                            {initials}
                        </div>

                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                                {user?.name || "Account"}
                            </p>

                            <p
                                title={user?.email}
                                className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400"
                            >
                                {user?.email}
                            </p>

                            {/* Account role */}
                            <div className="mt-2 flex items-center gap-1.5 text-xs font-medium text-primary dark:text-violet-300">
                                {isAdmin ? (
                                    <ShieldCheck size={14} />
                                ) : (
                                    <UserRound size={14} />
                                )}

                                {roleLabel}
                            </div>
                        </div>
                    </div>

                    <div className="my-1 border-t border-slate-100 dark:border-white/10" />

                    {/* Session status */}
                    <div className="flex items-center gap-2.5 px-3 py-3">
                        <CircleCheck
                            size={17}
                            className="shrink-0 text-emerald-500"
                        />

                        <span className="text-sm text-slate-600 dark:text-slate-300">
                            Signed in
                        </span>
                    </div>

                    <div className="my-1 border-t border-slate-100 dark:border-white/10" />

                    {/* Sign out */}
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-semibold text-rose-600 transition-colors hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 dark:text-rose-400 dark:hover:bg-rose-500/10"
                    >
                        <LogOut size={18} />

                        Sign out
                    </button>
                </div>
            )}
        </div>
    );
};

export default ProfileDropdown;
