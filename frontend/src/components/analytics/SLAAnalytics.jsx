
import {
    Timer,
    TriangleAlert,
    CircleCheck,
    ShieldAlert,
} from "lucide-react";

import AnalyticsCard from "./AnalyticsCard.jsx";

import {
    formatAnalyticsNumber,
    formatPercentage,
    calculatePercentage,
} from "../../utils/analyticsUtils.js";

const SLAProgress = ({
    title,
    value,
    total,
    color,
    background,
}) => {
    const percentage = Math.min(
        100,
        Math.max(
            0,
            calculatePercentage(value, total)
        )
    );

    return (
        <div>
            <div className="mb-2 flex items-center justify-between gap-3">
                <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                    {title}
                </p>

                <p className="text-xs font-semibold text-slate-900 dark:text-white">
                    {formatAnalyticsNumber(value)}
                    {" / "}
                    {formatAnalyticsNumber(total)}
                </p>
            </div>

            <div
                role="progressbar"
                aria-label={title}
                aria-valuenow={percentage}
                aria-valuemin={0}
                aria-valuemax={100}
                className={`h-2.5 overflow-hidden rounded-full ${background}`}
            >
                <div
                    className={`h-full rounded-full transition-all ${color}`}
                    style={{
                        width: `${percentage}%`,
                    }}
                />
            </div>

            <p className="mt-1.5 text-right text-[11px] text-slate-400">
                {percentage.toFixed(1)}%
            </p>
        </div>
    );
};

const SLAAnalytics = ({
    analytics,
    loading = false,
    error = "",
    onRetry,
}) => {
    const active = analytics?.active;
    const completed = analytics?.completed;

    const metrics = [
        {
            label: "Within SLA",
            value: active?.withinSLA,
            icon: Timer,
            color: "text-emerald-600 dark:text-emerald-300",
        },
        {
            label: "Overdue",
            value: active?.overdue,
            icon: TriangleAlert,
            color: "text-rose-600 dark:text-rose-300",
        },
        {
            label: "Met SLA",
            value: completed?.metSLA,
            icon: CircleCheck,
            color: "text-blue-600 dark:text-blue-300",
        },
        {
            label: "Escalated",
            value: analytics?.escalatedTickets,
            icon: ShieldAlert,
            color: "text-orange-600 dark:text-orange-300",
        },
    ];

    return (
        <AnalyticsCard
            title="SLA performance"
            description="Monitor deadlines, breaches and resolution compliance."
            loading={loading}
            error={error}
            empty={!analytics}
            onRetry={onRetry}
        >
            {analytics ? (
                <div className="space-y-6">

                    {/* SLA compliance */}
                    <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-5 dark:border-emerald-500/15 dark:bg-emerald-500/10">
                        <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                            Overall SLA compliance
                        </p>

                        <p className="mt-2 font-display text-4xl font-bold text-emerald-700 dark:text-emerald-300">
                            {formatPercentage(
                                completed?.total > 0
                                    ? analytics.complianceRate
                                    : null
                            )}
                        </p>

                        <p className="mt-2 text-xs text-emerald-600 dark:text-emerald-400">
                            Completed tickets meeting SLA requirements
                        </p>
                    </div>

                    {/* SLA metrics */}
                    <div className="grid grid-cols-2 gap-3">
                        {metrics.map((metric) => {
                            const Icon = metric.icon;

                            return (
                                <div
                                    key={metric.label}
                                    className="rounded-xl border border-slate-100 p-4 dark:border-white/10"
                                >
                                    <Icon
                                        size={19}
                                        className={metric.color}
                                    />

                                    <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                                        {metric.label}
                                    </p>

                                    <p className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-white">
                                        {formatAnalyticsNumber(metric.value)}
                                    </p>
                                </div>
                            );
                        })}
                    </div>

                    {/* SLA progress bars */}
                    <div className="space-y-5">
                        <SLAProgress
                            title="Active tickets within SLA"
                            value={active?.withinSLA}
                            total={active?.total}
                            color="bg-emerald-500"
                            background="bg-emerald-100 dark:bg-emerald-500/10"
                        />

                        <SLAProgress
                            title="Active overdue tickets"
                            value={active?.overdue}
                            total={active?.total}
                            color="bg-rose-500"
                            background="bg-rose-100 dark:bg-rose-500/10"
                        />

                        <SLAProgress
                            title="Completed tickets meeting SLA"
                            value={completed?.metSLA}
                            total={completed?.total}
                            color="bg-blue-500"
                            background="bg-blue-100 dark:bg-blue-500/10"
                        />

                        <SLAProgress
                            title="Completed tickets breaching SLA"
                            value={completed?.breachedSLA}
                            total={completed?.total}
                            color="bg-orange-500"
                            background="bg-orange-100 dark:bg-orange-500/10"
                        />
                    </div>

                    <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-500 dark:bg-white/5 dark:text-slate-400">
                        Tickets without SLA deadline:{" "}
                        {formatAnalyticsNumber(
                            analytics.ticketsWithoutDeadline
                        )}
                    </p>

                </div>
            ) : null}
        </AnalyticsCard>
    );
};

export default SLAAnalytics;
