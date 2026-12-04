
import Ticket from "../models/Ticket.js";
import User from "../models/User.js";

const HOUR_MS = 60 * 60 * 1000;

const ACTIVE_STATUSES = [
    "Open",
    "In Progress",
];

const COMPLETED_STATUSES = [
    "Resolved",
    "Closed",
];

const STATUSES = [
    "Open",
    "In Progress",
    "Resolved",
    "Closed",
];

const PRIORITIES = [
    "Critical",
    "High",
    "Medium",
    "Low",
];

const CATEGORIES = [
    "Technical",
    "Account",
    "Billing",
    "Feature Request",
    "General",
    "Other",
];

// Round values to two decimal places
const round = (value) =>
    Math.round(value * 100) / 100;

// Include categories with zero tickets
const formatDistribution = (results, values) => {
    return values.map((value) => ({
        name: value,
        count:
            results.find(
                (item) => item._id === value
            )?.count ?? 0,
    }));
};


// 1. Dashboard overview
export const getDashboardAnalytics = async () => {
    const now = new Date();

    const [result] = await Ticket.aggregate([
        {
            $facet: {
                status: [
                    {
                        $group: {
                            _id: "$status",
                            count: { $sum: 1 },
                        },
                    },
                ],

                priority: [
                    {
                        $group: {
                            _id: "$priority",
                            count: { $sum: 1 },
                        },
                    },
                ],

                category: [
                    {
                        $group: {
                            _id: "$category",
                            count: { $sum: 1 },
                        },
                    },
                ],

                summary: [
                    {
                        $group: {
                            _id: null,

                            totalTickets: {
                                $sum: 1,
                            },

                            reopenedTickets: {
                                $sum: {
                                    $cond: [
                                        {
                                            $gt: [
                                                {
                                                    $ifNull: [
                                                        "$reopenCount",
                                                        0,
                                                    ],
                                                },
                                                0,
                                            ],
                                        },
                                        1,
                                        0,
                                    ],
                                },
                            },

                            totalReopens: {
                                $sum: {
                                    $ifNull: [
                                        "$reopenCount",
                                        0,
                                    ],
                                },
                            },

                            escalatedTickets: {
                                $sum: {
                                    $cond: [
                                        {
                                            $eq: [
                                                "$isEscalated",
                                                true,
                                            ],
                                        },
                                        1,
                                        0,
                                    ],
                                },
                            },

                            unassignedActiveTickets: {
                                $sum: {
                                    $cond: [
                                        {
                                            $and: [
                                                {
                                                    $in: [
                                                        "$status",
                                                        ACTIVE_STATUSES,
                                                    ],
                                                },
                                                {
                                                    $eq: [
                                                        {
                                                            $ifNull: [
                                                                "$assignedTo",
                                                                null,
                                                            ],
                                                        },
                                                        null,
                                                    ],
                                                },
                                            ],
                                        },
                                        1,
                                        0,
                                    ],
                                },
                            },
                        },
                    },
                ],

                overdue: [
                    {
                        $match: {
                            status: {
                                $in: ACTIVE_STATUSES,
                            },
                            slaDeadline: {
                                $type: "date",
                                $lte: now,
                            },
                        },
                    },
                    {
                        $count: "count",
                    },
                ],

                resolution: [
                    {
                        $match: {
                            status: {
                                $in: COMPLETED_STATUSES,
                            },
                            createdAt: {
                                $type: "date",
                            },
                            resolvedAt: {
                                $type: "date",
                            },
                            $expr: {
                                $gte: [
                                    "$resolvedAt",
                                    {
                                        $ifNull: [
                                            "$slaStartedAt",
                                            "$createdAt",
                                        ],
                                    },
                                ],
                            },
                        },
                    },
                    {
                        $group: {
                            _id: null,

                            averageMilliseconds: {
                                $avg: {
                                    $subtract: [
                                        "$resolvedAt",
                                        {
                                            $ifNull: [
                                                "$slaStartedAt",
                                                "$createdAt",
                                            ],
                                        },
                                    ],
                                },
                            },

                            measuredTickets: {
                                $sum: 1,
                            },
                        },
                    },
                ],
            },
        },
    ]);

    const statusDistribution =
        formatDistribution(
            result.status,
            STATUSES
        );

    const priorityDistribution =
        formatDistribution(
            result.priority,
            PRIORITIES
        );

    const categoryDistribution =
        formatDistribution(
            result.category,
            CATEGORIES
        );

    const summary = result.summary[0] ?? {};
    const resolution = result.resolution[0];

    const totalTickets =
        summary.totalTickets ?? 0;

    const getStatusCount = (status) =>
        statusDistribution.find(
            (item) => item.name === status
        )?.count ?? 0;

    const openTickets =
        getStatusCount("Open");

    const inProgressTickets =
        getStatusCount("In Progress");

    const resolvedTickets =
        getStatusCount("Resolved");

    const closedTickets =
        getStatusCount("Closed");

    const completedTickets =
        resolvedTickets + closedTickets;

    const activeTickets =
        openTickets + inProgressTickets;

    return {
        generatedAt: now,

        summary: {
            totalTickets,
            openTickets,
            inProgressTickets,
            resolvedTickets,
            closedTickets,
            activeTickets,
            completedTickets,

            reopenedTickets:
                summary.reopenedTickets ?? 0,

            totalReopens:
                summary.totalReopens ?? 0,

            reopenRate:
                totalTickets > 0
                    ? round(
                        (summary.reopenedTickets ?? 0) /
                        totalTickets * 100
                    )
                    : 0,

            escalatedTickets:
                summary.escalatedTickets ?? 0,

            overdueTickets:
                result.overdue[0]?.count ?? 0,

            unassignedActiveTickets:
                summary.unassignedActiveTickets ?? 0,

            completionRate:
                totalTickets > 0
                    ? round(
                        completedTickets /
                        totalTickets * 100
                    )
                    : 0,

            averageResolutionHours:
                resolution
                    ? round(
                        resolution.averageMilliseconds /
                        HOUR_MS
                    )
                    : null,

            measuredResolutionTickets:
                resolution?.measuredTickets ?? 0,
        },

        statusDistribution,
        priorityDistribution,
        categoryDistribution,
    };
};


