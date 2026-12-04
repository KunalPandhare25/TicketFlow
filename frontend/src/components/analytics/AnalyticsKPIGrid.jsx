
import {
    Ticket,
    Activity,
    CircleCheck,
    Timer,
    Clock3,
    Star,
    TriangleAlert,
    RotateCcw,
} from "lucide-react";

import {
    formatAnalyticsNumber,
    formatPercentage,
    formatResolutionTime,
} from "../../utils/analyticsUtils.js";

const AnalyticsKPIGrid = ({
    dashboard,
    sla,
    feedback,
    loading = false,
}) => {
    const summary = dashboard?.summary;

    const metrics = [
        {
            label: "Total tickets",
            value: formatAnalyticsNumber(
                summary?.totalTickets
            ),
            description: "All support requests",
            icon: Ticket,
            color: "text-violet-600 dark:text-violet-300",
            background: "bg-violet-100 dark:bg-violet-500/15",
        },
        {
            label: "Active tickets",
            value: formatAnalyticsNumber(
                summary?.activeTickets
            ),
            description: "Open and in-progress tickets",
            icon: Activity,
            color: "text-blue-600 dark:text-blue-300",
            background: "bg-blue-100 dark:bg-blue-500/15",
        },
        {
            label: "Completion rate",
            value: formatPercentage(
                summary?.completionRate
            ),
            description: "Resolved and closed tickets",
            icon: CircleCheck,
            color: "text-emerald-600 dark:text-emerald-300",
            background: "bg-emerald-100 dark:bg-emerald-500/15",
        },
        {
            label: "SLA compliance",
            value: formatPercentage(
                sla?.complianceRate
            ),
            description: "Completed within SLA",
            icon: Timer,
            color: "text-blue-600 dark:text-blue-300",
            background: "bg-blue-100 dark:bg-blue-500/15",
        },
        {
            label: "Average resolution",
            value: formatResolutionTime(
                summary?.measuredResolutionTickets > 0
                    ? summary.averageResolutionHours
                    : null
            ),
            description: "Average ticket resolution time",
            icon: Clock3,
            color: "text-orange-600 dark:text-orange-300",
            background: "bg-orange-100 dark:bg-orange-500/15",
        },
        {
            label: "Customer satisfaction",
            value: formatPercentage(
                feedback?.totalFeedback > 0
                    ? feedback.csatScore
                    : null
            ),
            description: "Customer satisfaction score",
            icon: Star,
            color: "text-amber-600 dark:text-amber-300",
            background: "bg-amber-100 dark:bg-amber-500/15",
        },
        {
            label: "Overdue tickets",
            value: formatAnalyticsNumber(
                summary?.overdueTickets
            ),
            description: "Active tickets past SLA deadline",
            icon: TriangleAlert,
            color: "text-rose-600 dark:text-rose-300",
            background: "bg-rose-100 dark:bg-rose-500/15",
        },
        {
            label: "Reopen rate",
            value: formatPercentage(
                summary?.reopenRate
            ),
            description: "Previously reopened tickets",
            icon: RotateCcw,
            color: "text-violet-600 dark:text-violet-300",
            background: "bg-violet-100 dark:bg-violet-500/15",
        },
    ];

    return (
        <div
            aria-busy={loading}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4"
        >
            {metrics.map((metric) => {
                const Icon = metric.icon;

                return (
                    <article
                        key={metric.label}
                        className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#211932]"
                    >
                        <div
                            className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl ${metric.background}`}
                        >
                            <Icon
                                size={22}
                                strokeWidth={1.8}
                                className={metric.color}
                            />
                        </div>

                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                            {metric.label}
                        </p>

                        {loading ? (
                            <div className="mt-3 h-9 w-24 animate-pulse rounded-lg bg-slate-100 dark:bg-white/10" />
                        ) : (
                            <p className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                                {metric.value}
                            </p>
                        )}

                        <p className="mt-2 text-xs leading-relaxed text-slate-400 dark:text-slate-500">
                            {metric.description}
                        </p>
                    </article>
                );
            })}
        </div>
    );
};

export default AnalyticsKPIGrid;
