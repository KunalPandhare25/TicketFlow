
import {
    Timer,
    Clock3,
    CircleCheck,
    CircleAlert,
    TriangleAlert,
    CalendarDays,
    Flag,
} from "lucide-react";

import useSLACountdown from "../../hooks/useSLACountdown.js";

import { padTime } from "../../utils/slaUtils.js";
import { formatDateTime } from "../../utils/dateUtils.js";

const SLA_STYLES = {
    within: {
        badge: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300",
        timer: "text-primary dark:text-violet-300",
        progress: "bg-primary",
        icon: Clock3,
        description: "Time remaining",
    },

    "due-soon": {
        badge: "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300",
        timer: "text-amber-600 dark:text-amber-300",
        progress: "bg-amber-500",
        icon: TriangleAlert,
        description: "Time remaining",
        message: "SLA deadline approaching. One hour or less remaining.",
    },

    overdue: {
        badge: "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300",
        timer: "text-rose-600 dark:text-rose-300",
        progress: "bg-rose-500",
        icon: CircleAlert,
        description: "Time overdue",
        message: "This ticket has reached or exceeded its SLA deadline.",
    },

    met: {
        badge: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300",
        timer: "text-emerald-600 dark:text-emerald-300",
        progress: "bg-emerald-500",
        icon: CircleCheck,
        description: "Time remaining at resolution",
        message: "This ticket was resolved within its SLA deadline.",
    },

    breached: {
        badge: "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300",
        timer: "text-rose-600 dark:text-rose-300",
        progress: "bg-rose-500",
        icon: CircleAlert,
        description: "Resolution delay",
        message: "This ticket was resolved after its SLA deadline.",
    },

    unavailable: {
        badge: "bg-slate-100 text-slate-600 dark:bg-white/5 dark:text-slate-400",
        timer: "text-slate-400",
        progress: "bg-slate-400",
        icon: CircleAlert,
        description: "SLA unavailable",
    },
};

// Compact countdown unit
const CountdownUnit = ({ value, label }) => (
    <div className="min-w-0 text-center">
        <p className="font-display text-2xl font-bold tabular-nums tracking-tight sm:text-3xl">
            {padTime(value)}
        </p>

        <p className="mt-1 text-[10px] font-medium text-slate-400">
            {label}
        </p>
    </div>
);

// SLA timestamp
const Timestamp = ({ icon: Icon, label, value }) => (
    <div className="flex min-w-0 items-start gap-2.5">

        <Icon
            size={15}
            className="mt-0.5 shrink-0 text-slate-400"
        />

        <div className="min-w-0">
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {label}
            </p>

            <p className="mt-1 wrap-break-word text-xs font-semibold text-slate-700 dark:text-slate-200">
                {value != null
                    ? formatDateTime(value)
                    : "Not available"}
            </p>
        </div>

    </div>
);

