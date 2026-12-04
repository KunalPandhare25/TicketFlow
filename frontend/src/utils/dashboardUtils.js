
const ACTIVE_STATUSES = ["Open", "In Progress"];
const COMPLETED_STATUSES = ["Resolved", "Closed"];

const ONE_HOUR = 60 * 60 * 1000;

// Calculate ticket statistics
export const getTicketStats = (tickets = []) => {
    const stats = {
        totalTickets: tickets.length,
        openTickets: 0,
        inProgressTickets: 0,
        resolvedTickets: 0,
        closedTickets: 0,
        activeTickets: 0,
        completedTickets: 0,
        escalatedTickets: 0,
        reopenedTickets: 0,
        completionRate: 0,
    };

    tickets.forEach((ticket) => {
        switch (ticket.status) {
            case "Open":
                stats.openTickets++;
                break;

            case "In Progress":
                stats.inProgressTickets++;
                break;

            case "Resolved":
                stats.resolvedTickets++;
                break;

            case "Closed":
                stats.closedTickets++;
                break;

            default:
                break;
        }

        if (ACTIVE_STATUSES.includes(ticket.status)) {
            stats.activeTickets++;
        }

        if (COMPLETED_STATUSES.includes(ticket.status)) {
            stats.completedTickets++;
        }

        if (ticket.isEscalated) {
            stats.escalatedTickets++;
        }

        if (ticket.reopenCount > 0) {
            stats.reopenedTickets++;
        }
    });

    stats.completionRate =
        stats.totalTickets > 0
            ? Math.round(
                (stats.completedTickets / stats.totalTickets) * 100
            )
            : 0;

    return stats;
};

// Get ticket status distribution
export const getStatusDistribution = (tickets = []) => {
    const stats = getTicketStats(tickets);

    return [
        {
            name: "Open",
            value: stats.openTickets,
            color: "#3B82F6",
        },
        {
            name: "In Progress",
            value: stats.inProgressTickets,
            color: "#F59E0B",
        },
        {
            name: "Resolved",
            value: stats.resolvedTickets,
            color: "#10B981",
        },
        {
            name: "Closed",
            value: stats.closedTickets,
            color: "#94A3B8",
        },
    ];
};

// Calculate SLA overview
export const getSLAOverview = (
    tickets = [],
    currentTime = Date.now()
) => {
    const overview = {
        totalActive: 0,
        withinSLA: 0,
        dueSoon: 0,
        overdue: 0,
        withoutDeadline: 0,
        escalated: 0,
    };

    tickets.forEach((ticket) => {
        if (!ACTIVE_STATUSES.includes(ticket.status)) {
            return;
        }

        overview.totalActive++;

        if (ticket.isEscalated) {
            overview.escalated++;
        }

        if (!ticket.slaDeadline) {
            overview.withoutDeadline++;
            return;
        }

        const deadline = new Date(
            ticket.slaDeadline
        ).getTime();

        if (!Number.isFinite(deadline)) {
            overview.withoutDeadline++;
            return;
        }

        const remainingTime = deadline - currentTime;

        if (remainingTime <= 0) {
            overview.overdue++;
        } else if (remainingTime <= ONE_HOUR) {
            overview.dueSoon++;
        } else {
            overview.withinSLA++;
        }
    });

    return overview;
};

// Get recent tickets
export const getRecentTickets = (
    tickets = [],
    limit = 5
) => {
    return [...tickets]
        .sort(
            (first, second) =>
                new Date(second.createdAt).getTime() -
                new Date(first.createdAt).getTime()
        )
        .slice(0, limit);
};

// Get priority distribution
export const getPriorityDistribution = (tickets = []) => {
    const priorities = [
        {
            name: "Low",
            color: "#10B981",
        },
        {
            name: "Medium",
            color: "#3B82F6",
        },
        {
            name: "High",
            color: "#F59E0B",
        },
        {
            name: "Critical",
            color: "#EF4444",
        },
    ];

    return priorities.map((priority) => ({
        ...priority,
        value: tickets.filter(
            (ticket) => ticket.priority === priority.name
        ).length,
    }));
};

// Format dates
export const formatDashboardDate = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return "—";
    }

    return parsedDate.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
};
