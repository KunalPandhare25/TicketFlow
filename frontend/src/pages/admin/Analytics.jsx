
import {
    ChartNoAxesCombined,
    RefreshCw,
    Radio,
    CircleAlert,
} from "lucide-react";

import useAnalytics from "../../hooks/useAnalytics.js";

import AnalyticsKPIGrid from "../../components/analytics/AnalyticsKPIGrid.jsx";
import DistributionChart from "../../components/analytics/DistributionChart.jsx";
import TicketTrendsChart from "../../components/analytics/TicketTrendsChart.jsx";
import SLAAnalytics from "../../components/analytics/SLAAnalytics.jsx";
import AgentPerformance from "../../components/analytics/AgentPerformance.jsx";
import FeedbackAnalytics from "../../components/analytics/FeedbackAnalytics.jsx";

import {
    STATUS_CHART_COLORS,
    PRIORITY_CHART_COLORS,
    CATEGORY_CHART_COLORS,
} from "../../config/analyticsConfig.js";

import {
    formatDateTime,
} from "../../utils/dateUtils.js";

const Analytics = () => {
    const {
        dashboard,
        sla,
        trends,
        agents,
        feedback,
        sectionErrors,
        loading,
        refreshing,
        lastUpdated,
        days,
        changeDateRange,
        refreshAnalytics,
    } = useAnalytics();

    const busy = loading || refreshing;

    const hasErrors =
        Object.keys(sectionErrors).length > 0;

    const syncLabel = busy
        ? "Synchronizing..."
        : hasErrors
            ? "Some data unavailable"
            : "Auto-sync enabled";

    return (
        <div className="space-y-6">

            {/* Analytics introduction */}
            <section className="relative overflow-hidden rounded-2xl border border-violet-100 bg-linear-to-r from-violet-50 to-white p-5 sm:p-6 dark:border-violet-500/15 dark:from-[#25183E] dark:to-[#211932]">

                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-violet-400/10 blur-2xl"
                />

                <div className="relative flex flex-wrap items-center justify-between gap-5">

                    <div className="flex items-start gap-4">

                        <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-primary text-white shadow-lg shadow-violet-500/20">
                            <ChartNoAxesCombined
                                size={26}
                                strokeWidth={1.8}
                            />
                        </div>

                        <div>
                            <h2 className="font-display text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
                                Analytics overview
                            </h2>

                            <p className="mt-2 max-w-xl text-xs leading-relaxed text-slate-500 sm:text-sm dark:text-slate-400">
                                Monitor support performance,
                                ticket activity, SLA compliance
                                and customer satisfaction.
                            </p>
                        </div>

                    </div>

                    {/* Refresh analytics */}
                    <button
                        type="button"
                        onClick={refreshAnalytics}
                        disabled={busy}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-violet-200 bg-white px-4 py-2.5 text-xs font-semibold text-primary transition-colors hover:bg-violet-50 focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-wait disabled:opacity-50 dark:border-violet-500/20 dark:bg-violet-500/10 dark:text-violet-300 dark:hover:bg-violet-500/20"
                    >
                        <RefreshCw
                            size={16}
                            className={
                                busy ? "animate-spin" : ""
                            }
                        />

                        {busy ? "Refreshing..." : "Refresh"}
                    </button>

                </div>

                {/* Synchronization information */}
                <div className="relative mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-violet-100 pt-4 dark:border-white/10">

                    <span
                        title="Analytics refresh automatically every 60 seconds while the browser tab is active."
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[10px] font-semibold ${
                            hasErrors
                                ? "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300"
                                : "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
                        }`}
                    >
                        <Radio
                            size={13}
                            className={
                                busy ? "animate-pulse" : ""
                            }
                        />

                        {syncLabel}
                    </span>

                    {lastUpdated && (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            Last updated:{" "}
                            {formatDateTime(lastUpdated)}
                        </p>
                    )}

                </div>

            </section>

            {/* Analytics error summary */}
            {hasErrors && (
                <div
                    role="alert"
                    className="flex flex-wrap items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-500/20 dark:bg-amber-500/10"
                >
                    <CircleAlert
                        size={20}
                        className="shrink-0 text-amber-600 dark:text-amber-300"
                    />

                    <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">
                            Some analytics could not be refreshed
                        </p>

                        <p className="mt-1 text-xs leading-relaxed text-amber-700 dark:text-amber-400">
                            Previously loaded information may
                            be outdated. Available analytics
                            are still displayed below.
                        </p>

                        <ul className="mt-2 space-y-1">
                            {Object.entries(sectionErrors).map(
                                ([section, message]) => (
                                    <li
                                        key={section}
                                        className="text-xs text-amber-700 dark:text-amber-400"
                                    >
                                        <span className="font-semibold capitalize">
                                            {section}:
                                        </span>
                                        {" "}
                                        {message}
                                    </li>
                                )
                            )}
                        </ul>
                    </div>

                    <button
                        type="button"
                        onClick={refreshAnalytics}
                        disabled={busy}
                        className="rounded-lg border border-amber-200 px-3 py-2 text-xs font-semibold text-amber-700 transition-colors hover:bg-amber-100 disabled:opacity-50 dark:border-amber-500/20 dark:text-amber-300 dark:hover:bg-amber-500/10"
                    >
                        Retry
                    </button>

                </div>
            )}

            {/* Key performance indicators */}
            <section className="space-y-4">

                <div>
                    <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                        Key performance indicators
                    </h2>

                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        Overall support system performance.
                    </p>
                </div>

                <AnalyticsKPIGrid
                    dashboard={dashboard}
                    sla={sla}
                    feedback={feedback}
                    loading={loading}
                />

            </section>

            {/* Ticket activity trends */}
            <TicketTrendsChart
                analytics={trends}
                days={days}
                onDateRangeChange={changeDateRange}
                loading={loading || (refreshing && !trends)}
                refreshing={refreshing}
                error={sectionErrors.trends}
                onRetry={refreshAnalytics}
            />

            {/* Ticket distribution charts */}
            <section className="space-y-4">

                <div>
                    <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                        Ticket distribution
                    </h2>

                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        Understand tickets by status,
                        priority and category.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-5 xl:grid-cols-2 2xl:grid-cols-3">

                    <DistributionChart
                        title="Ticket status"
                        description="Distribution across ticket lifecycle stages."
                        distribution={dashboard?.statusDistribution}
                        colors={STATUS_CHART_COLORS}
                        variant="donut"
                        loading={loading}
                        error={sectionErrors.dashboard}
                        onRetry={refreshAnalytics}
                    />

                    <DistributionChart
                        title="Ticket priority"
                        description="Ticket distribution by urgency level."
                        distribution={dashboard?.priorityDistribution}
                        colors={PRIORITY_CHART_COLORS}
                        variant="bar"
                        loading={loading}
                        error={sectionErrors.dashboard}
                        onRetry={refreshAnalytics}
                    />

                    <DistributionChart
                        title="Ticket categories"
                        description="Identify common customer support issues."
                        distribution={dashboard?.categoryDistribution}
                        colors={CATEGORY_CHART_COLORS}
                        variant="bar"
                        loading={loading}
                        error={sectionErrors.dashboard}
                        onRetry={refreshAnalytics}
                    />

                </div>

            </section>

            {/* SLA and feedback analytics */}
            <section className="space-y-4">

                <div>
                    <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                        Service quality
                    </h2>

                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        Monitor SLA commitments and customer
                        satisfaction.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

                    <SLAAnalytics
                        analytics={sla}
                        loading={loading}
                        error={sectionErrors.sla}
                        onRetry={refreshAnalytics}
                    />

                    <FeedbackAnalytics
                        analytics={feedback}
                        loading={loading}
                        error={sectionErrors.feedback}
                        onRetry={refreshAnalytics}
                    />

                </div>

            </section>

            {/* Agent performance */}
            <AgentPerformance
                agents={agents}
                loading={loading}
                error={sectionErrors.agents}
                onRetry={refreshAnalytics}
            />

            {/* Analytics information */}
            <p className="pb-2 text-center text-[11px] leading-relaxed text-slate-400 dark:text-slate-500">
                Analytics are calculated from TicketFlow
                support records. The date range applies
                only to ticket activity trends.
            </p>

        </div>
    );
};

export default Analytics;
