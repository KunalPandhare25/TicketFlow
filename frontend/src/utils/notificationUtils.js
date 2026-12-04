
import {
    NOTIFICATION_TYPE_CONFIG,
    NOTIFICATION_TYPE_ALIASES,
    NOTIFICATION_COLORS,
    DEFAULT_NOTIFICATION_CONFIG,
    NOTIFICATION_FILTERS,
    NOTIFICATION_DEFAULT_PAGE,
    NOTIFICATION_DEFAULT_PAGE_SIZE,
    NOTIFICATION_PAGE_SIZE_OPTIONS,
    NOTIFICATION_BADGE_MAX,
    NOTIFICATION_GROUPS,
} from "../config/notificationConfig.js";

// Normalize notification event type
export const normalizeNotificationType = (type) => {
    const normalizedType =
        typeof type === "string"
            ? type.trim().toUpperCase()
            : "";

    return Object.hasOwn(
        NOTIFICATION_TYPE_ALIASES,
        normalizedType
    )
        ? NOTIFICATION_TYPE_ALIASES[normalizedType]
        : normalizedType;
};

// Retrieve notification appearance
export const getNotificationConfig = (type) => {
    const normalizedType =
        normalizeNotificationType(type);

    const config = Object.hasOwn(
        NOTIFICATION_TYPE_CONFIG,
        normalizedType
    )
        ? NOTIFICATION_TYPE_CONFIG[normalizedType]
        : DEFAULT_NOTIFICATION_CONFIG;

    const colors =
        NOTIFICATION_COLORS[config.color] ||
        NOTIFICATION_COLORS.slate;

    return {
        ...config,
        iconClass: colors.icon,
        backgroundClass: colors.background,
    };
};

// Format notification badge count
export const formatUnreadCount = (count) => {
    const value = Number(count);

    if (!Number.isFinite(value) || value <= 0) {
        return "";
    }

    if (value > NOTIFICATION_BADGE_MAX) {
        return `${NOTIFICATION_BADGE_MAX}+`;
    }

    return String(Math.floor(value));
};

// Convert supported values to a valid date
const parseNotificationDate = (value) => {
    if (!value) {
        return null;
    }

    const date = new Date(value);

    return Number.isNaN(date.getTime())
        ? null
        : date;
};

// Format relative notification time
export const formatNotificationTime = (
    value,
    now = Date.now()
) => {
    const date = parseNotificationDate(value);

    if (!date) {
        return "Time unavailable";
    }

    const difference = Math.max(
        0,
        Math.floor((now - date.getTime()) / 1000)
    );

    const minutes = Math.floor(difference / 60);
    const hours = Math.floor(difference / 3600);
    const days = Math.floor(difference / 86400);

    if (difference < 60) {
        return "Just now";
    }

    if (minutes < 60) {
        return `${minutes} ${minutes === 1
            ? "minute"
            : "minutes"} ago`;
    }

    if (hours < 24) {
        return `${hours} ${hours === 1
            ? "hour"
            : "hours"} ago`;
    }

    if (days < 7) {
        return `${days} ${days === 1
            ? "day"
            : "days"} ago`;
    }

    return new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
    }).format(date);
};

// Format complete notification timestamp
export const formatNotificationDateTime = (value) => {
    const date = parseNotificationDate(value);

    if (!date) {
        return "Time unavailable";
    }

    return new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
    }).format(date);
};

// Sort notifications from newest to oldest
export const sortNotifications = (
    notifications = []
) => {
    if (!Array.isArray(notifications)) {
        return [];
    }

    return [...notifications].sort((a, b) => {
        const first =
            parseNotificationDate(a?.createdAt)
                ?.getTime() || 0;

        const second =
            parseNotificationDate(b?.createdAt)
                ?.getTime() || 0;

        return second - first;
    });
};

// Group notifications by local calendar date
export const groupNotificationsByDate = (
    notifications = [],
    now = new Date()
) => {
    const today = new Date(now);
    today.setHours(0, 0, 0, 0);

    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const groups = {
        [NOTIFICATION_GROUPS.TODAY]: [],
        [NOTIFICATION_GROUPS.YESTERDAY]: [],
        [NOTIFICATION_GROUPS.EARLIER]: [],
    };

    sortNotifications(notifications).forEach(
        (notification) => {
            const date = parseNotificationDate(
                notification?.createdAt
            );

            if (
                date &&
                date.toDateString() ===
                    today.toDateString()
            ) {
                groups[
                    NOTIFICATION_GROUPS.TODAY
                ].push(notification);

            } else if (
                date &&
                date.toDateString() ===
                    yesterday.toDateString()
            ) {
                groups[
                    NOTIFICATION_GROUPS.YESTERDAY
                ].push(notification);

            } else {
                groups[
                    NOTIFICATION_GROUPS.EARLIER
                ].push(notification);
            }
        }
    );

    return Object.entries(groups)
        .filter(([, items]) => items.length > 0)
        .map(([label, items]) => ({
            label,
            notifications: items,
        }));
};

