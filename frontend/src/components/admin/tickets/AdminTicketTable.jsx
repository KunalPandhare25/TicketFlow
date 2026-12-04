
import {
    Ticket,
    ArrowUpRight,
    TriangleAlert,
} from "lucide-react";

import StatusBadge from "../../tickets/StatusBadge.jsx";
import PriorityBadge from "../../tickets/PriorityBadge.jsx";

import {
    getTicketCreatorName,
    getAssignedAgentName,
} from "../../../utils/adminUtils.js";

import {
    formatDateTime,
} from "../../../utils/dateUtils.js";

const AdminTicketTable = ({
    tickets = [],
    onView,
}) => {
    const columns = [
        "Ticket",
        "Created by",
        "Category",
        "Priority",
        "Status",
        "Assigned agent",
        "SLA deadline",
        "Action",
    ];

    return (
        <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[1100px] text-left text-sm">

                {/* Table heading */}
                <thead className="border-y border-slate-100 bg-slate-50 dark:border-white/10 dark:bg-white/5">
                    <tr>
                        {columns.map((column) => (
                            <th
                                key={column}
                                scope="col"
                                className={`whitespace-nowrap px-4 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 ${
                                    column === "Action"
                                        ? "text-right"
                                        : ""
                                }`}
                            >
                                {column}
                            </th>
                        ))}
                    </tr>
                </thead>

                {/* Ticket records */}
                <tbody className="divide-y divide-slate-100 dark:divide-white/10">
                    {tickets.map((ticket) => (
                        <tr
                            key={ticket._id}
                            className="transition-colors hover:bg-slate-50/80 dark:hover:bg-white/5"
                        >
                            <td className="min-w-56 max-w-72 px-4 py-5">
                                <div className="flex items-start gap-3">
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-100 text-primary dark:bg-violet-500/15 dark:text-violet-300">
                                        <Ticket size={17} />
                                    </div>

                                    <div className="min-w-0">
                                        <p className="text-[11px] font-medium text-slate-400">
                                            {ticket.ticketId}
                                        </p>

                                        <p className="mt-1 wrap-break-word text-sm font-semibold leading-5 text-slate-800 dark:text-white">
                                            {ticket.title}
                                        </p>

                                        <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                                            {formatDateTime(
                                                ticket.createdAt
                                            )}
                                        </p>
                                    </div>
                                </div>
                            </td>

                            {/* Ticket creator */}
                            <td className="max-w-48 px-4 py-5">
                                <p className="wrap-break-word text-xs font-medium text-slate-700 dark:text-slate-200">
                                    {getTicketCreatorName(ticket)}
                                </p>

                                {ticket.createdBy?.email && (
                                    <p className="mt-1 wrap-break-word text-[11px] text-slate-500 dark:text-slate-400">
                                        {ticket.createdBy.email}
                                    </p>
                                )}
                            </td>

                            {/* Ticket category */}
                            <td className="px-4 py-5 text-xs text-slate-600 dark:text-slate-300">
                                {ticket.category || "—"}
                            </td>

                            {/* Ticket priority */}
                            <td className="px-4 py-5">
                                <PriorityBadge
                                    priority={ticket.priority}
                                />
                            </td>

                            {/* Ticket status */}
                            <td className="px-4 py-5">
                                <StatusBadge
                                    status={ticket.status}
                                />

                                {ticket.isEscalated && (
                                    <span className="mt-2 flex items-center gap-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                                        <TriangleAlert size={13} />
                                        Escalated
                                    </span>
                                )}
                            </td>

                            {/* Assigned support agent */}
                            <td className="max-w-40 px-4 py-5">
                                <span
                                    className={`wrap-break-word text-xs ${
                                        ticket.assignedTo
                                            ? "font-medium text-slate-700 dark:text-slate-200"
                                            : "text-slate-400"
                                    }`}
                                >
                                    {getAssignedAgentName(ticket)}
                                </span>
                            </td>

                            {/* SLA deadline */}
                            <td className="min-w-32 px-4 py-5 text-xs leading-5 text-slate-500 dark:text-slate-400">
                                {ticket.slaDeadline
                                    ? formatDateTime(
                                        ticket.slaDeadline
                                    )
                                    : "No deadline"}
                            </td>

                            {/* Management action */}
                            <td className="px-4 py-5 text-right">
                                <button
                                    type="button"
                                    onClick={() =>
                                        onView?.(ticket)
                                    }
                                    disabled={
                                        !onView ||
                                        !ticket._id
                                    }
                                    title={
                                        onView
                                            ? "Manage ticket"
                                            : "Ticket details unavailable"
                                    }
                                    aria-label={`Manage ${ticket.title}`}
                                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-primary transition-colors hover:border-violet-300 hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:text-violet-300 dark:hover:bg-white/5"
                                >
                                    Manage
                                    <ArrowUpRight size={15} />
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>

            </table>
        </div>
    );
};

export default AdminTicketTable;
