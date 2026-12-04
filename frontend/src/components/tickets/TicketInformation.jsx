
import {
    Tag,
    Flag,
    UserRound,
    Timer,
    RotateCcw,
    CircleCheck,
    LockKeyhole,
} from "lucide-react";

import PriorityBadge from "./PriorityBadge.jsx";

import { formatDateTime } from "../../utils/dateUtils.js";

// Display individual information card
const DetailItem = ({ icon: Icon, label, value }) => {
    return (
        <div className="min-w-0 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/5">

            <Icon
                size={19}
                className="mb-3 text-primary dark:text-violet-300"
            />

            <p className="text-xs text-slate-500 dark:text-slate-400">
                {label}
            </p>

            <div className="mt-2 wrap-break-word text-sm font-semibold text-slate-800 dark:text-white">
                {value}
            </div>

        </div>
    );
};

const TicketInformation = ({ ticket }) => {
    if (!ticket) {
        return null;
    }

    // Prepare ticket metadata
    const details = [
        {
            icon: Tag,
            label: "Category",
            value: ticket.category || "Not available",
        },
        {
            icon: Flag,
            label: "Priority",
            value: (
                <PriorityBadge
                    priority={ticket.priority}
                />
            ),
        },
        {
            icon: UserRound,
            label: "Assigned agent",
            value:
                ticket.assignedTo?.name ||
                (ticket.assignedTo
                    ? "Assigned"
                    : "Not assigned"),
        },
        {
            icon: Timer,
            label: "SLA deadline",
            value: formatDateTime(ticket.slaDeadline),
        },
        {
            icon: UserRound,
            label: "Created by",
            value:
                ticket.createdBy?.name ||
                "Not available",
        },
        {
            icon: RotateCcw,
            label: "Reopened",
            value: `${ticket.reopenCount || 0} ${
                ticket.reopenCount === 1
                    ? "time"
                    : "times"
            }`,
        },
        {
            icon: CircleCheck,
            label: "Resolved at",
            value: ticket.resolvedAt
                ? formatDateTime(ticket.resolvedAt)
                : "Not resolved",
        },
        {
            icon: LockKeyhole,
            label: "Closed at",
            value: ticket.closedAt
                ? formatDateTime(ticket.closedAt)
                : "Not closed",
        },
    ];

    return (
        <section
            aria-labelledby="ticket-information-heading"
            className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#211932] sm:p-6"
        >
            {/* Section heading */}
            <h3
                id="ticket-information-heading"
                className="font-display text-lg font-semibold text-slate-900 dark:text-white"
            >
                Ticket information
            </h3>

            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Details about your support request.
            </p>

            {/* Ticket description */}
            <div className="mt-5 border-t border-slate-100 pt-5 dark:border-white/10">
                <h4 className="text-sm font-semibold text-slate-800 dark:text-white">
                    Description
                </h4>

                <p className="mt-3 whitespace-pre-wrap wrap-break-word text-sm leading-7 text-slate-600 dark:text-slate-300">
                    {ticket.description ||
                        "No description provided."}
                </p>
            </div>

            {/* Ticket metadata */}
            <div className="mt-6 grid grid-cols-1 gap-3 min-[400px]:grid-cols-2 xl:grid-cols-4">
                {details.map((detail) => (
                    <DetailItem
                        key={detail.label}
                        icon={detail.icon}
                        label={detail.label}
                        value={detail.value}
                    />
                ))}
            </div>
        </section>
    );
};

export default TicketInformation;
