
import {
    MessageSquare,
    Clock3,
    RefreshCw,
    LoaderCircle,
    CircleAlert,
} from "lucide-react";

import StarRating from "./StarRating.jsx";

import {
    getRatingConfig,
    sortFeedbackHistory,
} from "../../utils/feedbackUtils.js";

import {
    formatDateTime,
} from "../../utils/dateUtils.js";

const FeedbackHistory = ({
    history = [],
    currentCycle = null,
    loading = false,
    refreshing = false,
    error = "",
    refreshError = "",
    onRefresh,
}) => {
    const records = sortFeedbackHistory(history);

    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-white/10 dark:bg-[#211932]">

            {/* History heading */}
            <div className="mb-5 flex items-start justify-between gap-3">

                <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-primary dark:bg-violet-500/15 dark:text-violet-300">
                        <MessageSquare size={21} />
                    </div>

                    <div>
                        <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                            Feedback history
                        </h3>

                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            {records.length} feedback submissions
                        </p>
                    </div>
                </div>

                {onRefresh && (
                    <button
                        type="button"
                        aria-label="Refresh feedback history"
                        disabled={loading || refreshing}
                        onClick={onRefresh}
                        className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:text-primary disabled:opacity-50 dark:border-white/10 dark:text-slate-400"
                    >
                        <RefreshCw
                            size={16}
                            className={
                                refreshing ? "animate-spin" : ""
                            }
                        />
                    </button>
                )}

            </div>

            {refreshError && (
                <p
                    role="alert"
                    className="mb-4 rounded-xl bg-amber-50 p-3 text-xs text-amber-700 dark:bg-amber-500/10 dark:text-amber-300"
                >
                    {refreshError}. Showing previously loaded feedback.
                </p>
            )}

            {loading ? (
                <div
                    role="status"
                    className="flex justify-center py-10"
                >
                    <LoaderCircle
                        size={25}
                        className="animate-spin text-primary"
                    />
                </div>
            ) : error ? (
                <div
                    role="alert"
                    className="flex flex-col items-center gap-3 py-8 text-center"
                >
                    <CircleAlert
                        size={26}
                        className="text-rose-500"
                    />

                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        {error}
                    </p>

                    {onRefresh && (
                        <button
                            type="button"
                            onClick={onRefresh}
                            className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white"
                        >
                            Try again
                        </button>
                    )}
                </div>
            ) : records.length === 0 ? (
                <div className="flex flex-col items-center gap-3 py-9 text-center">

                    <MessageSquare
                        size={30}
                        className="text-slate-300 dark:text-slate-600"
                    />

                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                        No feedback submitted yet
                    </p>

                    <p className="max-w-xs text-xs text-slate-400">
                        Customer feedback will appear here after submission.
                    </p>

                </div>
            ) : (
                <div className="space-y-4">

                    {records.map((record, index) => {
                        const ratingConfig = getRatingConfig(
                            record.rating
                        );

                        const isCurrent =
                            currentCycle !== null &&
                            record.cycle !== undefined &&
                            Number(record.cycle) === Number(currentCycle);

                        return (
                            <article
                                key={
                                    record._id ||
                                    `${record.cycle}-${index}`
                                }
                                className="rounded-xl border border-slate-100 bg-slate-50/60 p-4 dark:border-white/10 dark:bg-white/5"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-3">

                                    <StarRating
                                        value={Number(record.rating)}
                                        readOnly
                                        size={19}
                                    />

                                    <span
                                        className="text-xs font-semibold"
                                        style={{
                                            color: ratingConfig.color,
                                        }}
                                    >
                                        {ratingConfig.label}
                                    </span>

                                </div>

                                <div className="mt-3 flex flex-wrap items-center gap-2">

                                    <span className="rounded-full bg-violet-100 px-2.5 py-1 text-[10px] font-semibold text-primary dark:bg-violet-500/15 dark:text-violet-300">
                                        Cycle {record.cycle ?? "—"}
                                    </span>

                                    {isCurrent && (
                                        <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                                            Current cycle
                                        </span>
                                    )}

                                </div>

                                <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                                    {record.message?.trim() ||
                                        "No additional comments provided."}
                                </p>

                                <div className="mt-4 flex items-center gap-1.5 text-[11px] text-slate-400">
                                    <Clock3 size={13} />
                                    {formatDateTime(record.submittedAt)}
                                </div>

                            </article>
                        );
                    })}

                </div>
            )}

        </section>
    );
};

export default FeedbackHistory;