// 2. SLA analytics
export const getSLAAnalytics = async () => {
    const now = new Date();

    const [result] = await Ticket.aggregate([
        {
            $facet: {
                active: [
                    {
                        $match: {
                            status: {
                                $in: ACTIVE_STATUSES,
                            },
                            slaDeadline: {
                                $type: "date",
                            },
                        },
                    },
                    {
                        $group: {
                            _id: null,

                            total: {
                                $sum: 1,
                            },

                            overdue: {
                                $sum: {
                                    $cond: [
                                        {
                                            $lte: [
                                                "$slaDeadline",
                                                now,
                                            ],
                                        },
                                        1,
                                        0,
                                    ],
                                },
                            },
                        },
                    },
                ],

                completed: [
                    {
                        $match: {
                            status: {
                                $in: COMPLETED_STATUSES,
                            },
                            slaDeadline: {
                                $type: "date",
                            },
                            resolvedAt: {
                                $type: "date",
                            },
                        },
                    },
                    {
                        $group: {
                            _id: null,

                            total: {
                                $sum: 1,
                            },

                            metSLA: {
                                $sum: {
                                    $cond: [
                                        {
                                            $lte: [
                                                "$resolvedAt",
                                                "$slaDeadline",
                                            ],
                                        },
                                        1,
                                        0,
                                    ],
                                },
                            },
                        },
                    },
                ],

                escalated: [
                    {
                        $match: {
                            isEscalated: true,
                        },
                    },
                    {
                        $count: "count",
                    },
                ],

                noDeadline: [
                    {
                        $match: {
                            slaDeadline: null,
                        },
                    },
                    {
                        $count: "count",
                    },
                ],
            },
        },
    ]);

    const active = result.active[0] ?? {
        total: 0,
        overdue: 0,
    };

    const completed = result.completed[0] ?? {
        total: 0,
        metSLA: 0,
    };

    return {
        generatedAt: now,

        active: {
            total: active.total,
            overdue: active.overdue,
            withinSLA:
                active.total - active.overdue,
        },

        completed: {
            total: completed.total,
            metSLA: completed.metSLA,

            breachedSLA:
                completed.total - completed.metSLA,
        },

        escalatedTickets:
            result.escalated[0]?.count ?? 0,

        ticketsWithoutDeadline:
            result.noDeadline[0]?.count ?? 0,

        complianceRate:
            completed.total > 0
                ? round(
                    completed.metSLA /
                    completed.total * 100
                )
                : null,
    };
};


