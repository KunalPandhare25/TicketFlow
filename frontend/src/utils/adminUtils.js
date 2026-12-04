
import {
    DEFAULT_ADMIN_FILTERS,
    ADMIN_STATUS_TRANSITIONS,
    ADMIN_ACTIVE_STATUSES,
    ADMIN_COMPLETED_STATUSES,
    ADMIN_DEFAULT_PAGE,
    ADMIN_DEFAULT_PAGE_SIZE,
    ADMIN_PAGE_SIZE_OPTIONS,
    ADMIN_STATUS_OPTIONS,
    ADMIN_PRIORITY_OPTIONS,
    ADMIN_CATEGORY_OPTIONS,
    STATUS_ACTION_LABELS,
} from "../config/adminConfig.js";

// Check active ticket
export const isAdminActiveTicket = (ticket) => {
    return ADMIN_ACTIVE_STATUSES.includes(
        ticket?.status
    );
};

// Check completed ticket
export const isAdminCompletedTicket = (ticket) => {
    return ADMIN_COMPLETED_STATUSES.includes(
        ticket?.status
    );
};

// Get allowed status transitions
export const getAllowedStatusTransitions = (status) => {
    return [
        ...(ADMIN_STATUS_TRANSITIONS[status] || []),
    ];
};

// Check whether status can be updated
export const canUpdateTicketStatus = (ticket) => {
    return getAllowedStatusTransitions(
        ticket?.status
    ).length > 0;
};

// Validate requested status transition
export const isValidStatusTransition = (
    currentStatus,
    newStatus
) => {
    return getAllowedStatusTransitions(
        currentStatus
    ).includes(newStatus);
};

// Check whether priority can be updated
export const canUpdateTicketPriority = (ticket) => {
    return isAdminActiveTicket(ticket);
};

// Check whether agent can be assigned
export const canAssignTicket = (ticket) => {
    return isAdminActiveTicket(ticket);
};

// Get status action label
export const getStatusActionLabel = (status) => {
    return STATUS_ACTION_LABELS[status] ||
        "Update status";
};

// Prepare server-side query parameters
export const buildAdminTicketParams = (
    filters = {},
    page = ADMIN_DEFAULT_PAGE,
    pageSize = ADMIN_DEFAULT_PAGE_SIZE
) => {
    const values = {
        ...DEFAULT_ADMIN_FILTERS,
        ...filters,
    };

    const safePage =
        Number.isInteger(Number(page)) &&
        Number(page) > 0
            ? Number(page)
            : ADMIN_DEFAULT_PAGE;

    const safePageSize =
        ADMIN_PAGE_SIZE_OPTIONS.includes(
            Number(pageSize)
        )
            ? Number(pageSize)
            : ADMIN_DEFAULT_PAGE_SIZE;

    const params = {
        page: safePage,
        limit: safePageSize,
    };

    const search =
        typeof values.search === "string"
            ? values.search.trim()
            : "";

    if (search) {
        params.search = search;
    }

    if (
        values.status !== "All" &&
        ADMIN_STATUS_OPTIONS.includes(
            values.status
        )
    ) {
        params.status = values.status;
    }

    if (
        values.priority !== "All" &&
        ADMIN_PRIORITY_OPTIONS.includes(
            values.priority
        )
    ) {
        params.priority = values.priority;
    }

    if (
        values.category !== "All" &&
        ADMIN_CATEGORY_OPTIONS.includes(
            values.category
        )
    ) {
        params.category = values.category;
    }

    return params;
};

// Check whether filters are active
export const hasActiveAdminFilters = (
    filters = {}
) => {
    const values = {
        ...DEFAULT_ADMIN_FILTERS,
        ...filters,
    };

    return (
        Boolean(values.search?.trim()) ||
        values.status !== "All" ||
        values.priority !== "All" ||
        values.category !== "All"
    );
};

// Get assigned agent ID
export const getAssignedAgentId = (ticket) => {
    const agent = ticket?.assignedTo;

    if (!agent) {
        return "";
    }

    if (typeof agent === "string") {
        return agent;
    }

    return String(
        agent._id || agent.id || ""
    );
};

// Get assigned agent name
export const getAssignedAgentName = (ticket) => {
    if (!ticket?.assignedTo) {
        return "Not assigned";
    }

    return ticket.assignedTo?.name ||
        "Support agent";
};

// Get ticket creator name
export const getTicketCreatorName = (ticket) => {
    return ticket?.createdBy?.name ||
        "Unknown user";
};

