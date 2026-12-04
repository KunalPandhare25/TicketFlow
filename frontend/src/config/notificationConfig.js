
import {
    Bell,
    Ticket,
    Pencil,
    RefreshCw,
    Flag,
    UserCheck,
    MessageSquare,
    CircleCheck,
    LockKeyhole,
    RotateCcw,
    TriangleAlert,
    Star,
    Trash2,
} from "lucide-react";

// Notification event types
export const NOTIFICATION_TYPES = {
    TICKET_CREATED: "TICKET_CREATED",
    TICKET_UPDATED: "TICKET_UPDATED",
    TICKET_DELETED: "TICKET_DELETED",
    TICKET_STATUS_CHANGED: "TICKET_STATUS_CHANGED",
    TICKET_PRIORITY_CHANGED: "TICKET_PRIORITY_CHANGED",
    TICKET_ASSIGNED: "TICKET_ASSIGNED",
    COMMENT_ADDED: "COMMENT_ADDED",
    TICKET_RESOLVED: "TICKET_RESOLVED",
    TICKET_CLOSED: "TICKET_CLOSED",
    TICKET_REOPENED: "TICKET_REOPENED",
    TICKET_ESCALATED: "TICKET_ESCALATED",
    FEEDBACK_SUBMITTED: "FEEDBACK_SUBMITTED",
};

// Notification type aliases
export const NOTIFICATION_TYPE_ALIASES = {
    STATUS_CHANGED: "TICKET_STATUS_CHANGED",
    PRIORITY_CHANGED: "TICKET_PRIORITY_CHANGED",
    TICKET_COMMENT_ADDED: "COMMENT_ADDED",
};

// Notification color styles
export const NOTIFICATION_COLORS = {
    blue: {
        icon: "text-blue-600 dark:text-blue-300",
        background: "bg-blue-100 dark:bg-blue-500/15",
    },

    violet: {
        icon: "text-violet-600 dark:text-violet-300",
        background: "bg-violet-100 dark:bg-violet-500/15",
    },

    amber: {
        icon: "text-amber-600 dark:text-amber-300",
        background: "bg-amber-100 dark:bg-amber-500/15",
    },

    orange: {
        icon: "text-orange-600 dark:text-orange-300",
        background: "bg-orange-100 dark:bg-orange-500/15",
    },

    emerald: {
        icon: "text-emerald-600 dark:text-emerald-300",
        background: "bg-emerald-100 dark:bg-emerald-500/15",
    },

    rose: {
        icon: "text-rose-600 dark:text-rose-300",
        background: "bg-rose-100 dark:bg-rose-500/15",
    },

    slate: {
        icon: "text-slate-600 dark:text-slate-300",
        background: "bg-slate-100 dark:bg-white/10",
    },
};

// Notification appearance
export const NOTIFICATION_TYPE_CONFIG = {
    TICKET_CREATED: {
        label: "Ticket created",
        icon: Ticket,
        color: "blue",
    },

    TICKET_UPDATED: {
        label: "Ticket updated",
        icon: Pencil,
        color: "blue",
    },

    TICKET_DELETED: {
        label: "Ticket deleted",
        icon: Trash2,
        color: "rose",
    },

    TICKET_STATUS_CHANGED: {
        label: "Status changed",
        icon: RefreshCw,
        color: "amber",
    },

    TICKET_PRIORITY_CHANGED: {
        label: "Priority changed",
        icon: Flag,
        color: "orange",
    },

    TICKET_ASSIGNED: {
        label: "Agent assigned",
        icon: UserCheck,
        color: "violet",
    },

    COMMENT_ADDED: {
        label: "New comment",
        icon: MessageSquare,
        color: "violet",
    },

    TICKET_RESOLVED: {
        label: "Ticket resolved",
        icon: CircleCheck,
        color: "emerald",
    },

    TICKET_CLOSED: {
        label: "Ticket closed",
        icon: LockKeyhole,
        color: "slate",
    },

    TICKET_REOPENED: {
        label: "Ticket reopened",
        icon: RotateCcw,
        color: "amber",
    },

    TICKET_ESCALATED: {
        label: "SLA escalation",
        icon: TriangleAlert,
        color: "rose",
    },

    FEEDBACK_SUBMITTED: {
        label: "Feedback received",
        icon: Star,
        color: "amber",
    },
};

// Default appearance for unknown notification types
export const DEFAULT_NOTIFICATION_CONFIG = {
    label: "Notification",
    icon: Bell,
    color: "slate",
};

// Notification filters
export const NOTIFICATION_FILTERS = {
    ALL: "all",
    UNREAD: "unread",
};

export const NOTIFICATION_FILTER_OPTIONS = [
    {
        label: "All notifications",
        value: NOTIFICATION_FILTERS.ALL,
    },
    {
        label: "Unread",
        value: NOTIFICATION_FILTERS.UNREAD,
    },
];

// Pagination settings
export const NOTIFICATION_DEFAULT_PAGE = 1;

export const NOTIFICATION_DEFAULT_PAGE_SIZE = 10;

export const NOTIFICATION_PAGE_SIZE_OPTIONS = [
    5,
    10,
    20,
    50,
];

// Dropdown settings
export const NOTIFICATION_DROPDOWN_LIMIT = 5;

// Header badge settings
export const NOTIFICATION_BADGE_MAX = 99;

// Date grouping labels
export const NOTIFICATION_GROUPS = {
    TODAY: "Today",
    YESTERDAY: "Yesterday",
    EARLIER: "Earlier",
};
