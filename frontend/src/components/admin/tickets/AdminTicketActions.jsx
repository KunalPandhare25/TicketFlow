
import {
    Settings2,
    ListChecks,
    Flag,
    Headset,
} from "lucide-react";

import useAdminTicketActions from "../../../hooks/useAdminTicketActions.js";

import StatusUpdateForm from "./StatusUpdateForm.jsx";
import PriorityUpdateForm from "./PriorityUpdateForm.jsx";
import AgentAssignmentForm from "./AgentAssignmentForm.jsx";

const ManagementItem = ({
    icon: Icon,
    title,
    children,
}) => (
    <div className="flex min-w-0 flex-col rounded-xl border border-slate-200/80 bg-slate-50/40 p-4 dark:border-white/10 dark:bg-white/2">

        <div className="flex items-center gap-2.5 border-b border-slate-200/70 pb-3 dark:border-white/10">

            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-100 text-primary dark:bg-violet-500/15 dark:text-violet-300">
                <Icon size={18} strokeWidth={1.8} />
            </div>

            <h4 className="min-w-0 text-sm font-semibold text-slate-800 dark:text-white">
                {title}
            </h4>

        </div>

        <div className="mt-4 min-w-0 flex-1">
            {children}
        </div>

    </div>
);

const AdminTicketActions = ({
    ticket,
    onUpdated,
    refreshing = false,
}) => {
    const {
        updatingStatus,
        updatingPriority,
        assigningAgent,

        isUpdating,
        syncPending,

        statusSyncPending,
        prioritySyncPending,
        assignmentSyncPending,

        statusError,
        priorityError,
        assignmentError,

        changeTicketStatus,
        changeTicketPriority,
        changeAssignedAgent,

        clearStatusError,
        clearPriorityError,
        clearAssignmentError,
    } = useAdminTicketActions(
        ticket,
        onUpdated
    );

    if (!ticket) {
        return null;
    }

    const busy =
        refreshing ||
        isUpdating ||
        syncPending;

    const ticketKey =
        `${ticket._id}:${ticket.reopenCount || 0}`;

    return (
        <section className="@container min-w-0 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5 dark:border-white/10 dark:bg-[#211932]">

            {/* Management heading */}
            <div className="flex items-center gap-3">

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-primary dark:bg-violet-500/15 dark:text-violet-300">
                    <Settings2 size={21} strokeWidth={1.8} />
                </div>

                <div className="min-w-0">

                    <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                        Ticket management
                    </h3>

                    <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                        Manage status, priority and assignment.
                    </p>

                </div>

            </div>

            {/* Responsive management controls */}
            <div className="mt-5 grid min-w-0 grid-cols-1 gap-3 @min-[580px]:grid-cols-2 @min-[900px]:grid-cols-3">

                {/* Status management */}
                <ManagementItem
                    icon={ListChecks}
                    title="Ticket status"
                >
                    <StatusUpdateForm
                        key={`status:${ticketKey}`}
                        ticket={ticket}
                        updating={updatingStatus}
                        disabled={busy}
                        syncPending={statusSyncPending}
                        error={statusError}
                        onUpdate={changeTicketStatus}
                        onClearError={clearStatusError}
                    />
                </ManagementItem>

                {/* Priority management */}
                <ManagementItem
                    icon={Flag}
                    title="Ticket priority"
                >
                    <PriorityUpdateForm
                        key={`priority:${ticketKey}`}
                        ticket={ticket}
                        updating={updatingPriority}
                        disabled={busy}
                        syncPending={prioritySyncPending}
                        error={priorityError}
                        onUpdate={changeTicketPriority}
                        onClearError={clearPriorityError}
                    />
                </ManagementItem>

                {/* Agent assignment */}
                <ManagementItem
                    icon={Headset}
                    title="Support agent"
                >
                    <AgentAssignmentForm
                        key={`assignment:${ticketKey}`}
                        ticket={ticket}
                        updating={assigningAgent}
                        disabled={busy}
                        syncPending={assignmentSyncPending}
                        error={assignmentError}
                        onUpdate={changeAssignedAgent}
                        onClearError={clearAssignmentError}
                    />
                </ManagementItem>

            </div>

        </section>
    );
};

export default AdminTicketActions;
