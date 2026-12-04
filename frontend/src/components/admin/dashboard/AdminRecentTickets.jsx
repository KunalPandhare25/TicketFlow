
import {
    Ticket,
    ArrowRight,
    Eye,
    Inbox,
    CircleAlert,
} from "lucide-react";

import { Link } from "react-router-dom";

import StatusBadge from "../../tickets/StatusBadge.jsx";
import PriorityBadge from "../../tickets/PriorityBadge.jsx";

import {
    getAssignedAgentName,
    getTicketCreatorName,
} from "../../../utils/adminUtils.js";

import {
    formatDateTime,
} from "../../../utils/dateUtils.js";

// View ticket link
const TicketView = ({ ticket }) => (
    <Link
        to={`/admin/tickets/${ticket._id}`}
        title="View ticket"
        aria-label={`View ${ticket.title}`}
        className="inline-flex min-h-9 items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-primary transition-colors hover:bg-violet-50 dark:border-white/10 dark:text-violet-300 dark:hover:bg-white/5"
    >
        <Eye size={15} />
        View
    </Link>
);

const AdminRecentTickets = ({
    tickets = [],
    available = true,
    error = "",
    ticketsEnabled = false,
    detailsEnabled = false,
}) => {
    return (
        <section className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#211932] sm:p-6">

            {/* Section heading */}
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex min-w-0 items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-primary dark:bg-violet-500/15 dark:text-violet-300">
                        <Ticket size={23} />
                    </div>

                    <div>
                        <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                            Recent tickets
                        </h3>

                        <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                            Latest support requests from your users.
                        </p>
                    </div>
                </div>

                {ticketsEnabled && (
                    <Link
                        to="/admin/tickets"
                        className="inline-flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-semibold text-primary transition-colors hover:bg-violet-50 dark:text-violet-300 dark:hover:bg-white/5"
                    >
                        View all tickets
                        <ArrowRight size={16} />
                    </Link>
                )}
            </div>

            {/* Retrieval warning */}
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

            {tickets.length === 0 ? (
                <div className="mt-5 flex min-h-48 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 p-6 text-center dark:border-white/10">

                    <Inbox
                        size={32}
                        className="text-slate-400"
                    />

                    <p className="mt-4 text-sm font-semibold text-slate-800 dark:text-white">
                        {available && !error
                            ? "No tickets found"
                            : "Recent tickets unavailable"}
                    </p>

                    <p className="mt-2 text-xs leading-6 text-slate-500 dark:text-slate-400">
                        {available && !error
                            ? "New support requests will appear here."
                            : "Refresh the dashboard to retrieve ticket records."}
                    </p>

                </div>
            ) : (
                <>
                    {/* Desktop table */}
                    <div className="mt-6 hidden overflow-x-auto xl:block">

                        <table className="w-full min-w-[800px] text-left text-sm">

                            <thead className="border-y border-slate-100 bg-slate-50 text-xs text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400">
                                <tr>
                                    <th className="px-4 py-3 font-medium">
                                        Ticket
                                    </th>

                                    <th className="px-4 py-3 font-medium">
                                        Created by
                                    </th>

                                    <th className="px-4 py-3 font-medium">
                                        Priority
                                    </th>

                                    <th className="px-4 py-3 font-medium">
                                        Status
                                    </th>

                                    <th className="px-4 py-3 font-medium">
                                        Assigned agent
                                    </th>

                                    {detailsEnabled && (
                                        <th className="px-4 py-3 text-right font-medium">
                                            Action
                                        </th>
                                    )}
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100 dark:divide-white/10">

                                {tickets.map((ticket) => (
                                    <tr
                                        key={ticket._id}
                                        className="transition-colors hover:bg-slate-50/70 dark:hover:bg-white/5"
                                    >
                                        <td className="max-w-64 px-4 py-4">
                                            <p className="wrap-break-word font-semibold text-slate-800 dark:text-white">
                                                {ticket.title}
                                            </p>

                                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                                {ticket.ticketId}
                                            </p>

                                            <p className="mt-1 text-[11px] text-slate-400">
                                                {formatDateTime(
                                                    ticket.createdAt
                                                )}
                                            </p>
                                        </td>

                                        <td className="px-4 py-4 text-xs text-slate-600 dark:text-slate-300">
                                            {getTicketCreatorName(
                                                ticket
                                            )}
                                        </td>

                                        <td className="px-4 py-4">
                                            <PriorityBadge
                                                priority={ticket.priority}
                                            />
                                        </td>

                                        <td className="px-4 py-4">
                                            <StatusBadge
                                                status={ticket.status}
                                            />
                                        </td>

                                        <td className="px-4 py-4 text-xs text-slate-600 dark:text-slate-300">
                                            {getAssignedAgentName(
                                                ticket
                                            )}
                                        </td>

                                        {detailsEnabled && (
                                            <td className="px-4 py-4 text-right">
                                                <TicketView
                                                    ticket={ticket}
                                                />
                                            </td>
                                        )}

                                    </tr>
                                ))}

                            </tbody>

                        </table>

                    </div>

                    {/* Mobile and tablet cards */}
                    <div className="mt-5 space-y-3 xl:hidden">

                        {tickets.map((ticket) => (
                            <article
                                key={ticket._id}
                                className="rounded-xl border border-slate-200/80 p-4 dark:border-white/10"
                            >

                                <div className="flex min-w-0 items-start gap-3">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-primary dark:bg-violet-500/15 dark:text-violet-300">
                                        <Ticket size={20} />
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <p className="text-xs text-slate-400">
                                            {ticket.ticketId}
                                        </p>

                                        <h4 className="mt-1 wrap-break-word text-sm font-semibold leading-6 text-slate-800 dark:text-white">
                                            {ticket.title}
                                        </h4>

                                        <div className="mt-2 flex flex-wrap gap-2">
                                            <StatusBadge
                                                status={ticket.status}
                                            />

                                            <PriorityBadge
                                                priority={ticket.priority}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 min-[400px]:grid-cols-2 dark:border-white/10">

                                    <div>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">
                                            Created by
                                        </p>

                                        <p className="mt-1 wrap-break-word text-sm font-medium text-slate-700 dark:text-slate-200">
                                            {getTicketCreatorName(
                                                ticket
                                            )}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">
                                            Assigned agent
                                        </p>

                                        <p className="mt-1 wrap-break-word text-sm font-medium text-slate-700 dark:text-slate-200">
                                            {getAssignedAgentName(
                                                ticket
                                            )}
                                        </p>
                                    </div>

                                </div>

                                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                                    <span className="text-xs text-slate-500 dark:text-slate-400">
                                        {formatDateTime(
                                            ticket.createdAt
                                        )}
                                    </span>

                                    {detailsEnabled && (
                                        <TicketView
                                            ticket={ticket}
                                        />
                                    )}
                                </div>

                            </article>
                        ))}

                    </div>
                </>
            )}

        </section>
    );
};

export default AdminRecentTickets;
