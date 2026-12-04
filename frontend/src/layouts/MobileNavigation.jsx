
import { NavLink } from "react-router-dom";

import useAuth from "../../hooks/useAuth.js";
import { getNavigation } from "../../config/navigation.js";

const MobileNavigation = () => {
    const { user } = useAuth();

    // Get role-based navigation
    const navigation = getNavigation(user?.role);

    if (!navigation.length) return null;

    return (
        <nav
            aria-label="Mobile navigation"
            className="tf-mobile-navigation fixed inset-x-3 bottom-3 z-40 rounded-2xl border border-white/10 bg-[#110d24] p-2 text-white shadow-xl shadow-slate-900/20 md:hidden"
        >
            <div
                className="grid gap-1"
                style={{
                    gridTemplateColumns: `repeat(${navigation.length}, minmax(0, 1fr))`,
                }}
            >
                {navigation.map((item) => {
                    const Icon = item.icon;

                    // Disable upcoming pages
                    if (!item.enabled) {
                        return (
                            <button
                                key={item.path}
                                type="button"
                                disabled
                                title={`${item.label} — Coming soon`}
                                aria-label={`${item.label} — Coming soon`}
                                className="flex min-h-14 flex-col items-center justify-center gap-1.5 rounded-xl px-1 py-2 text-violet-200/35"
                            >
                                <Icon
                                    size={21}
                                    strokeWidth={1.8}
                                    className="shrink-0"
                                />

                                <span className="text-[10px] font-medium">
                                    {item.mobileLabel}
                                </span>
                            </button>
                        );
                    }

                    // Available navigation links
                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.end}
                            aria-label={item.label}
                            className={({ isActive }) =>
                                `relative flex min-h-14 flex-col items-center justify-center gap-1.5 rounded-xl px-1 py-2 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300 ${
                                    isActive
                                        ? "bg-linear-to-br from-[#7545ee] to-[#6d28d9] text-white shadow-md shadow-violet-900/30"
                                        : "text-violet-100/65 hover:bg-white/5 hover:text-white"
                                }`
                            }
                        >
                            {({ isActive }) => (
                                <>
                                    <Icon
                                        size={21}
                                        strokeWidth={isActive ? 2.2 : 1.8}
                                        className="shrink-0"
                                    />

                                    <span
                                        className={`text-[10px] ${
                                            isActive
                                                ? "font-semibold"
                                                : "font-medium"
                                        }`}
                                    >
                                        {item.mobileLabel}
                                    </span>
                                </>
                            )}
                        </NavLink>
                    );
                })}
            </div>
        </nav>
    );
};

export default MobileNavigation;
