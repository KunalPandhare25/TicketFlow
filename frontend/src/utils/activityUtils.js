
const ACTIVITY_CONFIG = {
    TICKET_CREATED: {
        title: "Ticket created",
        color: "violet",
        description: "A new support request was submitted.",
    },
    TICKET_UPDATED: {
        title: "Ticket updated",
        color: "blue",
        description: "Ticket information was updated.",
    },
    TICKET_DELETED: {
        title: "Ticket deleted",
        color: "rose",
        description: "The ticket was deleted.",
    },
    STATUS_CHANGED: {
        title: "Status changed",
        color: "amber",
        description: "The ticket status was updated.",
    },
    PRIORITY_CHANGED: {
        title: "Priority changed",
        color: "amber",
        description: "The ticket priority was updated.",
    },
    TICKET_ASSIGNED: {
        title: "Agent assigned",
        color: "blue",
        description: "The ticket assignment was updated.",
    },
    TICKET_RESOLVED: {
        title: "Ticket resolved",
        color: "emerald",
        description: "The ticket was marked as resolved.",
    },
    TICKET_CLOSED: {
        title: "Ticket closed",
        color: "slate",
        description: "The support ticket was closed.",
    },
    TICKET_REOPENED: {
        title: "Ticket reopened",
        color: "violet",
        description: "The support ticket was reopened.",
    },
    TICKET_ESCALATED: {
        title: "Ticket escalated",
        color: "rose",
        description: "The ticket was escalated by the support system.",
    },
    COMMENT_ADDED: {
        title: "Comment added",
        color: "violet",
        description: "A new comment was added.",
    },
    FEEDBACK_SUBMITTED: {
        title: "Feedback submitted",
        color: "emerald",
        description: "Feedback was submitted for this ticket.",
    },
};

// Get activity display information
export const getActivityConfig = (action) => {
    return ACTIVITY_CONFIG[action] || {
        title: "Ticket activity",
        color: "slate",
        description: "An activity was recorded.",
    };
};

// Convert timestamp for sorting
const getTimestamp = (value) => {
    if (!value) {
        return 0;
    }

    const timestamp = new Date(value).getTime();

    return Number.isFinite(timestamp)
        ? timestamp
        : 0;
};

// Sort activities by date
export const sortActivities = (
    activities = [],
    order = "newest"
) => {
    if (!Array.isArray(activities)) {
        return [];
    }

    return [...activities].sort((first, second) => {
        const firstTime = getTimestamp(
            first.createdAt
        );

        const secondTime = getTimestamp(
            second.createdAt
        );

        return order === "oldest"
            ? firstTime - secondTime
            : secondTime - firstTime;
    });
};

// Get activity author information
export const getActivityActor = (
    activity,
    currentUser
) => {
    const actor = activity?.performedBy;

    if (!actor) {
        return {
            name: "System",
            role: "system",
        };
    }

    const actorId =
        typeof actor === "string"
            ? actor
            : actor._id || actor.id;

    const isCurrentUser =
        Boolean(actorId && currentUser?.id) &&
        String(actorId) === String(currentUser.id);

    return {
        name: isCurrentUser
            ? "You"
            : actor.name || "Unknown user",
        role:
            actor.role ||
            (isCurrentUser
                ? currentUser.role
                : "unknown"),
    };
};

// Format the activity description
export const getActivityDescription = (activity) => {
    const config = getActivityConfig(
        activity?.action
    );

    return (
        activity?.description ||
        config.description
    );
};

// Format updated field names
const formatFieldName = (field) => {
    return String(field)
        .replace(/([a-z])([A-Z])/g, "$1 $2")
        .replace(/_/g, " ")
        .replace(/^./, (letter) =>
            letter.toUpperCase()
        );
};

// Extract useful event metadata
export const getActivityDetails = (activity) => {
    const metadata = activity?.metadata || {};

    switch (activity?.action) {
        case "STATUS_CHANGED": {
            if (
                metadata.previousStatus &&
                metadata.newStatus
            ) {
                return {
                    type: "status",
                    previous: metadata.previousStatus,
                    current: metadata.newStatus,
                };
            }

            return null;
        }

        case "PRIORITY_CHANGED": {
            if (
                metadata.previousPriority &&
                metadata.newPriority
            ) {
                return {
                    type: "priority",
                    previous: metadata.previousPriority,
                    current: metadata.newPriority,
                };
            }

            return null;
        }

        case "TICKET_UPDATED": {
            if (
                Array.isArray(metadata.updatedFields) &&
                metadata.updatedFields.length > 0
            ) {
                return {
                    type: "text",
                    label: "Updated fields",
                    value: metadata.updatedFields
                        .map(formatFieldName)
                        .join(", "),
                };
            }

            return null;
        }

        case "TICKET_ESCALATED": {
            if (metadata.priority) {
                return {
                    type: "text",
                    label: "Priority",
                    value: String(metadata.priority),
                };
            }

            return null;
        }

        case "FEEDBACK_SUBMITTED": {
            const rating = metadata.rating;

            if (
                typeof rating === "number" &&
                Number.isFinite(rating) &&
                rating >= 1 &&
                rating <= 5
            ) {
                return {
                    type: "text",
                    label: "Rating",
                    value: `${rating}/5`,
                };
            }

            return null;
        }

        default:
            return null;
    }
};

// Get readable activity date
export const getActivityDateLabel = (value) => {
    if (!value) {
        return "Date unavailable";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Date unavailable";
    }

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });
};

// Group activities by calendar date
export const groupActivitiesByDate = (
    activities = []
) => {
    const groups = new Map();

    if (!Array.isArray(activities)) {
        return [];
    }

    activities.forEach((activity) => {
        const dateLabel = getActivityDateLabel(
            activity.createdAt
        );

        if (!groups.has(dateLabel)) {
            groups.set(dateLabel, []);
        }

        groups.get(dateLabel).push(activity);
    });

    return Array.from(
        groups,
        ([date, items]) => ({
            date,
            activities: items,
        })
    );
};
