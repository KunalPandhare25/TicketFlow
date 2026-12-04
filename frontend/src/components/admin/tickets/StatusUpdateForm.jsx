
import { useState } from "react";

import {
    ArrowRight,
    LoaderCircle,
    LockKeyhole,
    CircleAlert,
    RefreshCw,
} from "lucide-react";

import StatusBadge from "../../tickets/StatusBadge.jsx";
import ConfirmDialog from "../../common/ConfirmDialog.jsx";

import {
    getAllowedStatusTransitions,
    getStatusActionLabel,
} from "../../../utils/adminUtils.js";

const StatusUpdateForm = ({
    ticket,
    updating = false,
    disabled = false,
    syncPending = false,
    error = "",
    onUpdate,
    onClearError,
}) => {
    const [confirmation, setConfirmation] =
        useState(null);

    const allowedStatuses =
        getAllowedStatusTransitions(
            ticket.status
        );

    const nextStatus =
        allowedStatuses[0] || "";

    const canUpdate =
        allowedStatuses.length > 0;

    const busy =
        updating ||
        disabled ||
        syncPending;

    // Open confirmation dialog
    const handleOpenConfirmation = () => {
        if (!canUpdate || busy) {
            return;
        }

        onClearError?.();

        setConfirmation({
            from: ticket.status,
            to: nextStatus,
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

    // Confirm status update
    const handleConfirm = async () => {
        if (!confirmation || busy) {
            return;
        }

        if (
            confirmation.from !== ticket.status ||
            confirmation.to !== nextStatus
        ) {
            setConfirmation(null);
            return;
        }

        const success = await onUpdate(
            confirmation.to
        );

        if (success) {
            setConfirmation(null);
        }
    };

    const confirmationOutdated =
        Boolean(confirmation) &&
        confirmation.from !== ticket.status &&
        !updating;

    return (
        <div className="space-y-4">

            {/* Current status */}
            <div className="rounded-xl bg-slate-50 p-3 dark:bg-white/5">
                <p className="mb-2 text-xs text-slate-500 dark:text-slate-400">
                    Current status
                </p>

                <StatusBadge status={ticket.status} />
            </div>

            {/* Synchronization warning */}
            {syncPending ? (
                <div className="flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
                    <RefreshCw
                        size={15}
                        className="mt-0.5 shrink-0"
                    />

                    Status saved. Refresh ticket
                    information before making
                    another update.
                </div>
            ) : canUpdate ? (
                <>
                    {/* Next permitted status */}
                    <div>
                        <p className="mb-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                            Next permitted status
                        </p>

                        <div className="flex min-h-11 items-center justify-between gap-2 rounded-xl border border-slate-200 px-3 py-2.5 dark:border-white/10">

                            <StatusBadge
                                status={nextStatus}
                            />

                            <ArrowRight
                                size={16}
                                className="shrink-0 text-slate-400"
                            />
                        </div>
                    </div>

                    {/* Update action */}
                    <button
                        type="button"
                        onClick={handleOpenConfirmation}
                        disabled={busy}
                        className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {updating ? (
                            <LoaderCircle
                                size={17}
                                className="animate-spin"
                            />
                        ) : (
                            <ArrowRight size={17} />
                        )}

                        {updating
                            ? "Updating status..."
                            : getStatusActionLabel(
                                nextStatus
                            )}
                    </button>
                </>
            ) : (
                /* Closed ticket state */
                <div className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs leading-6 text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400">
                    <LockKeyhole
                        size={15}
                        className="mt-1 shrink-0"
                    />

                    No further status transitions
                    are available for this ticket.
                </div>
            )}

            {/* Status update error */}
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
                title="Update ticket status"
                description={
                    confirmationOutdated
                        ? "The ticket status has changed. Close this dialog and review the latest status."
                        : `Are you sure you want to change this ticket from ${confirmation?.from || ""} to ${confirmation?.to || ""}?`
                }
                confirmText={
                    confirmationOutdated
                        ? "Review latest status"
                        : "Update status"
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

export default StatusUpdateForm;
