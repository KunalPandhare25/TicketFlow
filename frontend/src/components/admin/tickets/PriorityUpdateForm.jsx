
import { useState } from "react";

import {
    Flag,
    Timer,
    LoaderCircle,
    LockKeyhole,
    CircleAlert,
    RefreshCw,
    ArrowRight,
} from "lucide-react";

import PriorityBadge from "../../tickets/PriorityBadge.jsx";
import ConfirmDialog from "../../common/ConfirmDialog.jsx";

import {
    TICKET_PRIORITIES,
    SLA_HOURS,
} from "../../../config/ticketConfig.js";

import {
    canUpdateTicketPriority,
} from "../../../utils/adminUtils.js";

import {
    formatDateTime,
} from "../../../utils/dateUtils.js";

const PriorityUpdateForm = ({
    ticket,
    updating = false,
    disabled = false,
    syncPending = false,
    error = "",
    onUpdate,
    onClearError,
}) => {
    const [selection, setSelection] =
        useState(null);

    const [confirmation, setConfirmation] =
        useState(null);

    const selectedPriority =
        selection?.original === ticket.priority
            ? selection.value
            : ticket.priority;

    const canUpdate =
        canUpdateTicketPriority(ticket);

    const hasChanges =
        selectedPriority !== ticket.priority;

    const busy =
        updating ||
        disabled ||
        syncPending;

    const slaHours =
        SLA_HOURS[selectedPriority];

    // Preview the recalculated deadline
    const slaStart =
        ticket.slaStartedAt ||
        ticket.createdAt;

    const startTime = slaStart
        ? Date.parse(slaStart)
        : NaN;

    const estimatedDeadline =
        Number.isFinite(startTime) &&
        Number.isFinite(slaHours)
            ? new Date(
                startTime + slaHours * 60 * 60 * 1000
            )
            : null;

    // Handle priority selection
    const handlePriorityChange = (event) => {
        setSelection({
            original: ticket.priority,
            value: event.target.value,
        });

        onClearError?.();
    };

    // Open confirmation dialog
    const handleOpenConfirmation = () => {
        if (
            busy ||
            !canUpdate ||
            !hasChanges
        ) {
            return;
        }

        onClearError?.();

        setConfirmation({
            from: ticket.priority,
            to: selectedPriority,
            status: ticket.status,
        });
    };

    // Close confirmation dialog
    const handleCloseConfirmation = () => {
        if (updating) {
            return;
        }

        setConfirmation(null);
        onClearError?.();
    };

    const confirmationOutdated =
        Boolean(confirmation) &&
        (
            confirmation.from !== ticket.priority ||
            confirmation.status !== ticket.status ||
            !canUpdate
        ) &&
        !updating;

    // Confirm priority update
    const handleConfirm = async () => {
        if (
            !confirmation ||
            busy ||
            confirmationOutdated ||
            !canUpdate
        ) {
            return;
        }

        const success = await onUpdate(
            confirmation.to
        );

        if (success) {
            setConfirmation(null);
            setSelection(null);
        }
    };

    return (
        <div className="space-y-4">

            {/* Current priority */}
            <div className="rounded-xl bg-slate-50 p-3 dark:bg-white/5">
                <p className="mb-2 text-xs text-slate-500 dark:text-slate-400">
                    Current priority
                </p>

                <PriorityBadge
                    priority={ticket.priority}
                />
            </div>

            {/* Synchronization warning */}
            {syncPending ? (
                <div className="flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
                    <RefreshCw
                        size={15}
                        className="mt-0.5 shrink-0"
                    />

                    Priority saved. Refresh ticket
                    information before making another update.
                </div>
            ) : canUpdate ? (
                <>
                    {/* Priority selection */}
                    <label className="block">
                        <span className="mb-2 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                            Select new priority
                        </span>

                        <select
                            value={selectedPriority}
                            onChange={handlePriorityChange}
                            disabled={busy}
                            className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-violet-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:bg-[#211932] dark:text-white dark:focus:ring-violet-500/15"
                        >
                            {TICKET_PRIORITIES.map(
                                (priority) => (
                                    <option
                                        key={priority}
                                        value={priority}
                                    >
                                        {priority}
                                    </option>
                                )
                            )}
                        </select>
                    </label>

                    {/* SLA preview */}
                    <div className="rounded-xl border border-violet-100 bg-violet-50 p-4 dark:border-violet-500/15 dark:bg-violet-500/10">

                        <div className="flex items-center gap-2 text-xs font-semibold text-primary dark:text-violet-300">
                            <Timer size={16} />

                            {hasChanges
                                ? "New SLA target"
                                : "Current SLA target"}
                        </div>

                        <p className="mt-3 font-display text-2xl font-semibold text-primary dark:text-violet-300">
                            {slaHours == null
                                ? "—"
                                : `${slaHours} ${slaHours === 1
                                    ? "hour"
                                    : "hours"}`}
                        </p>

                        {hasChanges && (
                            <>
                                <p className="mt-3 text-xs font-medium text-slate-600 dark:text-slate-300">
                                    Estimated new deadline
                                </p>

                                <p className="mt-1 wrap-break-word text-sm font-semibold text-slate-800 dark:text-white">
                                    {formatDateTime(
                                        estimatedDeadline
                                    )}
                                </p>

                                <p className="mt-2 text-xs leading-5 text-slate-500 dark:text-slate-400">
                                    Calculated from the current SLA
                                    cycle start, not the update time.
                                </p>
                            </>
                        )}
                    </div>

                    {/* Priority comparison */}
                    {hasChanges && (
                        <div className="flex flex-wrap items-center gap-2">
                            <PriorityBadge
                                priority={ticket.priority}
                            />

                            <ArrowRight
                                size={15}
                                className="text-slate-400"
                            />

                            <PriorityBadge
                                priority={selectedPriority}
                            />
                        </div>
                    )}

                    {/* Update action */}
                    <button
                        type="button"
                        onClick={handleOpenConfirmation}
                        disabled={busy || !hasChanges}
                        className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {updating ? (
                            <LoaderCircle
                                size={17}
                                className="animate-spin"
                            />
                        ) : (
                            <Flag size={17} />
                        )}

                        {updating
                            ? "Updating priority..."
                            : "Update priority"}
                    </button>
                </>
            ) : (
                /* Completed ticket state */
                <div className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs leading-6 text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400">
                    <LockKeyhole
                        size={15}
                        className="mt-1 shrink-0"
                    />

                    Priority cannot be changed for
                    Resolved or Closed tickets.
                </div>
            )}

            {/* Priority update error */}
            {error && !confirmation && (
                <div
                    role="alert"
                    className="flex items-start gap-2 rounded-lg bg-rose-50 p-3 text-xs leading-5 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300"
                >
                    <CircleAlert
                        size={15}
                        className="shrink-0"
                    />

                    {error}
                </div>
            )}

            {/* Update confirmation */}
            <ConfirmDialog
                open={Boolean(confirmation)}
                title="Update ticket priority"
                description={
                    confirmationOutdated
                        ? "The ticket has changed. Close this dialog and review the latest information."
                        : `Are you sure you want to change the priority from ${confirmation?.from || ""} to ${confirmation?.to || ""}? The SLA deadline will be recalculated.`
                }
                confirmText={
                    confirmationOutdated
                        ? "Review latest information"
                        : "Update priority"
                }
                cancelText="Cancel"
                variant="primary"
                loading={updating}
                error={error}
                onConfirm={
                    confirmationOutdated
                        ? handleCloseConfirmation
                        : handleConfirm
                }
                onClose={handleCloseConfirmation}
            />

        </div>
    );
};

export default PriorityUpdateForm;
