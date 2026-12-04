
import { Link } from "react-router-dom";

import {
    Ticket,
    Inbox,
    Plus,
    ArrowUpRight,
    ChevronRight,
} from "lucide-react";

import useAuth from "../../hooks/useAuth.js";

import { getNavigation } from "../../config/navigation.js";
import { formatDashboardDate } from "../../utils/dashboardUtils.js";

import StatusBadge from "../tickets/StatusBadge.jsx";
import PriorityBadge from "../tickets/PriorityBadge.jsx";

const RecentTickets = ({
    tickets = [],
    detailsEnabled = false,
}) => {
    const { user } = useAuth();

    const navigation = getNavigation(user?.role);

    const myTicketsEnabled = navigation.some(
        (item) =>
            item.path === "/tickets" &&
            item.enabled
    );

    const createTicketEnabled = navigation.some(
        (item) =>
            item.path === "/tickets/create" &&
            item.enabled
    );

    const actionStyle =
        "inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-colors hover:text-violet-800 dark:text-violet-300 dark:hover:text-violet-200";

    const createButtonStyle =
        "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50";

    return (
        <section
            aria-labelledby="recent-tickets-heading"
            className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6 dark:border-white/10 dark:bg-[#211932]"
        >
            {/* Section heading */}
            <div className="flex items-start justify-between gap-3">
                <div>
                    <h2
                        id="recent-tickets-heading"
                        className="font-display text-lg font-semibold text-slate-900 dark:text-white"
                    >
                        Recent tickets
                    </h2>

                    <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                        Your latest support requests
                    </p>
                </div>

                {myTicketsEnabled ? (
                    <Link
                        to="/tickets"
                        className={actionStyle}
                    >
                        View all
                        <ArrowUpRight size={16} />
                    </Link>
                ) : (
                    <button
                        type="button"
                        disabled
                        title="Ticket management coming soon"
                        className={`${actionStyle} cursor-not-allowed opacity-40`}
                    >
                        View all
                        <ArrowUpRight size={16} />
                    </button>
                )}
            </div>

            {/* Empty state */}
            {tickets.length === 0 ? (
                <div className="flex min-h-64 flex-col items-center justify-center px-4 py-8 text-center">

                    <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-100 text-primary dark:bg-violet-500/15 dark:text-violet-300">
                        <Inbox
                            size={30}
                            strokeWidth={1.6}
                        />
                    </div>

                    <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                        No tickets yet
                    </h3>

                    <p className="mt-2 max-w-xs text-sm leading-6 text-slate-500 dark:text-slate-400">
                        Create your first support request to
                        start tracking its progress here.
                    </p>

                    <div className="mt-5">
                        {createTicketEnabled ? (
                            <Link
                                to="/tickets/create"
                                className={createButtonStyle}
                            >
                                <Plus size={17} />
                                Create ticket
                            </Link>
                        ) : (
                            <button
                                type="button"
                                disabled
                                title="Ticket creation coming soon"
                                className={createButtonStyle}
                            >
                                <Plus size={17} />
                                Create ticket
                            </button>
                        )}
                    </div>

                </div>
            ) : (
                <div className="mt-6">

                    {/* Desktop table */}
                    <div className="hidden overflow-x-auto lg:block">
                        <table className="w-full min-w-160 text-left">

                            <thead>
                                <tr className="border-b border-slate-100 text-xs font-medium text-slate-500 dark:border-white/10 dark:text-slate-400">
                                    <th className="pb-3 pr-4 font-medium">
                                        Ticket
                                    </th>

                                    <th className="pb-3 pr-4 font-medium">
                                        Status
                                    </th>

                                    <th className="pb-3 pr-4 font-medium">
                                        Priority
                                    </th>

                                    <th className="pb-3 pr-4 font-medium">
                                        Created
                                    </th>

                                    <th className="pb-3 text-right font-medium">
                                        Action
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100 dark:divide-white/10">
                                {tickets.map((ticket) => (
                                    <tr
                                        key={ticket._id}
                                        className="transition-colors hover:bg-slate-50/80 dark:hover:bg-white/5"
                                    >
                                        <td className="py-4 pr-4">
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

                                        <td className="py-4 pr-4">
                                            <StatusBadge
                                                status={ticket.status}
                                            />
                                        </td>

                                        <td className="py-4 pr-4">
                                            <PriorityBadge
                                                priority={ticket.priority}
                                            />
                                        </td>

                                        <td className="whitespace-nowrap py-4 pr-4 text-xs text-slate-500 dark:text-slate-400">
                                            {formatDashboardDate(
                                                ticket.createdAt
                                            )}
                                        </td>

                                        <td className="py-4 text-right">
                                            {detailsEnabled && ticket._id ? (
                                                <Link
                                                    to={`/tickets/${ticket._id}`}
                                                    aria-label={`View ${ticket.title}`}
                                                    title="View ticket"
                                                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-violet-50 hover:text-primary dark:text-violet-300 dark:hover:bg-white/10"
                                                >
                                                    <ChevronRight size={19} />
                                                </Link>
                                            ) : (
                                                <button
                                                    type="button"
                                                    disabled
                                                    title="Ticket details coming soon"
                                                    aria-label="Ticket details coming soon"
                                                    className="inline-flex h-9 w-9 cursor-not-allowed items-center justify-center rounded-lg text-slate-400 opacity-40"
                                                >
                                                    <ChevronRight size={19} />
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>

                        </table>
                    </div>

                    {/* Mobile and tablet list */}
                    <div className="space-y-3 lg:hidden">
                        {tickets.map((ticket) => (
                            <article
                                key={ticket._id}
                                className="rounded-xl border border-slate-100 p-4 dark:border-white/10"
                            >
                                <div className="flex items-start gap-3">

                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-primary dark:bg-violet-500/15 dark:text-violet-300">
                                        <Ticket size={19} />
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <p className="text-[11px] font-medium text-slate-400">
                                            {ticket.ticketId}
                                        </p>

                                        <h3 className="mt-1 wrap-break-word text-sm font-semibold leading-5 text-slate-800 dark:text-white">
                                            {ticket.title}
                                        </h3>

                                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                            {ticket.category}
                                        </p>
                                    </div>

                                    {detailsEnabled && ticket._id ? (
                                        <Link
                                            to={`/tickets/${ticket._id}`}
                                            aria-label={`View ${ticket.title}`}
                                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-primary dark:text-violet-300"
                                        >
                                            <ChevronRight size={19} />
                                        </Link>
                                    ) : (
                                        <ChevronRight
                                            size={19}
                                            aria-hidden="true"
                                            className="mt-2 shrink-0 text-slate-300"
                                        />
                                    )}

                                </div>

                                <div className="mt-4 flex flex-wrap items-center gap-2">
                                    <StatusBadge
                                        status={ticket.status}
                                    />

                                    <PriorityBadge
                                        priority={ticket.priority}
                                    />
                                </div>

                                <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                                    Created{" "}
                                    {formatDashboardDate(
                                        ticket.createdAt
                                    )}
                                </p>
                            </article>
                        ))}
                    </div>

                    {/* Ticket count */}
                    <p className="mt-4 border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-white/10 dark:text-slate-400">
                        Showing {tickets.length} most recent{" "}
                        {tickets.length === 1
                            ? "ticket"
                            : "tickets"}
                    </p>

                </div>
            )}
        </section>
    );
};

export default RecentTickets;
