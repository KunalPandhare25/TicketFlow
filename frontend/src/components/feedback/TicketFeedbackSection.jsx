
import { useState, useEffect } from "react";
import {
    RotateCcw,
    CircleCheck,
    MessageSquare,
} from "lucide-react";

import toast from "react-hot-toast";

import useAuth from "../../hooks/useAuth.js";
import useTicketFeedback from "../../hooks/useTicketFeedback.js";

import ReopenTicketDialog from "./ReopenTicketDialog.jsx";
import FeedbackForm from "./FeedbackForm.jsx";
import FeedbackHistory from "./FeedbackHistory.jsx";
import ReopenHistory from "./ReopenHistory.jsx";
import StarRating from "./StarRating.jsx";

import {
    isCompletedTicket,
    isTicketOwner,
    canReopenTicket,
    canSubmitTicketFeedback,
} from "../../utils/feedbackUtils.js";

const TicketFeedbackSection = ({
    ticket,
    onTicketUpdated,
}) => {
    const { user } = useAuth();

    const [showReopenDialog, setShowReopenDialog] =
        useState(false);

    const {
        feedback,
        feedbackHistory,
        currentFeedback,
        currentCycle,
        loading,
        refreshing,
        error,
        refreshError,
        isReopening,
        isSubmitting,
        isMutating,
        actionError,
        refreshFeedback,
        reopenCurrentTicket,
        submitTicketFeedback,
        clearActionError,
    } = useTicketFeedback(ticket?._id);

    const isOwner =
        user?.role === "user" &&
        isTicketOwner(ticket, user);

    const completed = isCompletedTicket(ticket);

    const allowReopen = canReopenTicket(
        ticket,
        user
    );

    const feedbackMatchesTicket =
        feedback?.status === ticket?.status &&
        Number(feedback?.currentCycle) ===
            Number(ticket?.reopenCount ?? 0);

    const allowFeedback =
        feedbackMatchesTicket &&
        !loading &&
        !refreshing &&
        !error &&
        !refreshError &&
        canSubmitTicketFeedback(
            ticket,
            user,
            feedback
        );

    // Synchronize feedback when ticket status changes
    useEffect(() => {
        if (!ticket?._id) return;

        const timer = setTimeout(() => {
            void refreshFeedback();
        }, 0);

        return () => clearTimeout(timer);
    }, [
        ticket?._id,
        ticket?.status,
        ticket?.reopenCount,
        refreshFeedback,
    ]);

    // Open reopening dialog
    const handleOpenReopen = () => {
        if (!allowReopen || isMutating) return;

        clearActionError();
        setShowReopenDialog(true);
    };

    // Close reopening dialog
    const handleCloseReopen = () => {
        if (isMutating) return;

        setShowReopenDialog(false);
        clearActionError();
    };

    // Reopen ticket and refresh ticket information
    const handleReopen = async (reason) => {
        if (!allowReopen || isMutating) {
            return false;
        }

        const success = await reopenCurrentTicket(reason);

        if (!success) return false;

        setShowReopenDialog(false);

        toast.success("Ticket reopened successfully.");

        try {
            await onTicketUpdated?.();
        } catch {
            toast.error(
                "Ticket reopened, but details could not be refreshed."
            );
        }

        return true;
    };

    // Submit customer feedback
    const handleFeedbackSubmit = async (data) => {
        if (!allowFeedback || isMutating) {
            return false;
        }

        const success = await submitTicketFeedback(data);

        if (!success) return false;

        toast.success(
            "Thank you for sharing your feedback!"
        );

        try {
            await onTicketUpdated?.();
        } catch {
            toast.error(
                "Feedback saved, but ticket details could not be refreshed."
            );
        }

        return true;
    };

    if (!ticket) return null;

    return (
        <div className="space-y-5">

            {/* Completed ticket actions */}
            {isOwner && completed && (
                <section className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 dark:border-emerald-500/20 dark:bg-emerald-500/5">

                    <div className="flex items-start gap-3">

                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300">
                            <CircleCheck size={23} />
                        </div>

                        <div className="flex-1">
                            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                                Ticket {ticket.status.toLowerCase()}
                            </h3>

                            <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                                Your support request has been completed.
                                If the issue persists, you can reopen
                                this ticket.
                            </p>
                        </div>

                    </div>

                    {allowReopen && (
                        <button
                            type="button"
                            disabled={isMutating}
                            onClick={handleOpenReopen}
                            className="mt-4 inline-flex items-center gap-2 rounded-xl border border-violet-200 bg-white px-4 py-2.5 text-xs font-semibold text-primary hover:bg-violet-50 disabled:opacity-50 dark:border-violet-500/20 dark:bg-violet-500/10 dark:text-violet-300"
                        >
                            <RotateCcw size={16} />
                            Reopen ticket
                        </button>
                    )}

                </section>
            )}

            {/* Feedback submission */}
            {allowFeedback && (
                <FeedbackForm
                    key={`${ticket._id}:${currentCycle}`}
                    loading={isSubmitting}
                    disabled={isMutating && !isSubmitting}
                    error={
                        showReopenDialog ? "" : actionError
                    }
                    onSubmit={handleFeedbackSubmit}
                />
            )}

            {/* Submitted feedback confirmation */}
            {isOwner &&
                completed &&
                feedbackMatchesTicket &&
                currentFeedback && (
                    <section className="rounded-2xl border border-emerald-200 bg-white p-5 dark:border-emerald-500/20 dark:bg-[#211932]">

                        <div className="flex items-start gap-3">

                            <CircleCheck
                                size={25}
                                className="shrink-0 text-emerald-500"
                            />

                            <div>
                                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                                    Thank you for your feedback!
                                </h3>

                                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                    Your feedback for this resolution
                                    cycle has been recorded.
                                </p>

                                <div className="mt-3">
                                    <StarRating
                                        value={Number(
                                            currentFeedback.rating
                                        )}
                                        readOnly
                                        size={23}
                                    />
                                </div>
                            </div>

                        </div>

                    </section>
                )}

            {/* Feedback eligibility information */}
            {isOwner && !completed && (
                <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-[#211932]">

                    <MessageSquare
                        size={20}
                        className="shrink-0 text-slate-400"
                    />

                    <div>
                        <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                            Feedback unavailable
                        </p>

                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            You can rate your support experience
                            once this ticket is resolved or closed.
                        </p>
                    </div>

                </div>
            )}

            {/* Ticket reopening and feedback history */}
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

                <FeedbackHistory
                    history={feedbackHistory}
                    currentCycle={currentCycle}
                    loading={loading}
                    refreshing={refreshing}
                    error={error}
                    refreshError={refreshError}
                    onRefresh={refreshFeedback}
                />

                <ReopenHistory ticket={ticket} />

            </div>

            {/* Reopening dialog */}
            {showReopenDialog && (
                <ReopenTicketDialog
                    ticket={ticket}
                    loading={isReopening}
                    error={actionError}
                    onConfirm={handleReopen}
                    onClose={handleCloseReopen}
                />
            )}

        </div>
    );
};

export default TicketFeedbackSection;
