
import { useState, useEffect, useRef } from "react";

import {
    RotateCcw,
    X,
    CircleAlert,
    LoaderCircle,
} from "lucide-react";

import {
    REOPEN_REASON_MIN_LENGTH,
    REOPEN_REASON_MAX_LENGTH,
} from "../../config/feedbackConfig.js";

import {
    validateReopenReason,
} from "../../utils/feedbackUtils.js";

const ReopenTicketDialog = ({
    ticket,
    loading = false,
    error = "",
    onConfirm,
    onClose,
}) => {
    const [reason, setReason] = useState("");
    const [validationError, setValidationError] =
        useState("");

    const dialogRef = useRef(null);

    // Open native modal dialog
    useEffect(() => {
        const dialog = dialogRef.current;

        if (dialog && !dialog.open) {
            dialog.showModal();
        }

        return () => {
            if (dialog?.open) {
                dialog.close();
            }
        };
    }, []);

    const handleClose = () => {
        if (!loading) {
            onClose();
        }
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (loading) return;

        const message = validateReopenReason(reason);

        setValidationError(message);

        if (message) return;

        await onConfirm(reason.trim());
    };

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby="reopen-ticket-heading"
            onCancel={(event) => {
                event.preventDefault();
                handleClose();
            }}
            className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-950/60 backdrop:backdrop-blur-sm dark:border-white/10 dark:bg-[#211932] dark:text-white"
        >
            <form onSubmit={handleSubmit}>

                {/* Dialog heading */}
                <div className="flex items-start gap-4 border-b border-slate-100 p-5 dark:border-white/10">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-primary dark:bg-violet-500/15 dark:text-violet-300">
                        <RotateCcw size={23} />
                    </div>

                    <div className="flex-1">
                        <h2
                            id="reopen-ticket-heading"
                            className="font-display text-xl font-bold"
                        >
                            Reopen ticket
                        </h2>

                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            {ticket?.ticketId || "Support ticket"}
                        </p>
                    </div>

                    <button
                        type="button"
                        aria-label="Close dialog"
                        disabled={loading}
                        onClick={handleClose}
                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 disabled:opacity-50 dark:hover:bg-white/10"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Dialog content */}
                <div className="space-y-5 p-5">

                    <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3 dark:border-amber-500/20 dark:bg-amber-500/10">
                        <CircleAlert
                            size={19}
                            className="shrink-0 text-amber-600 dark:text-amber-300"
                        />

                        <p className="text-xs leading-relaxed text-amber-700 dark:text-amber-300">
                            Reopening this ticket will return its
                            status to Open and restart SLA monitoring.
                        </p>
                    </div>

                    <div>
                        <label
                            htmlFor="reopen-reason"
                            className="mb-2 block text-sm font-semibold"
                        >
                            Reason for reopening
                            <span className="ml-1 text-rose-500">
                                *
                            </span>
                        </label>

                        <textarea
                            id="reopen-reason"
                            rows={5}
                            value={reason}
                            maxLength={REOPEN_REASON_MAX_LENGTH}
                            disabled={loading}
                            aria-invalid={Boolean(validationError)}
                            onChange={(event) => {
                                setReason(event.target.value);
                                setValidationError("");
                            }}
                            placeholder="Describe why the issue has not been resolved..."
                            className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-violet-500/10 disabled:opacity-50 dark:border-white/10 dark:bg-[#151020]"
                        />

                        <div className="mt-1 flex justify-between gap-3 text-[11px] text-slate-400">
                            <span>
                                Minimum {REOPEN_REASON_MIN_LENGTH} characters
                            </span>

                            <span>
                                {reason.length}/{REOPEN_REASON_MAX_LENGTH}
                            </span>
                        </div>

                        {validationError && (
                            <p
                                role="alert"
                                className="mt-2 text-xs text-rose-500"
                            >
                                {validationError}
                            </p>
                        )}
                    </div>

                    {error && (
                        <p
                            role="alert"
                            className="rounded-xl bg-rose-50 p-3 text-xs text-rose-600 dark:bg-rose-500/10 dark:text-rose-300"
                        >
                            {error}
                        </p>
                    )}

                </div>

                {/* Dialog actions */}
                <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 p-5 dark:border-white/10">

                    <button
                        type="button"
                        disabled={loading}
                        onClick={handleClose}
                        className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium hover:bg-slate-50 disabled:opacity-50 dark:border-white/10 dark:hover:bg-white/5"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={
                            loading ||
                            reason.trim().length < REOPEN_REASON_MIN_LENGTH
                        }
                        className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {loading ? (
                            <LoaderCircle
                                size={17}
                                className="animate-spin"
                            />
                        ) : (
                            <RotateCcw size={17} />
                        )}

                        {loading ? "Reopening..." : "Reopen ticket"}
                    </button>

                </div>

            </form>
        </dialog>
    );
};

export default ReopenTicketDialog;
