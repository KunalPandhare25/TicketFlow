
import { SLA_HOURS } from "../config/ticketConfig.js";

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;

const ACTIVE_STATUSES = [
    "Open",
    "In Progress",
];

const COMPLETED_STATUSES = [
    "Resolved",
    "Closed",
];

// Convert a date into milliseconds
const getTimestamp = (value) => {
    if (value === null || value === undefined || value === "") {
        return null;
    }

    const timestamp = new Date(value).getTime();

    return Number.isFinite(timestamp)
        ? timestamp
        : null;
};

// Convert milliseconds into countdown values
export const getDurationParts = (
    milliseconds = 0,
    roundUp = false
) => {
    const duration = Number.isFinite(milliseconds)
        ? Math.max(0, milliseconds)
        : 0;

    const totalSeconds = roundUp
        ? Math.ceil(duration / SECOND)
        : Math.floor(duration / SECOND);

    return {
        hours: Math.floor(totalSeconds / 3600),
        minutes: Math.floor(
            (totalSeconds % 3600) / 60
        ),
        seconds: totalSeconds % 60,
    };
};

// Format countdown numbers
export const padTime = (value) => {
    return String(value).padStart(2, "0");
};

// Check whether a ticket is active
export const isActiveTicket = (ticket) => {
    return ACTIVE_STATUSES.includes(ticket?.status);
};

// Calculate ticket SLA information
export const getSLAState = (
    ticket,
    currentTime = Date.now()
) => {
    const priorityHours =
        SLA_HOURS[ticket?.priority] ?? null;

    const deadline = getTimestamp(
        ticket?.slaDeadline
    );

    const startedAt =
        getTimestamp(ticket?.slaStartedAt) ??
        getTimestamp(ticket?.lastReopenedAt) ??
        getTimestamp(ticket?.createdAt);

    const resolvedAt = getTimestamp(
        ticket?.resolvedAt
    );

    const isActive = isActiveTicket(ticket);

    const isCompleted = COMPLETED_STATUSES.includes(
        ticket?.status
    );

    const isEscalated =
        ticket?.isEscalated === true;

    const baseState = {
        priorityHours,
        deadline: ticket?.slaDeadline || null,
        startedAt,
        isActive,
        isCompleted,
        isEscalated,
        isLive: false,
        state: "unavailable",
        label: "SLA unavailable",
        remainingMs: 0,
        overdueMs: 0,
        progress: null,
        duration: getDurationParts(0),
    };

    if (
        !ticket ||
        deadline === null ||
        (!isActive && !isCompleted)
    ) {
        return baseState;
    }

    // Freeze timer after resolution
    if (isCompleted && resolvedAt === null) {
        return {
            ...baseState,
            label: "SLA result unavailable",
        };
    }

    const referenceTime = isCompleted
        ? resolvedAt
        : currentTime;

    if (!Number.isFinite(referenceTime)) {
        return baseState;
    }

    const difference =
        deadline - referenceTime;

    const remainingMs = Math.max(
        0,
        difference
    );

    const overdueMs = Math.max(
        0,
        -difference
    );

    const totalDuration =
        startedAt !== null
            ? deadline - startedAt
            : null;

    // Calculate percentage of SLA time consumed
    const progress =
        totalDuration !== null &&
        totalDuration > 0
            ? Math.min(
                100,
                Math.max(
                    0,
                    ((referenceTime - startedAt) /
                        totalDuration) * 100
                )
            )
            : null;

    const calculatedState = {
        ...baseState,
        remainingMs,
        overdueMs,
        progress,
        duration: getDurationParts(
            difference >= 0
                ? remainingMs
                : overdueMs,
            difference > 0
        ),
    };

    // Handle completed tickets
    if (isCompleted) {
        const metSLA = resolvedAt <= deadline;

        return {
            ...calculatedState,
            state: metSLA
                ? "met"
                : "breached",
            label: metSLA
                ? "SLA met"
                : "SLA breached",
        };
    }

    // Handle overdue active tickets
    if (difference <= 0) {
        return {
            ...calculatedState,
            isLive: true,
            state: "overdue",
            label: "Overdue",
        };
    }

    // Handle approaching deadline
    if (remainingMs <= HOUR) {
        return {
            ...calculatedState,
            isLive: true,
            state: "due-soon",
            label: "Due soon",
        };
    }

    // Handle tickets within SLA
    return {
        ...calculatedState,
        isLive: true,
        state: "within",
        label: "Within SLA",
    };
};