// Calculate a percentage
export const calculatePercentage = (
    value,
    total
) => {
    const numericValue = Number(value);
    const numericTotal = Number(total);

    if (
        !Number.isFinite(numericValue) ||
        !Number.isFinite(numericTotal) ||
        numericTotal <= 0
    ) {
        return 0;
    }

    return Math.min(
        100,
        Math.max(
            0,
            Math.round(
                (numericValue / numericTotal) * 100
            )
        )
    );
};


// Dashboard status colors
const DASHBOARD_STATUS_COLORS = {
    Open: "#3B82F6",
    "In Progress": "#F59E0B",
    Resolved: "#10B981",
    Closed: "#94A3B8",
};

// Dashboard priority colors
const DASHBOARD_PRIORITY_COLORS = {
    Low: "#10B981",
    Medium: "#3B82F6",
    High: "#F59E0B",
    Critical: "#EF4444",
};

const DASHBOARD_PRIORITY_RANK = {
    Low: 1,
    Medium: 2,
    High: 3,
    Critical: 4,
};

// Convert valid numbers
const toDashboardNumber = (value) => {
    if (value === null || value === undefined || value === "") {
        return 0;
    }

    const number = Number(value);

    return Number.isFinite(number)
        ? Math.max(0, number)
        : 0;
};

// Convert backend distribution for charts
const prepareDistribution = (
    distribution,
    colors
) => {
    if (!Array.isArray(distribution)) {
        return [];
    }

    return distribution
        .filter((item) => item && typeof item.name === "string")
        .map((item) => ({
            name: item.name,
            value: toDashboardNumber(item.count),
            color: colors[item.name] || "#94A3B8",
        }));
};

// Prepare dashboard statistics
export const prepareAdminDashboardData = (
    analytics
) => {
    if (!analytics?.summary) {
        return null;
    }

    const summary = analytics.summary;

    return {
        generatedAt: analytics.generatedAt || null,

        summary: {
            totalTickets: toDashboardNumber(
                summary.totalTickets
            ),
            openTickets: toDashboardNumber(
                summary.openTickets
            ),
            inProgressTickets: toDashboardNumber(
                summary.inProgressTickets
            ),
            resolvedTickets: toDashboardNumber(
                summary.resolvedTickets
            ),
            closedTickets: toDashboardNumber(
                summary.closedTickets
            ),
            activeTickets: toDashboardNumber(
                summary.activeTickets
            ),
            completedTickets: toDashboardNumber(
                summary.completedTickets
            ),
            escalatedTickets: toDashboardNumber(
                summary.escalatedTickets
            ),
            overdueTickets: toDashboardNumber(
                summary.overdueTickets
            ),
            unassignedActiveTickets: toDashboardNumber(
                summary.unassignedActiveTickets
            ),
            completionRate: toDashboardNumber(
                summary.completionRate
            ),
            averageResolutionHours:
                summary.averageResolutionHours == null
                    ? null
                    : toDashboardNumber(
                        summary.averageResolutionHours
                    ),
            measuredResolutionTickets: toDashboardNumber(
                summary.measuredResolutionTickets
            ),
            reopenedTickets: toDashboardNumber(
                summary.reopenedTickets
            ),
            totalReopens: toDashboardNumber(
                summary.totalReopens
            ),
            reopenRate: toDashboardNumber(
                summary.reopenRate
            ),
        },

        statusDistribution: prepareDistribution(
            analytics.statusDistribution,
            DASHBOARD_STATUS_COLORS
        ),

        priorityDistribution: prepareDistribution(
            analytics.priorityDistribution,
            DASHBOARD_PRIORITY_COLORS
        ),

        categoryDistribution: prepareDistribution(
            analytics.categoryDistribution,
            {}
        ),
    };
};

// Prepare SLA analytics
export const prepareAdminSLAData = (analytics) => {
    if (!analytics?.active || !analytics?.completed) {
        return null;
    }

    return {
        generatedAt: analytics.generatedAt || null,

        active: {
            total: toDashboardNumber(
                analytics.active.total
            ),
            overdue: toDashboardNumber(
                analytics.active.overdue
            ),
            withinSLA: toDashboardNumber(
                analytics.active.withinSLA
            ),
        },

        completed: {
            total: toDashboardNumber(
                analytics.completed.total
            ),
            metSLA: toDashboardNumber(
                analytics.completed.metSLA
            ),
            breachedSLA: toDashboardNumber(
                analytics.completed.breachedSLA
            ),
        },

        escalatedTickets: toDashboardNumber(
            analytics.escalatedTickets
        ),

        ticketsWithoutDeadline: toDashboardNumber(
            analytics.ticketsWithoutDeadline
        ),

        complianceRate:
            analytics.complianceRate == null
                ? null
                : toDashboardNumber(
                    analytics.complianceRate
                ),
    };
};

