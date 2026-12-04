
export const TICKET_STATUSES = [
    "Open",
    "In Progress",
    "Resolved",
    "Closed",
];

export const TICKET_PRIORITIES = [
    "Low",
    "Medium",
    "High",
    "Critical",
];

export const TICKET_CATEGORIES = [
    "Technical",
    "Account",
    "Billing",
    "Feature Request",
    "General",
    "Other",
];

// Ticket validation limits
export const TICKET_LIMITS = {
    TITLE_MIN: 5,
    TITLE_MAX: 100,
    DESCRIPTION_MIN: 10,
    DESCRIPTION_MAX: 2000,
};

// Priority ranking
export const PRIORITY_RANK = {
    Low: 1,
    Medium: 2,
    High: 3,
    Critical: 4,
};

// SLA duration in hours
export const SLA_HOURS = {
    Low: 48,
    Medium: 24,
    High: 4,
    Critical: 1,
};

// Ticket sorting options
export const TICKET_SORT_OPTIONS = [
    {
        label: "Newest first",
        value: "newest",
    },
    {
        label: "Oldest first",
        value: "oldest",
    },
    {
        label: "Highest priority",
        value: "priority-high",
    },
    {
        label: "Lowest priority",
        value: "priority-low",
    },
    {
        label: "Recently updated",
        value: "recently-updated",
    },
];

// Default filter values
export const DEFAULT_TICKET_FILTERS = {
    search: "",
    status: "All",
    priority: "All",
    category: "All",
    sort: "newest",
};

// Pagination configuration
export const DEFAULT_PAGE_SIZE = 10;

export const PAGE_SIZE_OPTIONS = [
    5,
    10,
    20,
    50,
];