// 3. Ticket creation and resolution trends
export const getTicketTrends = async (days = 7) => {
    const now = new Date();

    const today = new Date(now);
    today.setUTCHours(0, 0, 0, 0);

    const startDate = new Date(today);

    startDate.setUTCDate(
        startDate.getUTCDate() - (days - 1)
    );

    const [createdResults, resolvedResults] =
        await Promise.all([
            Ticket.aggregate([
                {
                    $match: {
                        createdAt: {
                            $gte: startDate,
                            $lte: now,
                        },
                    },
                },
                {
                    $group: {
                        _id: {
                            $dateToString: {
                                format: "%Y-%m-%d",
                                date: "$createdAt",
                                timezone: "UTC",
                            },
                        },
                        count: { $sum: 1 },
                    },
                },
                {
                    $sort: { _id: 1 },
                },
            ]),

            Ticket.aggregate([
                {
                    $match: {
                        status: {
                            $in: COMPLETED_STATUSES,
                        },
                        resolvedAt: {
                            $gte: startDate,
                            $lte: now,
                        },
                    },
                },
                {
                    $group: {
                        _id: {
                            $dateToString: {
                                format: "%Y-%m-%d",
                                date: "$resolvedAt",
                                timezone: "UTC",
                            },
                        },
                        count: { $sum: 1 },
                    },
                },
                {
                    $sort: { _id: 1 },
                },
            ]),
        ]);

    const createdMap = new Map(
        createdResults.map((item) => [
            item._id,
            item.count,
        ])
    );

    const resolvedMap = new Map(
        resolvedResults.map((item) => [
            item._id,
            item.count,
        ])
    );

    const trends = [];

    // Fill dates with zero tickets
    for (let i = 0; i < days; i++) {
        const date = new Date(startDate);

        date.setUTCDate(
            startDate.getUTCDate() + i
        );

        const dateKey =
            date.toISOString().slice(0, 10);

        trends.push({
            date: dateKey,

            created:
                createdMap.get(dateKey) ?? 0,

            resolved:
                resolvedMap.get(dateKey) ?? 0,
        });
    }

    return {
        days,
        timezone: "UTC",
        startDate,
        endDate: now,
        trends,
    };
};


// 4. Administrator assignment analytics
export const getAgentAnalytics = async () => {
    const agents = await User.aggregate([
        {
            $match: {
                role: "admin",
            },
        },

        {
            $lookup: {
                from: Ticket.collection.name,

                let: {
                    agentId: "$_id",
                },

                pipeline: [
                    {
                        $match: {
                            $expr: {
                                $eq: [
                                    "$assignedTo",
                                    "$$agentId",
                                ],
                            },
                        },
                    },
                    {
                        $group: {
                            _id: null,

                            totalAssigned: {
                                $sum: 1,
                            },

                            activeTickets: {
                                $sum: {
                                    $cond: [
                                        {
                                            $in: [
                                                "$status",
                                                ACTIVE_STATUSES,
                                            ],
                                        },
                                        1,
                                        0,
                                    ],
                                },
                            },

                            completedTickets: {
                                $sum: {
                                    $cond: [
                                        {
                                            $in: [
                                                "$status",
                                                COMPLETED_STATUSES,
                                            ],
                                        },
                                        1,
                                        0,
                                    ],
                                },
                            },

                            escalatedTickets: {
                                $sum: {
                                    $cond: [
                                        {
                                            $eq: [
                                                "$isEscalated",
                                                true,
                                            ],
                                        },
                                        1,
                                        0,
                                    ],
                                },
                            },
                        },
                    },
                ],

                as: "statistics",
            },
        },

        {
            $unwind: {
                path: "$statistics",
                preserveNullAndEmptyArrays: true,
            },
        },

        {
            $project: {
                _id: 0,
                agentId: "$_id",
                name: 1,

                totalAssigned: {
                    $ifNull: [
                        "$statistics.totalAssigned",
                        0,
                    ],
                },

                activeTickets: {
                    $ifNull: [
                        "$statistics.activeTickets",
                        0,
                    ],
                },

                completedTickets: {
                    $ifNull: [
                        "$statistics.completedTickets",
                        0,
                    ],
                },

                escalatedTickets: {
                    $ifNull: [
                        "$statistics.escalatedTickets",
                        0,
                    ],
                },
            },
        },

        {
            $sort: {
                totalAssigned: -1,
                name: 1,
                agentId: 1,
            },
        },
    ]);

    return agents.map((agent) => ({
        ...agent,

        completionRate:
            agent.totalAssigned > 0
                ? round(
                    agent.completedTickets /
                    agent.totalAssigned * 100
                )
                : 0,
    }));
};
