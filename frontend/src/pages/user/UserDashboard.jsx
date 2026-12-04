
import {
    RefreshCw,
    LoaderCircle,
    CircleAlert,
    Clock3,
} from "lucide-react";

import useAuth from "../../hooks/useAuth.js";
import useUserDashboard from "../../hooks/useUserDashboard.js";

import WelcomeBanner from "../../components/dashboard/WelcomeBanner.jsx";
import DashboardStats from "../../components/dashboard/DashboardStats.jsx";
import TicketStatusChart from "../../components/dashboard/TicketStatusChart.jsx";
import SLAOverview from "../../components/dashboard/SLAOverview.jsx";
import PriorityDistribution from "../../components/dashboard/PriorityDistribution.jsx";
import RecentTickets from "../../components/dashboard/RecentTickets.jsx";

const UserDashboard = () => {
    const { user } = useAuth();

    const {
        stats,
        statusDistribution,
        priorityDistribution,
        slaOverview,
        recentTickets,
        loading,
        refreshing,
        error,
        lastUpdated,
        refreshDashboard,
    } = useUserDashboard();

    // Loading state
    if (loading) {
        return (
            <div
                role="status"
                className="flex min-h-80 flex-col items-center justify-center gap-3"
            >
                <LoaderCircle
                    size={32}
                    className="animate-spin text-primary"
                />

                <p className="text-sm text-slate-500 dark:text-slate-400">
                    Loading your dashboard...
                </p>
            </div>
        );
    }

    // Initial error state
    if (error && !lastUpdated) {
        return (
            <div
                role="alert"
                className="rounded-2xl border border-rose-200 bg-rose-50 p-6 dark:border-rose-500/20 dark:bg-rose-500/10"
            >
                <CircleAlert
                    size={28}
                    className="mb-3 text-rose-500"
                />

                <h2 className="font-semibold text-rose-700 dark:text-rose-300">
                    Unable to load dashboard
                </h2>

                <p className="mt-2 text-sm text-rose-600 dark:text-rose-400">
                    {error}
                </p>

                <button
                    type="button"
                    onClick={refreshDashboard}
                    disabled={refreshing}
                    className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {refreshing && (
                        <LoaderCircle
                            size={16}
                            className="animate-spin"
                        />
                    )}

                    {refreshing ? "Retrying..." : "Try again"}
                </button>
            </div>
        );
    }

    return (
        <div className="min-w-0 space-y-6">

            {/* Welcome banner */}
            <WelcomeBanner user={user} />

            {/* Dashboard refresh */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <Clock3 size={15} />

                    <span>
                        Last updated:{" "}
                        {lastUpdated
                            ? lastUpdated.toLocaleTimeString(
                                "en-IN",
                                {
                                    hour: "numeric",
                                    minute: "2-digit",
                                    hour12: true,
                                }
                            )
                            : "Not available"}
                    </span>
                </div>

                <button
                    type="button"
                    onClick={refreshDashboard}
                    disabled={refreshing}
                    aria-busy={refreshing}
                    className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:border-violet-300 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:bg-[#211932] dark:text-violet-200"
                >
                    <RefreshCw
                        size={16}
                        className={
                            refreshing ? "animate-spin" : ""
                        }
                    />

                    {refreshing ? "Refreshing..." : "Refresh"}
                </button>
            </div>

            {/* Refresh error */}
            {error && (
                <div
                    role="alert"
                    className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300"
                >
                    <CircleAlert
                        size={19}
                        className="mt-0.5 shrink-0"
                    />

                    <div>
                        <p className="font-semibold">
                            Unable to refresh dashboard
                        </p>

                        <p className="mt-1">
                            Showing last available data. {error}
                        </p>
                    </div>
                </div>
            )}

            {/* Ticket statistics */}
            <DashboardStats stats={stats} />

            {/* Status distribution and SLA */}
            <div className="grid grid-cols-1 items-stretch gap-5 xl:grid-cols-2">
                <TicketStatusChart
                    data={statusDistribution}
                />

                <SLAOverview
                    overview={slaOverview}
                />
            </div>

            {/* Priority distribution */}
            <PriorityDistribution
                data={priorityDistribution}
            />

            {/* Recent tickets */}
            <RecentTickets
                tickets={recentTickets}
                detailsEnabled={true}
            />

        </div>
    );
};

export default UserDashboard;
