
import {
    RotateCcw,
    Clock3,
    ArrowRight,
    UserRound,
} from "lucide-react";

import {
    sortReopenHistory,
} from "../../utils/feedbackUtils.js";

import {
    formatDateTime,
} from "../../utils/dateUtils.js";

const ReopenHistory = ({ ticket }) => {
    const records = sortReopenHistory(
        ticket?.reopenHistory
    );

    const reopenCount =
        ticket?.reopenCount ?? records.length;

    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-white/10 dark:bg-[#211932]">

            {/* Reopening summary */}
            <div className="mb-5 flex items-start justify-between gap-3">

                <div className="flex items-start gap-3">

                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-600 dark:bg-orange-500/15 dark:text-orange-300">
                        <RotateCcw size={21} />
                    </div>

                    <div>
                        <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                            Reopening history
                        </h3>

                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            Previous ticket reopening activity
                        </p>
                    </div>

                </div>

                <div className="rounded-xl bg-violet-50 px-3 py-2 text-center dark:bg-violet-500/10">
                    <p className="font-display text-xl font-bold text-primary dark:text-violet-300">
                        {reopenCount}
                    </p>

                    <p className="text-[10px] text-slate-500 dark:text-slate-400">
                        Reopened
                    </p>
                </div>

            </div>

            {records.length === 0 ? (
                <div className="flex flex-col items-center gap-3 py-8 text-center">

                    <RotateCcw
                        size={29}
                        className="text-slate-300 dark:text-slate-600"
                    />

                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                        {reopenCount > 0
                            ? "Reopening details unavailable"
                            : "No reopening activity"}
                    </p>

                    <p className="max-w-xs text-xs text-slate-400">
                        {reopenCount > 0
                            ? "Reopening records could not be retrieved."
                            : "This ticket has not been reopened."}
                    </p>

                </div>
            ) : (
                <div className="space-y-4">

                    {records.map((record, index) => (
                        <article
                            key={
                                record._id ||
                                `${record.reopenedAt}-${index}`
                            }
                            className="rounded-xl border border-slate-100 bg-slate-50/60 p-4 dark:border-white/10 dark:bg-white/5"
                        >
                            {/* Status transition */}
                            <div className="flex flex-wrap items-center gap-2">

                                <span className="rounded-full bg-slate-200 px-2.5 py-1 text-[10px] font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300">
                                    {record.previousStatus || "Completed"}
                                </span>

                                <ArrowRight
                                    size={15}
                                    className="text-slate-400"
                                />

                                <span className="rounded-full bg-violet-100 px-2.5 py-1 text-[10px] font-semibold text-primary dark:bg-violet-500/15 dark:text-violet-300">
                                    Open
                                </span>

                            </div>

                            <h4 className="mt-4 text-xs font-semibold text-slate-700 dark:text-slate-300">
                                Reopening reason
                            </h4>

                            <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                                {record.reason || "No reason available."}
                            </p>

                            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-slate-400">

                                <span className="inline-flex items-center gap-1.5">
                                    <UserRound size={13} />

                                    {record.reopenedBy?.name ||
                                        "Ticket requester"}
                                </span>

                                <span className="inline-flex items-center gap-1.5">
                                    <Clock3 size={13} />

                                    {formatDateTime(record.reopenedAt)}
                                </span>

                            </div>

                        </article>
                    ))}

                </div>
            )}

        </section>
    );
};

export default ReopenHistory;
