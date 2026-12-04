
import { Flag } from "lucide-react";

const PriorityDistribution = ({ data = [] }) => {
    const total = data.reduce(
        (sum, item) => sum + item.value,
        0
    );

    // Calculate priority percentage
    const getPercentage = (value) => {
        return total > 0
            ? (value / total) * 100
            : 0;
    };

    return (
        <section
            aria-labelledby="priority-distribution-heading"
            className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6 dark:border-white/10 dark:bg-[#211932]"
        >
            {/* Section heading */}
            <div className="flex items-start justify-between gap-3">
                <div>
                    <h2
                        id="priority-distribution-heading"
                        className="font-display text-lg font-semibold text-slate-900 dark:text-white"
                    >
                        Priority distribution
                    </h2>

                    <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                        Breakdown of tickets by urgency
                    </p>
                </div>

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-primary dark:bg-violet-500/15 dark:text-violet-300">
                    <Flag size={20} />
                </div>
            </div>

            {/* Priority bars */}
            <div className="mt-6 space-y-5">
                {data.map((item) => {
                    const percentage = getPercentage(
                        item.value
                    );

                    return (
                        <div key={item.name}>
                            <div className="mb-2 flex items-center justify-between gap-3">
                                <div className="flex items-center gap-2">
                                    <span
                                        aria-hidden="true"
                                        className="h-2.5 w-2.5 rounded-full"
                                        style={{
                                            backgroundColor:
                                                item.color,
                                        }}
                                    />

                                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                                        {item.name}
                                    </span>
                                </div>

                                <div className="flex items-center gap-4">
                                    <span className="text-sm font-semibold text-slate-900 tabular-nums dark:text-white">
                                        {item.value}
                                    </span>

                                    <span className="w-10 text-right text-xs text-slate-500 tabular-nums dark:text-slate-400">
                                        {Math.round(percentage)}%
                                    </span>
                                </div>
                            </div>

                            <div
                                role="progressbar"
                                aria-label={`${item.name} priority tickets`}
                                aria-valuemin={0}
                                aria-valuemax={100}
                                aria-valuenow={Math.round(
                                    percentage
                                )}
                                className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-white/5"
                            >
                                <div
                                    className="h-full rounded-full transition-all duration-500 motion-reduce:transition-none"
                                    style={{
                                        width: `${percentage}%`,
                                        backgroundColor:
                                            item.color,
                                    }}
                                />
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Ticket summary */}
            <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-white/10">
                <span className="text-sm text-slate-500 dark:text-slate-400">
                    Total tickets
                </span>

                <span className="font-display text-lg font-bold text-slate-900 tabular-nums dark:text-white">
                    {total}
                </span>
            </div>

            {/* Empty state */}
            {total === 0 && (
                <p className="mt-4 text-center text-xs leading-5 text-slate-500 dark:text-slate-400">
                    Priority information will appear once
                    you create support requests.
                </p>
            )}
        </section>
    );
};

export default PriorityDistribution;
