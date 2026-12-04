
import {
    TICKET_STATUSES,
    TICKET_PRIORITIES,
    TICKET_CATEGORIES,
} from "./ticketConfig.js";

// Default administrator filters
export const DEFAULT_ADMIN_FILTERS = {
    search: "",
    status: "All",
    priority: "All",
    category: "All",
};

// Filter options
export const ADMIN_STATUS_OPTIONS = [
    "All",
    ...TICKET_STATUSES,
];

export const ADMIN_PRIORITY_OPTIONS = [
    "All",
    ...TICKET_PRIORITIES,
];

export const ADMIN_CATEGORY_OPTIONS = [
    "All",
    ...TICKET_CATEGORIES,
];

// Pagination settings
export const ADMIN_DEFAULT_PAGE = 1;

export const ADMIN_DEFAULT_PAGE_SIZE = 10;

export const ADMIN_PAGE_SIZE_OPTIONS = [
    5,
    10,
    20,
    50,
];

// Search settings
export const ADMIN_SEARCH_DEBOUNCE = 500;

// Ticket status transitions
export const ADMIN_STATUS_TRANSITIONS = {
    Open: ["In Progress"],
    "In Progress": ["Resolved"],
    Resolved: ["Closed"],
    Closed: [],
};

// Active ticket statuses
export const ADMIN_ACTIVE_STATUSES = [
    "Open",
    "In Progress",
];

// Completed ticket statuses
export const ADMIN_COMPLETED_STATUSES = [
    "Resolved",
    "Closed",
];

// Dashboard settings
export const ADMIN_DASHBOARD_SETTINGS = {
    RECENT_TICKETS_LIMIT: 5,
    ATTENTION_TICKETS_LIMIT: 5,
    DEFAULT_TREND_DAYS: 7,
};

// Status action labels
export const STATUS_ACTION_LABELS = {
    "In Progress": "Start working",
    Resolved: "Mark as resolved",
    Closed: "Close ticket",
};