const SLACountdown = ({ ticket }) => {
    const sla = useSLACountdown(ticket);

    if (!ticket) return null;

    const styles =
        SLA_STYLES[sla.state] ||
        SLA_STYLES.unavailable;

    const StateIcon = styles.icon;

    const isUnavailable =
        sla.state === "unavailable";

    const progress =
        sla.progress != null &&
        Number.isFinite(sla.progress)
            ? Math.min(100, Math.max(0, sla.progress))
            : null;

    return (
        <section
            aria-label="SLA countdown"
            className="@container min-w-0 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5 dark:border-white/10 dark:bg-[#211932]"
        >
            {/* Section heading */}
            <div className="flex flex-wrap items-center justify-between gap-3">

                <div className="flex min-w-0 items-center gap-3">

                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-primary dark:bg-violet-500/15 dark:text-violet-300">
                        <Timer size={19} strokeWidth={1.8} />
                    </div>

                    <div className="min-w-0">

                        <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                            SLA countdown
                        </h3>

                        <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                            {ticket.priority} priority

                            {sla.priorityHours != null &&
                                ` · ${sla.priorityHours}-hour target`}
                        </p>

                    </div>

                </div>

                <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${styles.badge}`}
                >
                    <StateIcon size={13} />

                    {sla.label}
                </span>

            </div>

            {/* Countdown information */}
            {isUnavailable ? (
                <div className="mt-4 flex items-start gap-3 rounded-xl bg-slate-50 p-3 dark:bg-white/5">

                    <Clock3
                        size={19}
                        className="shrink-0 text-slate-400"
                    />

                    <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                        {sla.isCompleted
                            ? "The SLA result cannot be calculated because the required deadline or resolution timestamp is missing."
                            : "A valid SLA deadline is not available for this ticket."}
                    </p>

                </div>
            ) : (
                <div className="mt-4 grid min-w-0 grid-cols-1 items-center gap-4 @min-[540px]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">

                    {/* Live countdown */}
                    <div className="min-w-0">

                        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">

                            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                {styles.description}
                            </p>

                            {sla.isLive && (
                                <span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-emerald-600 dark:text-emerald-400">

                                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500 motion-reduce:animate-none" />

                                    Live

                                </span>
                            )}

                        </div>

                        <div
                            role="timer"
                            aria-live="off"
                            aria-label={styles.description}
                            className={`flex min-w-0 items-start justify-center gap-2 rounded-xl bg-slate-50 px-3 py-3 sm:gap-4 dark:bg-white/5 ${styles.timer}`}
                        >

                            <CountdownUnit
                                value={sla.duration.hours}
                                label="Hours"
                            />

                            <span className="font-display text-2xl font-semibold opacity-40 sm:text-3xl">
                                :
                            </span>

                            <CountdownUnit
                                value={sla.duration.minutes}
                                label="Minutes"
                            />

                            <span className="font-display text-2xl font-semibold opacity-40 sm:text-3xl">
                                :
                            </span>

                            <CountdownUnit
                                value={sla.duration.seconds}
                                label="Seconds"
                            />

                        </div>

                    </div>

                    {/* SLA progress */}
                    {progress !== null && (
                        <div className="min-w-0">

                            <div className="mb-2 flex items-center justify-between gap-3">

                                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                    SLA time consumed
                                </p>

                                <p className="text-xs font-bold text-slate-800 dark:text-white">
                                    {Math.floor(progress)}%
                                </p>

                            </div>

                            <div
                                role="progressbar"
                                aria-label="SLA time consumed"
                                aria-valuemin={0}
                                aria-valuemax={100}
                                aria-valuenow={Math.floor(progress)}
                                className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10"
                            >

                                <div
                                    className={`h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none ${styles.progress}`}
                                    style={{
                                        width: `${progress}%`,
                                    }}
                                />

                            </div>

                        </div>
                    )}

                </div>
            )}

            {/* SLA timestamps */}
            <div className="mt-4 grid min-w-0 grid-cols-1 gap-3 border-t border-slate-100 pt-4 @min-[360px]:grid-cols-2 dark:border-white/10">

                <Timestamp
                    icon={CalendarDays}
                    label="SLA started"
                    value={sla.startedAt}
                />

                <Timestamp
                    icon={Flag}
                    label="SLA deadline"
                    value={sla.deadline}
                />

            </div>

            {/* SLA status message */}
            {styles.message && (
                <div
                    className={`mt-3 flex items-start gap-2 rounded-lg px-3 py-2.5 ${styles.badge}`}
                >

                    <StateIcon
                        size={15}
                        className="mt-0.5 shrink-0"
                    />

                    <p className="text-xs leading-relaxed">
                        {styles.message}
                    </p>

                </div>
            )}

            {/* Backend escalation status */}
            {sla.isEscalated && (
                <div className="mt-3 flex items-start gap-2 rounded-lg bg-rose-50 px-3 py-2.5 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">

                    <TriangleAlert
                        size={16}
                        className="mt-0.5 shrink-0"
                    />

                    <div>

                        <p className="text-xs font-semibold">
                            Ticket escalated
                        </p>

                        <p className="mt-0.5 text-[11px] leading-relaxed">
                            An escalation has been recorded by the support system.
                        </p>

                    </div>

                </div>
            )}

        </section>
    );
};

export default SLACountdown;
