
import {
    LoaderCircle,
    CircleAlert,
    ChartNoAxesColumn,
} from "lucide-react";

const AnalyticsCard = ({
    title,
    description,
    action,
    children,
    loading = false,
    error = "",
    empty = false,
    onRetry,
    className = "",
}) => {
    return (
        <section
            aria-busy={loading}
            className={`min-w-0 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6 dark:border-white/10 dark:bg-[#211932] ${className}`}
        >
            {/* Card heading */}
            <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h3 className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                        {title}
                    </h3>

                    {description && (
                        <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                            {description}
                        </p>
                    )}
                </div>

                {action}
            </div>

            {/* Loading state */}
            {loading ? (
                <div
                    role="status"
                    className="flex min-h-64 flex-col items-center justify-center gap-3"
                >
                    <LoaderCircle
                        size={28}
                        className="animate-spin text-primary"
                    />

                    <p className="text-xs text-slate-500 dark:text-slate-400">
                        Loading analytics...
                    </p>
                </div>
            ) : error && !children ? (
                /* Error state */
                <div className="flex min-h-64 flex-col items-center justify-center gap-3 text-center">
                    <CircleAlert
                        size={30}
                        className="text-rose-500"
                    />

                    <p
                        role="alert"
                        className="max-w-sm text-sm text-slate-500 dark:text-slate-400"
                    >
                        {error}
                    </p>

                    {onRetry && (
                        <button
                            type="button"
                            onClick={onRetry}
                            className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-dark"
                        >
                            Try again
                        </button>
                    )}
                </div>
            ) : (
                <>
                    {/* Refresh warning */}
                    {error && (
                        <div
                            role="alert"
                            className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-700 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300"
                        >
                            {error}. Data may be outdated.
                        </div>
                    )}

                    {/* Empty state */}
                    {empty ? (
                        <div className="flex min-h-64 flex-col items-center justify-center gap-3 text-center">
                            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-100 text-primary dark:bg-violet-500/15 dark:text-violet-300">
                                <ChartNoAxesColumn size={26} />
                            </div>

                            <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                                No data available
                            </h4>

                            <p className="max-w-xs text-xs text-slate-500 dark:text-slate-400">
                                Analytics will appear when relevant
                                support activity is available.
                            </p>
                        </div>
                    ) : (
                        children
                    )}
                </>
            )}
        </section>
    );
};

export default AnalyticsCard;
