
import {
    LoaderCircle,
    CircleAlert,
    TriangleAlert,
    RefreshCw,
} from "lucide-react";

import useAuth from "../../hooks/useAuth.js";
import useAdminDashboard from "../../hooks/useAdminDashboard.js";

import AdminWelcomeBanner from "../../components/admin/dashboard/AdminWelcomeBanner.jsx";
import AdminDashboardStats from "../../components/admin/dashboard/AdminDashboardStats.jsx";
import AdminTicketOverview from "../../components/admin/dashboard/AdminTicketOverview.jsx";
import AdminSLAOverview from "../../components/admin/dashboard/AdminSLAOverview.jsx";
import AttentionTickets from "../../components/admin/dashboard/AttentionTickets.jsx";
import AdminRecentTickets from "../../components/admin/dashboard/AdminRecentTickets.jsx";

import {
    getNavigation,
} from "../../config/navigation.js";

import {
    formatDateTime,
} from "../../utils/dateUtils.js";

const SECTION_NAMES = {
    dashboard: "Dashboard analytics",
    sla: "SLA analytics",
    recentTickets: "Recent tickets",
    attentionTickets: "Attention tickets",
};

const AdminDashboard = () => {
    const { user } = useAuth();

    const {
        summary,
        statusDistribution,
        priorityDistribution,
        sla,
        recentTickets,
        attentionTickets,
        loading,
        refreshing,
        error,
        refreshError,
        sectionErrors,
        lastUpdated,
        refreshDashboard,
    } = useAdminDashboard();

    const navigation = getNavigation(
        user?.role
    );

    const ticketsEnabled = navigation.some(
        (item) =>
            item.path === "/admin/tickets" &&
            item.enabled
    );

    // Enable administrator ticket details
    const detailsEnabled = ticketsEnabled;

    const hasSectionErrors =
        Object.keys(sectionErrors).length > 0;

    const hasWarnings =
        Boolean(refreshError) ||
        hasSectionErrors;

    // Initial loading state
    if (loading) {
        return (
            <div
                role="status"
                className="flex min-h-80 flex-col items-center justify-center gap-4"
            >
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-100 text-primary dark:bg-violet-500/15 dark:text-violet-300">
                    <LoaderCircle
                        size={32}
                        className="animate-spin"
                    />
                </div>

                <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                    Loading administrator dashboard...
                </p>

                <p className="text-xs text-slate-400">
                    Retrieving your support workspace data.
                </p>
            </div>
        );
    }

    // Initial error state
    if (error) {
        return (
            <section className="flex min-h-80 flex-col items-center justify-center rounded-2xl border border-rose-200 bg-white p-8 text-center dark:border-rose-500/20 dark:bg-[#211932]">

                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-500 dark:bg-rose-500/10">
                    <CircleAlert size={34} />
                </div>

                <h2 className="mt-5 font-display text-xl font-semibold text-slate-900 dark:text-white">
                    Unable to load dashboard
                </h2>

                <p className="mt-3 max-w-md text-sm leading-6 text-slate-500 dark:text-slate-400">
                    {error}
                </p>

                <button
                    type="button"
                    onClick={refreshDashboard}
                    disabled={refreshing}
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-dark disabled:opacity-50"
                >
                    <RefreshCw
                        size={17}
                        className={
                            refreshing
                                ? "animate-spin"
                                : ""
                        }
                    />

                    Try again
                </button>

            </section>
        );
    }

    return (
        <div className="min-w-0 space-y-6">


            {/* Administrator welcome */}
            <AdminWelcomeBanner
                user={user}
                refreshing={refreshing}
                onRefresh={refreshDashboard}
                ticketsEnabled={ticketsEnabled}
            />

            {/* Dashboard refresh warning */}
            {refreshError && (
                <div
                    role="alert"
                    className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-500/20 dark:bg-amber-500/10"
                >
                    <TriangleAlert
                        size={20}
                        className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-300"
                    />

                    <div>
                        <p className="text-sm font-semibold text-amber-700 dark:text-amber-300">
                            Unable to refresh dashboard
                        </p>

                        <p className="mt-1 text-xs leading-6 text-amber-600 dark:text-amber-400">
                            {refreshError}. Showing the
                            last available information.
                        </p>
                    </div>
                </div>
            )}

            {/* Partial data retrieval warnings */}
            {hasSectionErrors && (
                <section
                    role="alert"
                    className="rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-500/20 dark:bg-amber-500/10"
                >
                    <div className="flex items-start gap-3">

                        <CircleAlert
                            size={20}
                            className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-300"
                        />

                        <div className="min-w-0 flex-1">
                            <h3 className="text-sm font-semibold text-amber-700 dark:text-amber-300">
                                Some dashboard sections are unavailable or out of date
                            </h3>

                            <div className="mt-3 space-y-2">
                                {Object.entries(
                                    sectionErrors
                                ).map(
                                    ([section, message]) => (
                                        <p
                                            key={section}
                                            className="wrap-break-word text-xs leading-5 text-amber-700 dark:text-amber-300"
                                        >
                                            <strong>
                                                {SECTION_NAMES[section] ||
                                                    section}
                                                :
                                            </strong>

                                            {" "}
                                            {message}
                                        </p>
                                    )
                                )}
                            </div>
                        </div>

                    </div>
                </section>
            )}

            {/* Dashboard statistics */}
            <AdminDashboardStats
                summary={summary}
            />

            {/* Ticket distribution charts */}
            <AdminTicketOverview
                statusDistribution={
                    statusDistribution
                }
                priorityDistribution={
                    priorityDistribution
                }
                available={Boolean(summary)}
            />

            {/* SLA and attention sections */}
            <div className="grid min-w-0 grid-cols-1 gap-6 2xl:grid-cols-[1.2fr_1fr]">

                <AdminSLAOverview
                    sla={sla}
                />

                <AttentionTickets
                    tickets={attentionTickets}
                    available={
                        !sectionErrors.attentionTickets
                    }
                    error={
                        sectionErrors.attentionTickets || ""
                    }
                    detailsEnabled={detailsEnabled}
                />

            </div>

            {/* Recent support requests */}
            <AdminRecentTickets
                tickets={recentTickets}
                available={
                    !sectionErrors.recentTickets
                }
                error={
                    sectionErrors.recentTickets || ""
                }
                ticketsEnabled={ticketsEnabled}
                detailsEnabled={detailsEnabled}
            />

            {/* Dashboard synchronization */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white px-4 py-3 dark:border-white/10 dark:bg-[#211932]">

                <div className="flex items-center gap-2 text-xs font-medium">

                    <span
                        className={`h-2 w-2 shrink-0 rounded-full ${refreshError || hasSectionErrors
                            ? "bg-amber-500"
                            : refreshing
                                ? "animate-pulse bg-violet-500"
                                : lastUpdated
                                    ? "bg-emerald-500"
                                    : "bg-slate-400"
                            }`}
                    />

                    <span className="text-slate-600 dark:text-slate-300">
                        {refreshError
                            ? "Dashboard refresh failed"
                            : hasWarnings
                                ? "Dashboard data needs attention"
                                : refreshing
                                    ? "Synchronizing dashboard..."
                                    : "Auto-refresh enabled"}
                    </span>

                    <span className="text-slate-400">
                        · Every 30 seconds
                    </span>

                </div>

                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">

                    <RefreshCw
                        size={14}
                        className={
                            refreshing
                                ? "animate-spin"
                                : ""
                        }
                    />

                    <span>
                        Last retrieval:{" "}
                        {formatDateTime(lastUpdated)}
                    </span>

                </div>

            </div>

        </div>
    );
};

export default AdminDashboard;
