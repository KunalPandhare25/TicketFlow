
import {
    PRIORITY_RANK,
    DEFAULT_TICKET_FILTERS,
    DEFAULT_PAGE_SIZE,
} from "../config/ticketConfig.js";

// Check ticket permissions
export const canEditTicket = (ticket) => {
    return ticket?.status === "Open";
};

export const canDeleteTicket = (ticket) => {
    return ticket?.status === "Open";
};

export const canReopenTicket = (ticket) => {
    return ["Resolved", "Closed"].includes(
        ticket?.status
    );
};

export const canCommentOnTicket = (ticket) => {
    return ["Open", "In Progress", "Resolved"].includes(
        ticket?.status
    );
};

// Convert date into timestamp
const getTimestamp = (date) => {
    const timestamp = new Date(date).getTime();

    return Number.isFinite(timestamp)
        ? timestamp
        : 0;
};

// Search and filter tickets
export const filterTickets = (
    tickets = [],
    filters = {}
) => {
    const {
        search,
        status,
        priority,
        category,
    } = {
        ...DEFAULT_TICKET_FILTERS,
        ...filters,
    };

    const query = String(search || "")
        .trim()
        .toLowerCase();

    return tickets.filter((ticket) => {
        const searchableText = [
            ticket.ticketId,
            ticket.title,
            ticket.description,
            ticket.category,
        ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();

        const matchesSearch =
            !query ||
            searchableText.includes(query);

        const matchesStatus =
            status === "All" ||
            ticket.status === status;

        const matchesPriority =
            priority === "All" ||
            ticket.priority === priority;

        const matchesCategory =
            category === "All" ||
            ticket.category === category;

        return (
            matchesSearch &&
            matchesStatus &&
            matchesPriority &&
            matchesCategory
        );
    });
};

// Sort tickets without modifying original data
export const sortTickets = (
    tickets = [],
    sortBy = "newest"
) => {
    return [...tickets].sort((a, b) => {
        switch (sortBy) {
            case "oldest":
                return (
                    getTimestamp(a.createdAt) -
                    getTimestamp(b.createdAt)
                );

            case "priority-high":
                return (
                    (PRIORITY_RANK[b.priority] || 0) -
                    (PRIORITY_RANK[a.priority] || 0) ||
                    getTimestamp(b.createdAt) -
                    getTimestamp(a.createdAt)
                );

            case "priority-low":
                return (
                    (PRIORITY_RANK[a.priority] || 0) -
                    (PRIORITY_RANK[b.priority] || 0) ||
                    getTimestamp(b.createdAt) -
                    getTimestamp(a.createdAt)
                );

            case "recently-updated":
                return (
                    getTimestamp(b.updatedAt) -
                    getTimestamp(a.updatedAt)
                );

            case "newest":
            default:
                return (
                    getTimestamp(b.createdAt) -
                    getTimestamp(a.createdAt)
                );
        }
    });
};

// Paginate tickets
export const paginateTickets = (
    tickets = [],
    page = 1,
    pageSize = DEFAULT_PAGE_SIZE
) => {
    const safePageSize = Math.max(
        1,
        Math.floor(Number(pageSize)) ||
            DEFAULT_PAGE_SIZE
    );

    const totalItems = tickets.length;

    const totalPages = Math.max(
        1,
        Math.ceil(totalItems / safePageSize)
    );

    const currentPage = Math.min(
        Math.max(
            1,
            Math.floor(Number(page)) || 1
        ),
        totalPages
    );

    const startIndex =
        (currentPage - 1) * safePageSize;

    const endIndex = Math.min(
        startIndex + safePageSize,
        totalItems
    );

    return {
        tickets: tickets.slice(
            startIndex,
            endIndex
        ),
        currentPage,
        totalPages,
        totalItems,
        pageSize: safePageSize,
        startItem:
            totalItems === 0
                ? 0
                : startIndex + 1,
        endItem: endIndex,
        hasPreviousPage: currentPage > 1,
        hasNextPage: currentPage < totalPages,
    };
};

// Calculate ticket list statistics
export const getTicketListStats = (
    tickets = []
) => {
    return {
        total: tickets.length,

        open: tickets.filter(
            (ticket) => ticket.status === "Open"
        ).length,

        inProgress: tickets.filter(
            (ticket) =>
                ticket.status === "In Progress"
        ).length,

        resolved: tickets.filter(
            (ticket) =>
                ticket.status === "Resolved"
        ).length,

        closed: tickets.filter(
            (ticket) =>
                ticket.status === "Closed"
        ).length,

        completed: tickets.filter(
            (ticket) =>
                ["Resolved", "Closed"].includes(
                    ticket.status
                )
        ).length,
    };
};
