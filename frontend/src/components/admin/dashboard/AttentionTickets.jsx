
import {
    TriangleAlert,
    ArrowUpRight,
    CircleCheck,
    CircleAlert,
    CalendarClock,
} from "lucide-react";

import { Link } from "react-router-dom";

import StatusBadge from "../../tickets/StatusBadge.jsx";
import PriorityBadge from "../../tickets/PriorityBadge.jsx";

import {
    formatDateTime,
} from "../../../utils/dateUtils.js";

const AttentionTickets = ({
    tickets = [],
    available = true,
    error = "",
    detailsEnabled = false,
}) => {
    return (
        <section className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#211932] sm:p-6">

            {/* Section heading */}
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300">
                        <TriangleAlert size={23} />
                    </div>

                    <div>
                        <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                            Tickets requiring attention
                        </h3>

                        <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                            Selected urgent support requests.
                        </p>
                    </div>
                </div>

                {tickets.length > 0 && (
                    <span className="rounded-full bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 dark:bg-rose-500/10 dark:text-rose-300">
                        {tickets.length} selected
                    </span>
                )}
            </div>

            {/* Candidate retrieval warning */}
            {error && (
                <div
                    role="alert"
                    className="mt-5 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-700 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300"
                >
                    <CircleAlert
                        size={16}
                        className="mt-0.5 shrink-0"
                    />

                    {error}
                </div>
            )}

            {/* Ticket records */}
            <div className="mt-5">

                {tickets.length === 0 ? (
                    <div className="flex min-h-44 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 p-5 text-center dark:border-white/10">

                        {available && !error ? (
                            <CircleCheck
                                size={32}
                                className="text-emerald-500"
                            />
                        ) : (
                            <CircleAlert
                                size={32}
                                className="text-slate-400"
                            />
                        )}

                        <p className="mt-4 text-sm font-semibold text-slate-800 dark:text-white">
                            {available && !error
                                ? "No urgent candidates found"
                                : "Attention data unavailable"}
                        </p>

                        <p className="mt-2 max-w-xs text-xs leading-6 text-slate-500 dark:text-slate-400">
                            {available && !error
                                ? "No urgent tickets were found in the retrieved candidate records."
                                : "Refresh the dashboard to retrieve urgent ticket information."}
                        </p>

                    </div>
                ) : (
                    <div className="divide-y divide-slate-100 dark:divide-white/10">

                        {tickets.map((ticket) => (
                            <article
                                key={ticket._id}
                                className="flex min-w-0 items-start gap-3 py-5 first:pt-1 last:pb-1"
                            >

                                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                                    ticket.isEscalated ||
                                    ticket.priority === "Critical"
                                        ? "bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300"
                                        : "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300"
                                }`}>
                                    <TriangleAlert size={19} />
                                </div>

                                <div className="min-w-0 flex-1">

                                    <p className="text-xs font-medium text-slate-400 dark:text-slate-500">
                                        {ticket.ticketId}
                                    </p>

                                    <h4 className="mt-1 wrap-break-word text-sm font-semibold leading-6 text-slate-800 dark:text-white">
                                        {ticket.title}
                                    </h4>

                                    <div className="mt-2 flex flex-wrap items-center gap-2">
                                        <PriorityBadge
                                            priority={ticket.priority}
                                        />

                                        <StatusBadge
                                            status={ticket.status}
                                        />

                                        {ticket.isEscalated && (
                                            <span className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                                                Escalated
                                            </span>
                                        )}
                                    </div>

                                    <div className="mt-3 flex items-start gap-1.5 text-xs leading-5 text-slate-500 dark:text-slate-400">
                                        <CalendarClock
                                            size={14}
                                            className="mt-0.5 shrink-0"
                                        />

                                        <span>
                                            SLA deadline:{" "}
                                            {formatDateTime(
                                                ticket.slaDeadline
                                            )}
                                        </span>
                                    </div>

                                </div>

                                {detailsEnabled && ticket._id && (
                                    <Link
                                        to={`/admin/tickets/${ticket._id}`}
                                        aria-label={`Manage ${ticket.title}`}
                                        title="Manage ticket"
                                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-primary transition-colors hover:bg-violet-50 dark:border-white/10 dark:text-violet-300 dark:hover:bg-white/5"
                                    >
                                        <ArrowUpRight size={18} />
                                    </Link>
                                )}

                            </article>
                        ))}

                    </div>
                )}

            </div>

        </section>
    );
};

export default AttentionTickets;
