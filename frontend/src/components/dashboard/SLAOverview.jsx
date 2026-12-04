
import {
    Timer,
    CircleCheck,
    Clock3,
    CircleAlert,
    CalendarX,
    ShieldAlert,
} from "lucide-react";

const SLAOverview = ({ overview }) => {
    const {
        totalActive = 0,
        withinSLA = 0,
        dueSoon = 0,
        overdue = 0,
        withoutDeadline = 0,
        escalated = 0,
    } = overview || {};

    // SLA status configuration
    const statuses = [
        {
            label: "Within SLA",
            description: "More than 1 hour remaining",
            value: withinSLA,
            color: "#10B981",
            icon: CircleCheck,
            iconStyle:
                "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300",
        },
        {
            label: "Due soon",
            description: "Deadline within 1 hour",
            value: dueSoon,
            color: "#F59E0B",
            icon: Clock3,
            iconStyle:
                "bg-amber-100 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300",
        },
        {
            label: "Overdue",
            description: "SLA deadline reached or exceeded",
            value: overdue,
            color: "#EF4444",
            icon: CircleAlert,
            iconStyle:
                "bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300",
        },
        {
            label: "Without deadline",
            description: "No valid SLA deadline",
            value: withoutDeadline,
            color: "#94A3B8",
            icon: CalendarX,
            iconStyle:
                "bg-slate-100 text-slate-600 dark:bg-slate-500/15 dark:text-slate-300",
        },
    ];

    // Calculate status percentage
    const getPercentage = (value) => {
        return totalActive > 0
            ? (value / totalActive) * 100
            : 0;
    };

    return (
        <section
            aria-labelledby="sla-overview-heading"
            className="flex min-w-0 flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6 dark:border-white/10 dark:bg-[#211932]"
        >
            {/* Section heading */}
            <div className="flex items-start justify-between gap-3">
                <div>
                    <h2
                        id="sla-overview-heading"
                        className="font-display text-lg font-semibold text-slate-900 dark:text-white"
                    >
                        SLA overview
                    </h2>

                    <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                        Monitor your active ticket deadlines
                    </p>
                </div>

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-primary dark:bg-violet-500/15 dark:text-violet-300">
                    <Timer size={20} />
                </div>
            </div>

            {/* SLA summary */}
            <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-slate-50 p-4 dark:bg-white/5">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        Active tickets
                    </p>

                    <p className="mt-2 font-display text-3xl font-bold text-slate-900 tabular-nums dark:text-white">
                        {totalActive}
                    </p>
                </div>

                <div className="rounded-xl bg-rose-50 p-4 dark:bg-rose-500/10">
                    <p className="text-xs font-medium text-rose-600 dark:text-rose-300">
                        Overdue tickets
                    </p>

                    <p className="mt-2 font-display text-3xl font-bold text-rose-600 tabular-nums dark:text-rose-400">
                        {overdue}
                    </p>
                </div>
            </div>

            {/* SLA distribution bar */}
            <div
                aria-hidden="true"
                className="mt-5 flex h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-white/5"
            >
                {statuses.map((status) => (
                    <div
                        key={status.label}
                        className="h-full transition-all duration-500 motion-reduce:transition-none"
                        style={{
                            width: `${getPercentage(status.value)}%`,
                            backgroundColor: status.color,
                        }}
                    />
                ))}
            </div>

            {/* SLA classifications */}
            <div className="mt-6 space-y-4">
                {statuses.map((status) => {
                    const Icon = status.icon;

                    return (
                        <div
                            key={status.label}
                            className="flex items-center gap-3"
                        >
                            <div
                                aria-hidden="true"
                                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${status.iconStyle}`}
                            >
                                <Icon
                                    size={19}
                                    strokeWidth={1.8}
                                />
                            </div>

                            <div className="min-w-0 flex-1">
                                <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                                    {status.label}
                                </p>

                                <p className="mt-0.5 text-xs leading-5 text-slate-500 dark:text-slate-400">
                                    {status.description}
                                </p>
                            </div>

                            <div className="shrink-0 text-right">
                                <p className="text-sm font-semibold text-slate-900 tabular-nums dark:text-white">
                                    {status.value}
                                </p>

                                <p className="mt-0.5 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                                    {Math.round(
                                        getPercentage(status.value)
                                    )}%
                                </p>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Escalation summary */}
            <div className="mt-6 border-t border-slate-100 pt-5 dark:border-white/10">
                <div className="flex items-center gap-3 rounded-xl border border-amber-200/70 bg-amber-50/70 p-3 dark:border-amber-500/15 dark:bg-amber-500/10">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300">
                        <ShieldAlert size={20} />
                    </div>

                    <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">
                            Escalated tickets
                        </p>

                        <p className="mt-1 text-xs leading-5 text-amber-700/80 dark:text-amber-200/65">
                            Active tickets flagged for escalation
                        </p>
                    </div>

                    <p className="font-display text-xl font-bold text-amber-700 tabular-nums dark:text-amber-300">
                        {escalated}
                    </p>
                </div>
            </div>

            {/* Empty state */}
            {totalActive === 0 && (
                <p className="mt-4 text-center text-xs leading-5 text-slate-500 dark:text-slate-400">
                    No active tickets to monitor right now.
                </p>
            )}
        </section>
    );
};

export default SLAOverview;
