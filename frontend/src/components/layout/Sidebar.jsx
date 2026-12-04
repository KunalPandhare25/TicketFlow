
import {
    Link,
    useNavigate,
    useLocation,
} from "react-router-dom";

import {
    Layers3,
    ChevronRight,
    LogOut,
    Moon,
    Sun,
} from "lucide-react";

import toast from "react-hot-toast";

import useAuth from "../../hooks/useAuth.js";
import useTheme from "../../hooks/useTheme.js";
import NotificationNavBadge from "../notifications/NotificationNavBadge.jsx";

import {
    getNavigation,
    isNavigationActive,
} from "../../config/navigation.js";

const Sidebar = () => {
    const { user, logout } = useAuth();
    const { isDark, toggleTheme } = useTheme();

    const navigate = useNavigate();
    const { pathname } = useLocation();

    const isAdmin = user?.role === "admin";
    const navigation = getNavigation(user?.role);

    const initials =
        user?.name
            ?.trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((name) => name.charAt(0).toUpperCase())
            .join("") || "U";

    // Handle logout
    const handleLogout = () => {
        logout();

        toast.success("Signed out successfully");

        navigate("/login", { replace: true });
    };

    return (
        <aside className="tf-sidebar fixed inset-y-4 left-4 z-40 hidden w-20 flex-col overflow-hidden rounded-3xl bg-[#110d24] text-white shadow-xl shadow-slate-900/10 md:flex xl:w-64">

            {/* Background glow */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-24 -top-24 h-64 w-64 rounded-full bg-violet-700/15 blur-3xl"
            />

            {/* Brand */}
            <div className="relative flex shrink-0 items-center justify-center px-4 py-6 xl:justify-start xl:gap-3 xl:px-6">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-violet-400 to-violet-700 shadow-lg shadow-violet-500/20">
                    <Layers3 size={25} />
                </div>

                <div className="hidden min-w-0 xl:block">
                    <p className="font-display text-2xl font-bold leading-none tracking-tight">
                        Ticketflow.
                    </p>

                    <p className="mt-1.5 text-[10px] font-medium tracking-[0.3em] text-violet-300">
                        STUDIO
                    </p>
                </div>
            </div>

            {/* Navigation */}
            <div className="relative min-h-0 flex-1 overflow-y-auto px-3 py-4 xl:px-4">
                <p className="mb-4 hidden px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-violet-200/50 xl:block">
                    {isAdmin ? "Management" : "Workspace"}
                </p>

                <nav
                    aria-label="Main navigation"
                    className="flex flex-col gap-2"
                >
                    {navigation.map((item) => {
                        const Icon = item.icon;

                        const isNotificationItem =
                            item.path === "/notifications" ||
                            item.path === "/admin/notifications";

                        const isActive = isNavigationActive(
                            pathname,
                            item
                        );

                        if (!item.enabled) {
                            return (
                                <div
                                    key={item.path}
                                    aria-disabled="true"
                                    aria-label={`${item.label} — Coming soon`}
                                    title={`${item.label} — Coming soon`}
                                    className="flex min-h-12 cursor-not-allowed items-center justify-center rounded-xl px-3 text-violet-200/35 xl:justify-start xl:gap-3"
                                >
                                    <div className="relative shrink-0">

                                        <Icon size={21} />

                                        {isNotificationItem && (
                                            <div className="absolute -right-2 -top-2 xl:hidden">
                                                <NotificationNavBadge compact />
                                            </div>
                                        )}

                                    </div>

                                    <span className="hidden text-sm font-medium xl:block">
                                        {item.label}
                                    </span>
                                </div>
                            );
                        }

                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                title={item.label}
                                aria-label={item.label}
                                aria-current={
                                    isActive ? "page" : undefined
                                }
                                className={`group flex min-h-12 items-center justify-center rounded-xl px-3 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300 xl:justify-start xl:gap-3 ${isActive
                                    ? "bg-linear-to-r from-[#7545ee] to-[#6d28d9] text-white shadow-lg shadow-violet-900/25"
                                    : "text-violet-100/65 hover:bg-white/5 hover:text-white"
                                    }`}
                            >
                                <div className="relative shrink-0">
                                    <Icon
                                        size={20}
                                        strokeWidth={1.8}
                                        className="shrink-0"
                                    />

                                    {isNotificationItem && (
                                        <div className="absolute -right-2 -top-2 xl:hidden">
                                            <NotificationNavBadge compact />
                                        </div>
                                    )}
                                </div>

                                <span className="hidden flex-1 text-sm font-medium xl:block">
                                    {item.label}
                                </span>

                                {isNotificationItem && (
                                    <div className="ml-auto hidden xl:flex">
                                        <NotificationNavBadge active={isActive} />
                                    </div>
                                )}

                                {isActive && (
                                    <ChevronRight
                                        size={16}
                                        className="hidden xl:block"
                                    />
                                )}
                            </Link>
                        );
                    })}
                </nav>
            </div>

            {/* Preferences */}
            <div className="relative shrink-0 px-3 pb-4 xl:px-4">
                <p className="mb-3 hidden px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-violet-200/50 xl:block">
                    Preferences
                </p>

                <button
                    type="button"
                    onClick={toggleTheme}
                    title={isDark ? "Light mode" : "Dark mode"}
                    aria-label={
                        isDark
                            ? "Switch to light mode"
                            : "Switch to dark mode"
                    }
                    className="flex min-h-12 w-full items-center justify-center rounded-xl px-3 text-violet-100/70 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300 xl:justify-start xl:gap-3"
                >
                    {isDark ? (
                        <Sun size={20} className="shrink-0" />
                    ) : (
                        <Moon size={20} className="shrink-0" />
                    )}

                    <span className="hidden flex-1 text-left text-sm font-medium xl:block">
                        {isDark ? "Light mode" : "Dark mode"}
                    </span>
                </button>

                {/* Account */}
                <div className="mt-4 border-t border-white/10 pt-4">
                    <div className="flex flex-col items-center gap-3 xl:flex-row xl:gap-2.5">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet-400/15 bg-violet-500/15 text-sm font-semibold text-violet-200">
                            {initials}
                        </div>

                        <div className="hidden min-w-0 flex-1 xl:block">
                            <p className="truncate text-sm font-semibold text-white">
                                {user?.name || "Account"}
                            </p>

                            <p className="mt-1 text-xs text-violet-200/50">
                                {isAdmin ? "Administrator" : "User account"}
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={handleLogout}
                            aria-label="Sign out"
                            title="Sign out"
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-violet-200/60 transition-colors hover:bg-rose-500/10 hover:text-rose-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300"
                        >
                            <LogOut size={18} />
                        </button>
                    </div>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
