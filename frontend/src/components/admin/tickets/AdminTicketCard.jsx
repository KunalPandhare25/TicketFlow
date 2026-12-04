
import {
    Ticket,
    UserRound,
    Headset,
    Tag,
    CalendarClock,
    CalendarDays,
    TriangleAlert,
    ArrowUpRight,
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

const CardDetail = ({
    icon: Icon,
    label,
    value,
}) => (
    <div className="min-w-0 rounded-xl bg-slate-50 p-3 dark:bg-white/5">
        <div className="flex items-center gap-1.5">
            <Icon
                size={14}
                className="shrink-0 text-slate-400"
            />

            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {label}
            </p>
        </div>

        <p className="mt-2 wrap-break-word text-xs font-semibold leading-5 text-slate-700 dark:text-slate-200">
            {value}
        </p>
    </div>
);

const AdminTicketCard = ({
    ticket,
    onView,
}) => {
    const details = [
        {
            icon: UserRound,
            label: "Created by",
            value: getTicketCreatorName(ticket),
        },
        {
            icon: Headset,
            label: "Assigned agent",
            value: getAssignedAgentName(ticket),
        },
        {
            icon: Tag,
            label: "Category",
            value: ticket.category || "—",
        },
        {
            icon: CalendarClock,
            label: "SLA deadline",
            value: ticket.slaDeadline
                ? formatDateTime(ticket.slaDeadline)
                : "No deadline",
        },
    ];

    return (
        <article className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-white/10 dark:bg-[#211932] sm:p-5">

            {/* Ticket heading */}
            <div className="flex min-w-0 items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-primary dark:bg-violet-500/15 dark:text-violet-300">
                    <Ticket size={23} />
                </div>

                <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-slate-400">
                        {ticket.ticketId}
                    </p>

                    <h4 className="mt-1 wrap-break-word text-base font-semibold leading-6 text-slate-900 dark:text-white">
                        {ticket.title}
                    </h4>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                        <StatusBadge
                            status={ticket.status}
                        />

                        <PriorityBadge
                            priority={ticket.priority}
                        />
                    </div>
                </div>
            </div>

            {/* Escalation indicator */}
            {ticket.isEscalated && (
                <div className="mt-4 flex items-center gap-2 rounded-lg border border-rose-100 bg-rose-50 p-3 text-xs font-semibold text-rose-600 dark:border-rose-500/10 dark:bg-rose-500/10 dark:text-rose-300">
                    <TriangleAlert size={16} />
                    SLA escalation recorded
                </div>
            )}

            {/* Ticket metadata */}
            <div className="mt-4 grid grid-cols-2 gap-2">
                {details.map((detail) => (
                    <CardDetail
                        key={detail.label}
                        {...detail}
                    />
                ))}
            </div>

            {/* Ticket footer */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-white/10">

                <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                    <CalendarDays
                        size={14}
                        className="shrink-0"
                    />

                    {formatDateTime(ticket.createdAt)}
                </div>

                <button
                    type="button"
                    onClick={() => onView?.(ticket)}
                    disabled={
                        !onView ||
                        !ticket._id
                    }
                    className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-40"
                >
                    Manage ticket
                    <ArrowUpRight size={15} />
                </button>

            </div>

        </article>
    );
};

export default AdminTicketCard;