// Validate a notification filter
export const isValidNotificationFilter = (filter) => {
    return Object.values(
        NOTIFICATION_FILTERS
    ).includes(filter);
};

// Build notification API query parameters
export const buildNotificationParams = (
    filter = NOTIFICATION_FILTERS.ALL,
    page = NOTIFICATION_DEFAULT_PAGE,
    pageSize = NOTIFICATION_DEFAULT_PAGE_SIZE
) => {
    const numericPage = Number(page);
    const numericPageSize = Number(pageSize);

    const validPage =
        Number.isSafeInteger(numericPage) &&
        numericPage > 0
            ? numericPage
            : NOTIFICATION_DEFAULT_PAGE;

    const validPageSize =
        NOTIFICATION_PAGE_SIZE_OPTIONS.includes(
            numericPageSize
        )
            ? numericPageSize
            : NOTIFICATION_DEFAULT_PAGE_SIZE;

    const params = {
        page: validPage,
        limit: validPageSize,
    };

    if (filter === NOTIFICATION_FILTERS.UNREAD) {
        params.unreadOnly = true;
    }

    return params;
};

// Convert pagination values to safe integers
const toPaginationInteger = (value, fallback) => {
    if (
        value === null ||
        value === undefined ||
        value === ""
    ) {
        return fallback;
    }

    const number = Number(value);

    return Number.isSafeInteger(number) &&
        number >= 0
            ? number
            : fallback;
};

// Normalize backend pagination
export const normalizeNotificationPagination = (
    response,
    requestedPage = NOTIFICATION_DEFAULT_PAGE,
    requestedPageSize = NOTIFICATION_DEFAULT_PAGE_SIZE
) => {
    if (!Array.isArray(response?.notifications)) {
        throw new Error(
            "Invalid notification list response."
        );
    }

    const pagination =
        response.pagination || {};

    const notifications =
        response.notifications;

    const totalItems = toPaginationInteger(
        pagination.totalNotifications,
        null
    );

    if (totalItems === null) {
        throw new Error(
            "Invalid notification pagination response."
        );
    }

    const currentPage = Math.max(
        1,
        toPaginationInteger(
            pagination.currentPage,
            requestedPage
        )
    );

    const pageSize = Math.max(
        1,
        toPaginationInteger(
            pagination.limit,
            requestedPageSize
        )
    );

    const totalPages = Math.max(
        1,
        Math.ceil(totalItems / pageSize)
    );

    const startItem =
        notifications.length > 0
            ? (currentPage - 1) * pageSize + 1
            : 0;

    const endItem =
        notifications.length > 0
            ? Math.min(
                startItem + notifications.length - 1,
                totalItems
            )
            : 0;

    return {
        currentPage,
        totalPages,
        totalItems,
        pageSize,
        startItem,
        endItem,
        hasPreviousPage: currentPage > 1,
        hasNextPage: currentPage < totalPages,
    };
};

// Validate MongoDB document IDs
const isMongoId = (value) => {
    return (
        typeof value === "string" &&
        /^[a-fA-F0-9]{24}$/.test(value)
    );
};

// Extract a MongoDB ID from a reference
const extractReferenceId = (value) => {
    if (isMongoId(value)) {
        return value;
    }

    if (value && typeof value === "object") {
        if (isMongoId(value._id)) {
            return value._id;
        }

        if (isMongoId(value.id)) {
            return value.id;
        }
    }

    return "";
};

// Retrieve related ticket document ID
export const getNotificationTicketId = (
    notification
) => {
    const references = [
        notification?.ticket,
        notification?.ticketId,
        notification?.metadata?.ticketId,
        notification?.metadata?.ticket,
    ];

    for (const reference of references) {
        const id = extractReferenceId(reference);

        if (id) {
            return id;
        }
    }

    return "";
};

// Retrieve the notification sender name
export const getNotificationSenderName = (
    notification
) => {
    const name = notification?.sender?.name;

    return typeof name === "string" && name.trim()
        ? name.trim()
        : "TicketFlow";
};

// Build the related ticket route
export const getNotificationTicketPath = (
    notification,
    role
) => {
    const type = normalizeNotificationType(
        notification?.type
    );

    if (type === "TICKET_DELETED") {
        return null;
    }

    const ticketId =
        getNotificationTicketId(notification);

    if (!ticketId) {
        return null;
    }

    if (role === "admin") {
        return `/admin/tickets/${ticketId}`;
    }

    if (role === "user") {
        return `/tickets/${ticketId}`;
    }

    return null;
};

// Build the notifications page route
export const getNotificationsPagePath = (role) => {
    if (role === "admin") {
        return "/admin/notifications";
    }

    if (role === "user") {
        return "/notifications";
    }

    return null;
};

// Check notification read state
export const isNotificationUnread = (
    notification
) => {
    return notification?.isRead === false;
};
