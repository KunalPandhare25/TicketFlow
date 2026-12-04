
import {
    Ticket,
    CalendarDays,
    Clock3,
    Eye,
    Pencil,
    Trash2,
} from "lucide-react";

import StatusBadge from "./StatusBadge.jsx";
import PriorityBadge from "./PriorityBadge.jsx";

import {
    canEditTicket,
    canDeleteTicket,
} from "../../utils/ticketUtils.js";

import {
    formatDashboardDate,
} from "../../utils/dashboardUtils.js";

const TicketCard = ({
    ticket,
    onView,
    onEdit,
    onDelete,
    deletingId,
}) => {
    const isDeleting = deletingId === ticket._id;

    const actionStyle =
        "inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5";

    return (
        <article className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-[#211932]">

            {/* Ticket information */}
            <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-primary dark:bg-violet-500/15 dark:text-violet-300">
                    <Ticket size={21} />
                </div>

                <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-slate-400">
                        {ticket.ticketId}
                    </p>

                    <h3 className="mt-1 wrap-break-word text-sm font-semibold leading-6 text-slate-900 dark:text-white">
                        {ticket.title}
                    </h3>

                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {ticket.category}
                    </p>
                </div>
            </div>

            {/* Ticket badges */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
                <StatusBadge status={ticket.status} />

                <PriorityBadge priority={ticket.priority} />

                {ticket.isEscalated && (
                    <span className="rounded-full bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
                        Escalated
                    </span>
                )}
            </div>

            {/* Ticket dates */}
            <div className="mt-4 space-y-2 text-xs text-slate-500 dark:text-slate-400">
                <div className="flex items-center gap-2">
                    <CalendarDays size={14} />

                    <span>
                        Created:{" "}
                        {formatDashboardDate(ticket.createdAt)}
                    </span>
                </div>

                <div className="flex items-center gap-2">
                    <Clock3 size={14} />

                    <span>
                        Updated:{" "}
                        {formatDashboardDate(ticket.updatedAt)}
                    </span>
                </div>
            </div>

            {/* Ticket actions */}
            <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4 dark:border-white/10">
                <button
                    type="button"
                    onClick={() => onView?.(ticket)}
                    disabled={!onView || isDeleting}
                    className={actionStyle}
                >
                    <Eye size={15} />
                    View
                </button>

                {canEditTicket(ticket) && (
                    <button
                        type="button"
                        onClick={() => onEdit?.(ticket)}
                        disabled={!onEdit || isDeleting}
                        className={actionStyle}
                    >
                        <Pencil size={14} />
                        Edit
                    </button>
                )}

                {canDeleteTicket(ticket) && (
                    <button
                        type="button"
                        onClick={() => onDelete?.(ticket)}
                        disabled={!onDelete || isDeleting}
                        className={`${actionStyle} text-rose-600 dark:text-rose-400`}
                    >
                        <Trash2 size={14} />

                        {isDeleting ? "Deleting..." : "Delete"}
                    </button>
                )}
            </div>

        </article>
    );
};

export default TicketCard;
