
import {
    REOPEN_REASON_MIN_LENGTH,
    REOPEN_REASON_MAX_LENGTH,
    FEEDBACK_MESSAGE_MAX_LENGTH,
    FEEDBACK_MIN_RATING,
    FEEDBACK_MAX_RATING,
    FEEDBACK_ELIGIBLE_STATUSES,
    RATING_OPTIONS,
} from "../config/feedbackConfig.js";

// Check whether a ticket is completed
export const isCompletedTicket = (ticket) => {
    return FEEDBACK_ELIGIBLE_STATUSES.includes(
        ticket?.status
    );
};

// Check ticket ownership
export const isTicketOwner = (ticket, user) => {
    if (!ticket || !user) return false;

    const ownerId =
        typeof ticket.createdBy === "object"
            ? ticket.createdBy?._id ||
              ticket.createdBy?.id
            : ticket.createdBy;

    const userId = user.id || user._id;

    return Boolean(
        ownerId &&
        userId &&
        String(ownerId) === String(userId)
    );
};

// Check reopening eligibility
export const canReopenTicket = (ticket, user) => {
    return (
        user?.role === "user" &&
        isTicketOwner(ticket, user) &&
        isCompletedTicket(ticket)
    );
};

// Check feedback submission eligibility
export const canSubmitTicketFeedback = (
    ticket,
    user,
    feedback
) => {
    return (
        user?.role === "user" &&
        isTicketOwner(ticket, user) &&
        isCompletedTicket(ticket) &&
        feedback?.canSubmitFeedback === true
    );
};

// Validate reopening reason
export const validateReopenReason = (reason) => {
    const value = String(reason ?? "").trim();

    if (!value) {
        return "Please provide a reason for reopening.";
    }

    if (value.length < REOPEN_REASON_MIN_LENGTH) {
        return `Reason must contain at least ${REOPEN_REASON_MIN_LENGTH} characters.`;
    }

    if (value.length > REOPEN_REASON_MAX_LENGTH) {
        return `Reason cannot exceed ${REOPEN_REASON_MAX_LENGTH} characters.`;
    }

    return "";
};

// Validate feedback form
export const validateFeedback = (data) => {
    const errors = {};

    const rating = Number(data?.rating);
    const message = String(data?.message ?? "").trim();

    if (
        !Number.isInteger(rating) ||
        rating < FEEDBACK_MIN_RATING ||
        rating > FEEDBACK_MAX_RATING
    ) {
        errors.rating = "Please select a rating from 1 to 5.";
    }

    if (message.length > FEEDBACK_MESSAGE_MAX_LENGTH) {
        errors.message = `Feedback cannot exceed ${FEEDBACK_MESSAGE_MAX_LENGTH} characters.`;
    }

    return errors;
};

// Retrieve rating configuration
export const getRatingConfig = (rating) => {
    return (
        RATING_OPTIONS.find(
            (item) => item.value === Number(rating)
        ) || {
            value: 0,
            label: "Not rated",
            color: "#94A3B8",
        }
    );
};

// Sort feedback history
export const sortFeedbackHistory = (history = []) => {
    if (!Array.isArray(history)) {
        return [];
    }

    return [...history].sort((a, b) => {
        const first =
            new Date(a.submittedAt).getTime() || 0;

        const second =
            new Date(b.submittedAt).getTime() || 0;

        return second - first;
    });
};

// Sort reopening history
export const sortReopenHistory = (history = []) => {
    if (!Array.isArray(history)) {
        return [];
    }

    return [...history].sort((a, b) => {
        const first =
            new Date(a.reopenedAt).getTime() || 0;

        const second =
            new Date(b.reopenedAt).getTime() || 0;

        return second - first;
    });
};
