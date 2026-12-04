
import { useState } from "react";

import {
    UserRound,
    UserCheck,
    Headset,
    LoaderCircle,
    LockKeyhole,
    CircleAlert,
    RefreshCw,
} from "lucide-react";

import useAuth from "../../../hooks/useAuth.js";
import useSupportAgents from "../../../hooks/useSupportAgents.js";

import ConfirmDialog from "../../common/ConfirmDialog.jsx";

import {
    canAssignTicket,
    getAssignedAgentId,
    getAssignedAgentName,
} from "../../../utils/adminUtils.js";

const AgentAssignmentForm = ({
    ticket,
    updating = false,
    disabled = false,
    syncPending = false,
    error = "",
    onUpdate,
    onClearError,
}) => {
    const { user } = useAuth();

    const canAssign = canAssignTicket(ticket);

    const {
        agents,
        loading,
        error: agentsError,
        refreshAgents,
    } = useSupportAgents({
        enabled: canAssign,
    });

    const [selection, setSelection] =
        useState(null);

    const [confirmation, setConfirmation] =
        useState(null);

    const currentAgentId =
        getAssignedAgentId(ticket) || "";

    const selectedAgentId =
        selection?.original === currentAgentId
            ? selection.value
            : currentAgentId;

    const selectedAgent = agents.find(
        (agent) =>
            agent._id === selectedAgentId
    );

    const currentAgentName =
        getAssignedAgentName(ticket);

    const hasChanges = Boolean(
        selectedAgent &&
        selectedAgentId !== currentAgentId
    );

    const busy =
        updating ||
        disabled ||
        syncPending;

    const ownAgent = agents.find(
        (agent) =>
            agent._id === user?.id
    );

    // Select an eligible administrator
    const handleSelectAgent = (adminId) => {
        setSelection({
            original: currentAgentId,
            value: adminId,
        });

        onClearError?.();
    };

    // Open assignment confirmation
    const handleOpenConfirmation = () => {
        if (
            busy ||
            loading ||
            !canAssign ||
            !hasChanges
        ) {
            return;
        }

        onClearError?.();

        setConfirmation({
            from: currentAgentId,
            to: selectedAgentId,
            name: selectedAgent.name,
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
            confirmation.from !== currentAgentId ||
            confirmation.status !== ticket.status ||
            !canAssign
        ) &&
        !updating;

    const confirmedAgentAvailable =
        agents.some(
            (agent) =>
                agent._id === confirmation?.to
        );

    // Confirm agent assignment
    const handleConfirm = async () => {
        if (
            !confirmation ||
            busy ||
            loading ||
            confirmationOutdated ||
            !canAssign ||
            !confirmedAgentAvailable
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

            {/* Currently assigned agent */}
            <div className="rounded-xl bg-slate-50 p-3 dark:bg-white/5">
                <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">
                    Currently assigned agent
                </p>

                <div className="flex min-w-0 items-center gap-3">

                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-primary dark:bg-violet-500/15 dark:text-violet-300">
                        <UserRound size={20} />
                    </div>

                    <div className="min-w-0 flex-1">
                        <p className="wrap-break-word text-sm font-semibold text-slate-800 dark:text-white">
                            {currentAgentName}
                        </p>

                        <p className="mt-1 wrap-break-word text-xs text-slate-500 dark:text-slate-400">
                            {ticket.assignedTo?.email ||
                                (currentAgentId
                                    ? "Assigned administrator"
                                    : "No agent assigned yet")}
                        </p>
                    </div>

                </div>
            </div>

            {/* Synchronization warning */}
            {syncPending ? (
                <div className="flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
                    <RefreshCw
                        size={15}
                        className="mt-0.5 shrink-0"
                    />

                    Assignment saved. Refresh the ticket
                    before making another update.
                </div>
            ) : !canAssign ? (
                /* Completed ticket restriction */
                <div className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs leading-6 text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400">
                    <LockKeyhole
                        size={15}
                        className="mt-1 shrink-0"
                    />

                    Support agents cannot be changed for
                    Resolved or Closed tickets.
                </div>
            ) : loading ? (
                /* Agent loading state */
                <div
                    role="status"
                    className="flex items-center gap-2 rounded-xl bg-slate-50 p-4 text-xs text-slate-500 dark:bg-white/5 dark:text-slate-400"
                >
                    <LoaderCircle
                        size={18}
                        className="animate-spin text-primary"
                    />

                    Loading support agents...
                </div>
            ) : agentsError ? (
                /* Agent retrieval error */
                <div
                    role="alert"
                    className="space-y-3 rounded-xl bg-rose-50 p-3 dark:bg-rose-500/10"
                >
                    <div className="flex items-start gap-2 text-xs leading-5 text-rose-600 dark:text-rose-300">
                        <CircleAlert
                            size={16}
                            className="shrink-0"
                        />

                        {agentsError}
                    </div>

                    <button
                        type="button"
                        onClick={refreshAgents}
                        disabled={busy}
                        className="inline-flex items-center gap-2 text-xs font-semibold text-primary disabled:opacity-50 dark:text-violet-300"
                    >
                        <RefreshCw size={14} />
                        Try again
                    </button>
                </div>
            ) : agents.length === 0 ? (
                /* Empty agent directory */
                <div className="space-y-3 rounded-xl bg-slate-50 p-4 text-xs text-slate-500 dark:bg-white/5 dark:text-slate-400">
                    <p>
                        No eligible support agents found.
                    </p>

                    <button
                        type="button"
                        onClick={refreshAgents}
                        disabled={busy}
                        className="font-semibold text-primary disabled:opacity-50 dark:text-violet-300"
                    >
                        Refresh agents
                    </button>
                </div>
            ) : (
                <>
                    {/* Agent selection */}
                    <label className="block">
                        <span className="mb-2 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                            Select support agent
                        </span>

                        <select
                            value={selectedAgentId}
                            disabled={busy}
                            onChange={(event) =>
                                handleSelectAgent(
                                    event.target.value
                                )
                            }
                            className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-primary focus:ring-2 focus:ring-violet-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:bg-[#211932] dark:text-white"
                        >
                            <option value="">
                                Choose an administrator
                            </option>

                            {currentAgentId &&
                                !agents.some(
                                    (agent) =>
                                        agent._id === currentAgentId
                                ) && (
                                    <option
                                        value={currentAgentId}
                                        disabled
                                    >
                                        {currentAgentName} (Unavailable)
                                    </option>
                                )}

                            {agents.map((agent) => (
                                <option
                                    key={agent._id}
                                    value={agent._id}
                                >
                                    {agent.name}
                                    {agent._id === user?.id
                                        ? " (You)"
                                        : ""}
                                </option>
                            ))}
                        </select>
                    </label>

                    {/* Assign to current administrator */}
                    {ownAgent && (
                        <button
                            type="button"
                            disabled={
                                busy ||
                                selectedAgentId === ownAgent._id
                            }
                            onClick={() =>
                                handleSelectAgent(
                                    ownAgent._id
                                )
                            }
                            className="inline-flex min-h-9 w-full items-center justify-center gap-2 rounded-lg border border-violet-200 px-3 py-2 text-xs font-semibold text-primary hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-violet-500/20 dark:text-violet-300 dark:hover:bg-violet-500/10"
                        >
                            <UserCheck size={16} />
                            Select myself
                        </button>
                    )}

                    {/* Selected agent preview */}
                    {selectedAgent && hasChanges && (
                        <div className="rounded-xl border border-violet-100 bg-violet-50 p-3 dark:border-violet-500/15 dark:bg-violet-500/10">

                            <p className="text-xs font-semibold text-primary dark:text-violet-300">
                                Selected agent
                            </p>

                            <p className="mt-2 wrap-break-word text-sm font-semibold text-slate-800 dark:text-white">
                                {selectedAgent.name}
                            </p>

                            <p className="mt-1 wrap-break-word text-xs text-slate-500 dark:text-slate-400">
                                {selectedAgent.email}
                            </p>

                        </div>
                    )}

                    {/* Assignment button */}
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
                            <Headset size={17} />
                        )}

                        {updating
                            ? "Assigning agent..."
                            : currentAgentId
                                ? "Reassign agent"
                                : "Assign support agent"}
                    </button>

                </>
            )}

            {/* Assignment error */}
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

            {/* Assignment confirmation */}
            <ConfirmDialog
                open={Boolean(confirmation)}
                title={
                    currentAgentId
                        ? "Reassign support agent"
                        : "Assign support agent"
                }
                description={
                    confirmationOutdated ||
                    (!confirmedAgentAvailable && !updating)
                        ? "The ticket or agent directory has changed. Review the latest information."
                        : `Are you sure you want to assign this ticket to ${confirmation?.name || ""}?`
                }
                confirmText={
                    confirmationOutdated ||
                    (!confirmedAgentAvailable && !updating)
                        ? "Review latest information"
                        : "Confirm assignment"
                }
                cancelText="Cancel"
                variant="primary"
                loading={updating}
                error={error}
                onConfirm={
                    confirmationOutdated ||
                    (!confirmedAgentAvailable && !updating)
                        ? handleCloseConfirmation
                        : handleConfirm
                }
                onClose={handleCloseConfirmation}
            />

        </div>
    );
};

export default AgentAssignmentForm;
