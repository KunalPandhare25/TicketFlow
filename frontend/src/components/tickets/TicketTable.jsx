
import {
    Ticket,
    Eye,
    Pencil,
    Trash2,
    LoaderCircle,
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

const TicketTable = ({
    tickets = [],
    onView,
    onEdit,
    onDelete,
    deletingId,
}) => {
    const actionStyle =
        "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-violet-50 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-violet-300";

    return (
        <div className="w-full overflow-x-auto">
            <table className="w-full min-w-200 text-left">

                {/* Table headings */}
                <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400">
                        <th scope="col" className="px-4 py-4">
                            Ticket
                        </th>

                        <th scope="col" className="px-4 py-4">
                            Status
                        </th>

                        <th scope="col" className="px-4 py-4">
                            Priority
                        </th>

                        <th scope="col" className="px-4 py-4">
                            Created
                        </th>

                        <th scope="col" className="px-4 py-4">
                            Updated
                        </th>

                        <th scope="col" className="px-4 py-4 text-right">
                            Actions
                        </th>
                    </tr>
                </thead>

                {/* Ticket records */}
                <tbody className="divide-y divide-slate-100 dark:divide-white/10">
                    {tickets.map((ticket) => {
                        const isDeleting =
                            deletingId === ticket._id;

                        return (
                            <tr
                                key={ticket._id}
                                className="transition-colors hover:bg-slate-50/70 dark:hover:bg-white/5"
                            >
                                <td className="px-4 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-primary dark:bg-violet-500/15 dark:text-violet-300">
                                            <Ticket size={19} />
                                        </div>

                                        <div className="min-w-0">
                                            <p className="text-[11px] font-medium text-slate-400">
                                                {ticket.ticketId}
                                            </p>

                                            <p
                                                title={ticket.title}
                                                className="mt-1 max-w-64 truncate text-sm font-semibold text-slate-800 dark:text-white"
                                            >
                                                {ticket.title}
                                            </p>

                                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                                {ticket.category}
                                            </p>
                                        </div>
                                    </div>
                                </td>

                                <td className="px-4 py-4">
                                    <div className="flex flex-col items-start gap-2">
                                        <StatusBadge
                                            status={ticket.status}
                                        />

                                        {ticket.isEscalated && (
                                            <span className="rounded-full bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
                                                Escalated
                                            </span>
                                        )}
                                    </div>
                                </td>

                                <td className="px-4 py-4">
                                    <PriorityBadge
                                        priority={ticket.priority}
                                    />
                                </td>

                                <td className="whitespace-nowrap px-4 py-4 text-xs text-slate-500 dark:text-slate-400">
                                    {formatDashboardDate(
                                        ticket.createdAt
                                    )}
                                </td>

                                <td className="whitespace-nowrap px-4 py-4 text-xs text-slate-500 dark:text-slate-400">
                                    {formatDashboardDate(
                                        ticket.updatedAt
                                    )}
                                </td>

                                <td className="px-4 py-4">
                                    <div className="flex items-center justify-end gap-1">

                                        <button
                                            type="button"
                                            title="View ticket"
                                            aria-label={`View ${ticket.title}`}
                                            onClick={() => onView?.(ticket)}
                                            disabled={!onView || isDeleting}
                                            className={actionStyle}
                                        >
                                            <Eye size={17} />
                                        </button>

                                        {canEditTicket(ticket) && (
                                            <button
                                                type="button"
                                                title="Edit ticket"
                                                aria-label={`Edit ${ticket.title}`}
                                                onClick={() => onEdit?.(ticket)}
                                                disabled={!onEdit || isDeleting}
                                                className={actionStyle}
                                            >
                                                <Pencil size={16} />
                                            </button>
                                        )}

                                        {canDeleteTicket(ticket) && (
                                            <button
                                                type="button"
                                                title="Delete ticket"
                                                aria-label={`Delete ${ticket.title}`}
                                                onClick={() => onDelete?.(ticket)}
                                                disabled={!onDelete || isDeleting}
                                                className={`${actionStyle} hover:bg-rose-50 hover:text-rose-600 dark:hover:text-rose-400`}
                                            >
                                                {isDeleting ? (
                                                    <LoaderCircle
                                                        size={16}
                                                        className="animate-spin"
                                                    />
                                                ) : (
                                                    <Trash2 size={16} />
                                                )}
                                            </button>
                                        )}

                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>

            </table>
        </div>
    );
};

export default TicketTable;
