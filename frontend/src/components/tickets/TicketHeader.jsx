
import {
    Ticket,
    Pencil,
    CalendarDays,
    RefreshCw,
    TriangleAlert,
} from "lucide-react";

import StatusBadge from "./StatusBadge.jsx";
import PriorityBadge from "./PriorityBadge.jsx";

import { canEditTicket } from "../../utils/ticketUtils.js";
import { formatDashboardDate } from "../../utils/dashboardUtils.js";

const TicketHeader = ({ ticket, onEdit }) => {
    if (!ticket) {
        return null;
    }

    return (
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#211932] sm:p-6">

            {/* Ticket heading */}
            <div className="flex flex-wrap items-start justify-between gap-5">
                <div className="flex min-w-0 flex-1 items-start gap-4">

                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-primary dark:bg-violet-500/15 dark:text-violet-300">
                        <Ticket size={25} />
                    </div>

                    <div className="min-w-0">
                        <p className="text-xs font-semibold tracking-wide text-primary dark:text-violet-300">
                            {ticket.ticketId}
                        </p>

                        <h2 className="mt-1 wrap-break-word font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                            {ticket.title}
                        </h2>

                        {/* Ticket badges */}
                        <div className="mt-4 flex flex-wrap items-center gap-2">
                            <StatusBadge
                                status={ticket.status}
                            />

                            <PriorityBadge
                                priority={ticket.priority}
                            />

                            {ticket.isEscalated && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-600 dark:bg-rose-500/10 dark:text-rose-300">
                                    <TriangleAlert size={13} />
                                    Escalated
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                {/* Edit action */}
                {canEditTicket(ticket) && onEdit && (
                    <button
                        type="button"
                        onClick={() => onEdit(ticket)}
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-dark"
                    >
                        <Pencil size={16} />
                        Edit ticket
                    </button>
                )}
            </div>

            {/* Ticket dates */}
            <div className="mt-6 flex flex-wrap items-center gap-5 border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-white/10 dark:text-slate-400">

                <span className="inline-flex items-center gap-2">
                    <CalendarDays size={15} />

                    Created{" "}
                    {formatDashboardDate(ticket.createdAt)}
                </span>

                <span className="inline-flex items-center gap-2">
                    <RefreshCw size={14} />

                    Updated{" "}
                    {formatDashboardDate(ticket.updatedAt)}
                </span>

            </div>
        </section>
    );
};

export default TicketHeader;
