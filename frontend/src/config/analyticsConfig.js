
export const ANALYTICS_DEFAULT_DAYS = 7;

export const ANALYTICS_DATE_RANGES = [
    { label: "Last 7 days", value: 7 },
    { label: "Last 14 days", value: 14 },
    { label: "Last 30 days", value: 30 },
    { label: "Last 60 days", value: 60 },
    { label: "Last 90 days", value: 90 },
];

export const ANALYTICS_COLORS = {
    primary: "#7545EE",
    violet: "#8B5CF6",
    blue: "#3B82F6",
    emerald: "#10B981",
    amber: "#F59E0B",
    orange: "#F97316",
    rose: "#F43F5E",
    slate: "#94A3B8",
};

export const STATUS_CHART_COLORS = {
    Open: "#8B5CF6",
    "In Progress": "#3B82F6",
    Resolved: "#10B981",
    Closed: "#94A3B8",
};

export const PRIORITY_CHART_COLORS = {
    Low: "#10B981",
    Medium: "#F59E0B",
    High: "#F97316",
    Critical: "#F43F5E",
};

export const CATEGORY_CHART_COLORS = {
    Technical: "#8B5CF6",
    Account: "#3B82F6",
    Billing: "#10B981",
    "Feature Request": "#F59E0B",
    General: "#EC4899",
    Other: "#94A3B8",
};

export const TREND_CHART_COLORS = {
    created: "#8B5CF6",
    resolved: "#10B981",
};

export const SLA_CHART_COLORS = {
    withinSLA: "#10B981",
    overdue: "#F43F5E",
    metSLA: "#3B82F6",
    breachedSLA: "#F97316",
};

export const RATING_CHART_COLORS = {
    1: "#F43F5E",
    2: "#F97316",
    3: "#F59E0B",
    4: "#84CC16",
    5: "#10B981",
};
