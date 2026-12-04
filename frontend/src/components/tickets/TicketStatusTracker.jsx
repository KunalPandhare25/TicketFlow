
import {
    Inbox,
    Clock3,
    CircleCheck,
    LockKeyhole,
    Check,
    History,
    RotateCcw,
} from "lucide-react";

const STATUS_STEPS = [
    {
        label: "Open",
        icon: Inbox,
    },
    {
        label: "In Progress",
        icon: Clock3,
    },
    {
        label: "Resolved",
        icon: CircleCheck,
    },
    {
        label: "Closed",
        icon: LockKeyhole,
    },
];

const TicketStatusTracker = ({
    status,
    reopenCount = 0,
}) => {
    const currentIndex = STATUS_STEPS.findIndex(
        (step) => step.label === status
    );

    return (
        <section
            aria-label="Ticket progress"
            className="@container min-w-0 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5 dark:border-white/10 dark:bg-[#211932]"
        >
            {/* Section heading */}
            <div className="flex flex-wrap items-center justify-between gap-3">

                <div className="flex min-w-0 items-center gap-3">

                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-primary dark:bg-violet-500/15 dark:text-violet-300">
                        <History size={19} strokeWidth={1.8} />
                    </div>

                    <div>
                        <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                            Ticket progress
                        </h3>

                        <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                            Current support cycle
                        </p>
                    </div>

                </div>

                {currentIndex !== -1 && (
                    <span className="rounded-lg bg-violet-50 px-2.5 py-1 text-[11px] font-semibold text-primary dark:bg-violet-500/10 dark:text-violet-300">
                        {currentIndex + 1} of {STATUS_STEPS.length}
                    </span>
                )}

            </div>

            {/* Ticket status tracker */}
            {currentIndex === -1 ? (
                <p className="mt-4 rounded-xl bg-slate-50 p-3 text-xs text-slate-500 dark:bg-white/5 dark:text-slate-400">
                    Ticket status is currently unavailable.
                </p>
            ) : (
                <ol
                    aria-label="Ticket status progress"
                    className="mt-6 grid grid-cols-1 gap-0 @min-[340px]:grid-cols-4"
                >
                    {STATUS_STEPS.map((step, index) => {
                        const isCurrent =
                            index === currentIndex;

                        const isCompleted =
                            index < currentIndex;

                        const isPending =
                            index > currentIndex;

                        const isLast =
                            index === STATUS_STEPS.length - 1;

                        const Icon = step.icon;

                        const circleStyle = isCurrent
                            ? "bg-primary text-white ring-4 ring-violet-100 dark:ring-violet-500/20"
                            : isCompleted
                                ? "bg-primary text-white"
                                : "border border-slate-200 bg-slate-100 text-slate-400 dark:border-white/10 dark:bg-white/5 dark:text-slate-500";

                        return (
                            <li
                                key={step.label}
                                aria-current={
                                    isCurrent
                                        ? "step"
                                        : undefined
                                }
                                className="relative min-w-0"
                            >
                                {/* Connecting line */}
                                {!isLast && (
                                    <div
                                        aria-hidden="true"
                                        className={`absolute bottom-0 left-4 top-8 w-0.5 @min-[340px]:bottom-auto @min-[340px]:left-1/2 @min-[340px]:top-4 @min-[340px]:h-0.5 @min-[340px]:w-full ${
                                            isCompleted
                                                ? "bg-primary"
                                                : "bg-slate-200 dark:bg-white/10"
                                        }`}
                                    />
                                )}

                                {/* Status step */}
                                <div
                                    className={`relative z-10 flex items-center gap-3 @min-[340px]:flex-col @min-[340px]:gap-2 @min-[340px]:text-center ${
                                        isLast
                                            ? ""
                                            : "pb-5 @min-[340px]:pb-0"
                                    }`}
                                >
                                    <div
                                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${circleStyle}`}
                                    >
                                        {isCompleted ||
                                        (isCurrent &&
                                            status === "Closed") ? (
                                            <Check
                                                size={17}
                                                strokeWidth={2.5}
                                            />
                                        ) : (
                                            <Icon
                                                size={16}
                                                strokeWidth={2}
                                            />
                                        )}
                                    </div>

                                    <div className="min-w-0">

                                        <p
                                            className={`text-xs font-semibold ${
                                                isCurrent
                                                    ? "text-primary dark:text-violet-300"
                                                    : isPending
                                                        ? "text-slate-400 dark:text-slate-500"
                                                        : "text-slate-800 dark:text-white"
                                            }`}
                                        >
                                            {step.label}
                                        </p>

                                        <p
                                            className={`mt-1 text-[10px] font-medium ${
                                                isCurrent
                                                    ? "text-primary dark:text-violet-300"
                                                    : isCompleted
                                                        ? "text-emerald-600 dark:text-emerald-400"
                                                        : "text-slate-400 dark:text-slate-500"
                                            }`}
                                        >
                                            {isCurrent
                                                ? "Current"
                                                : isCompleted
                                                    ? "Completed"
                                                    : "Pending"}
                                        </p>

                                    </div>

                                </div>

                            </li>
                        );
                    })}
                </ol>
            )}

            {/* Reopened ticket information */}
            {reopenCount > 0 && (
                <div className="mt-4 flex items-center gap-2 rounded-lg border border-violet-100 bg-violet-50 px-3 py-2.5 dark:border-violet-500/15 dark:bg-violet-500/10">

                    <RotateCcw
                        size={15}
                        className="shrink-0 text-primary dark:text-violet-300"
                    />

                    <p className="text-[11px] font-medium leading-relaxed text-violet-700 dark:text-violet-300">
                        Reopened {reopenCount}{" "}
                        {reopenCount === 1
                            ? "time"
                            : "times"}.
                        Showing the current support cycle.
                    </p>

                </div>
            )}

        </section>
    );
};

export default TicketStatusTracker;
