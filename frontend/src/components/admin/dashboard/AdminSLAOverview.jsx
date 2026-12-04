
import {
    Timer,
    CircleCheck,
    CircleAlert,
    TriangleAlert,
    Clock3,
} from "lucide-react";

// Reusable SLA metric
const SLAMetric = ({
    label,
    value,
    icon: Icon,
    color,
}) => (
    <div className="min-w-0 rounded-xl border border-slate-100 bg-slate-50 p-4 dark:border-white/5 dark:bg-white/5">
        <div className="flex items-center gap-2">
            <Icon
                size={16}
                className={`shrink-0 ${color}`}
            />

            <p className="text-xs leading-5 text-slate-500 dark:text-slate-400">
                {label}
            </p>
        </div>

        <p className="mt-3 font-display text-2xl font-semibold text-slate-900 dark:text-white">
            {value ?? "—"}
        </p>
    </div>
);

const AdminSLAOverview = ({ sla }) => {
    const complianceRate =
        sla?.complianceRate ?? null;

    const complianceAvailable =
        complianceRate !== null;

    const safeCompliance = complianceAvailable
        ? Math.min(
            100,
            Math.max(0, complianceRate)
        )
        : 0;

    const measuredCompleted =
        (sla?.completed.metSLA ?? 0) +
        (sla?.completed.breachedSLA ?? 0);

    const metrics = [
        {
            label: "Active within SLA",
            value: sla?.active.withinSLA,
            icon: Clock3,
            color: "text-blue-500",
        },
        {
            label: "Active overdue",
            value: sla?.active.overdue,
            icon: CircleAlert,
            color: "text-rose-500",
        },
        {
            label: "Completed within SLA",
            value: sla?.completed.metSLA,
            icon: CircleCheck,
            color: "text-emerald-500",
        },
        {
            label: "Completed after SLA",
            value: sla?.completed.breachedSLA,
            icon: Timer,
            color: "text-rose-500",
        },
        {
            label: "Escalated tickets",
            value: sla?.escalatedTickets,
            icon: TriangleAlert,
            color: "text-amber-500",
        },
        {
            label: "Without deadline",
            value: sla?.ticketsWithoutDeadline,
            icon: CircleAlert,
            color: "text-slate-400",
        },
    ];

    return (
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#211932] sm:p-6">

            {/* Section heading */}
            <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-primary dark:bg-violet-500/15 dark:text-violet-300">
                    <Timer size={23} />
                </div>

                <div>
                    <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                        SLA performance
                    </h3>

                    <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                        Monitor resolution targets and deadline breaches.
                    </p>
                </div>
            </div>

            {/* Compliance overview */}
            <div className="mt-6 rounded-2xl border border-violet-100 bg-violet-50/60 p-5 dark:border-violet-500/10 dark:bg-violet-500/10">

                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                            SLA compliance rate
                        </p>

                        <p className="mt-2 font-display text-4xl font-bold tracking-tight text-primary dark:text-violet-300">
                            {complianceAvailable
                                ? `${Number(
                                    safeCompliance.toFixed(2)
                                )}%`
                                : "—"}
                        </p>
                    </div>

                    <p className="text-xs leading-5 text-slate-500 dark:text-slate-400">
                        {sla
                            ? `${measuredCompleted} measured completed tickets`
                            : "SLA data unavailable"}
                    </p>
                </div>

                {complianceAvailable ? (
                    <>
                        <div
                            role="progressbar"
                            aria-label="SLA compliance rate"
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-valuenow={safeCompliance}
                            className="mt-5 flex h-3 overflow-hidden rounded-full bg-rose-200 dark:bg-rose-500/20"
                        >
                            <div
                                className="h-full rounded-full bg-emerald-500 transition-[width] duration-500 motion-reduce:transition-none"
                                style={{
                                    width: `${safeCompliance}%`,
                                }}
                            />
                        </div>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">

                            <span className="inline-flex items-center gap-2">
                                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                                Met SLA
                            </span>

                            <span className="inline-flex items-center gap-2">
                                <span className="h-2 w-2 rounded-full bg-rose-300" />
                                Breached SLA
                            </span>

                        </div>
                    </>
                ) : (
                    <p className="mt-4 text-xs leading-6 text-slate-500 dark:text-slate-400">
                        {sla
                            ? "A compliance result is not available for the current completed-ticket data."
                            : "Unable to retrieve SLA performance information."}
                    </p>
                )}

            </div>

            {/* SLA statistics */}
            <div className="mt-5 grid grid-cols-1 gap-3 min-[400px]:grid-cols-2 lg:grid-cols-3">
                {metrics.map((metric) => (
                    <SLAMetric
                        key={metric.label}
                        {...metric}
                    />
                ))}
            </div>

        </section>
    );
};

export default AdminSLAOverview;