// Sort recent tickets
export const getAdminRecentTickets = (
    tickets = [],
    limit = 5
) => {
    if (!Array.isArray(tickets)) {
        return [];
    }

    return [...tickets]
        .sort((first, second) => {
            const firstTime =
                Date.parse(first.createdAt) || 0;

            const secondTime =
                Date.parse(second.createdAt) || 0;

            return secondTime - firstTime;
        })
        .slice(0, limit);
};

// Get valid SLA deadline
const getDeadlineTime = (ticket) => {
    if (!ticket?.slaDeadline) {
        return Infinity;
    }

    const deadline = Date.parse(
        ticket.slaDeadline
    );

    return Number.isFinite(deadline)
        ? deadline
        : Infinity;
};

// Prepare tickets requiring attention
export const getAttentionTickets = (
    tickets = [],
    limit = 5,
    currentTime = Date.now()
) => {
    if (!Array.isArray(tickets)) {
        return [];
    }

    const uniqueTickets = new Map();

    tickets.forEach((ticket) => {
        if (ticket?._id) {
            uniqueTickets.set(
                String(ticket._id),
                ticket
            );
        }
    });

    return [...uniqueTickets.values()]
        .filter((ticket) => {
            return (
                isAdminActiveTicket(ticket) &&
                (
                    ticket.priority === "Critical" ||
                    ticket.priority === "High" ||
                    ticket.isEscalated === true ||
                    getDeadlineTime(ticket) <= currentTime
                )
            );
        })
        .sort((first, second) => {
            const firstEscalated =
                Number(first.isEscalated === true);

            const secondEscalated =
                Number(second.isEscalated === true);

            if (firstEscalated !== secondEscalated) {
                return secondEscalated - firstEscalated;
            }

            const firstOverdue = Number(
                getDeadlineTime(first) <= currentTime
            );

            const secondOverdue = Number(
                getDeadlineTime(second) <= currentTime
            );

            if (firstOverdue !== secondOverdue) {
                return secondOverdue - firstOverdue;
            }

            const priorityDifference =
                (DASHBOARD_PRIORITY_RANK[second.priority] || 0) -
                (DASHBOARD_PRIORITY_RANK[first.priority] || 0);

            if (priorityDifference !== 0) {
                return priorityDifference;
            }

            const firstDeadline = getDeadlineTime(first);
            const secondDeadline = getDeadlineTime(second);

            if (firstDeadline !== secondDeadline) {
                return firstDeadline - secondDeadline;
            }

            return (
                (Date.parse(second.createdAt) || 0) -
                (Date.parse(first.createdAt) || 0)
            );
        })
        .slice(0, limit);
};


// Normalize a non-negative integer
const toPaginationInteger = (
    value,
    fallback = null
) => {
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

// Prepare server-side pagination
export const normalizeAdminPagination = (
    response,
    requestedPage = ADMIN_DEFAULT_PAGE,
    requestedPageSize = ADMIN_DEFAULT_PAGE_SIZE
) => {
    const pagination = response?.pagination || {};

    const totalItems = toPaginationInteger(
        pagination.totalTickets ??
        pagination.totalItems ??
        pagination.total ??
        response?.totalTickets ??
        response?.total
    );

    const currentPage = Math.max(
        1,
        toPaginationInteger(
            pagination.currentPage ??
            pagination.page ??
            response?.currentPage ??
            response?.page,
            requestedPage
        )
    );

    const pageSize = Math.max(
        1,
        toPaginationInteger(
            pagination.limit ??
            pagination.pageSize ??
            response?.limit,
            requestedPageSize
        )
    );

    const returnedCount =
        Array.isArray(response?.tickets)
            ? response.tickets.length
            : 0;

    // A complete record count is required
    if (totalItems === null) {
        throw new Error(
            "The server did not return a valid total ticket count."
        );
    }

    const totalPages = Math.max(
        1,
        Math.ceil(totalItems / pageSize)
    );

    const startItem =
        returnedCount === 0
            ? 0
            : (currentPage - 1) * pageSize + 1;

    const endItem =
        returnedCount === 0
            ? 0
            : Math.min(
                totalItems,
                startItem + returnedCount - 1
            );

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
