
import Ticket from "../models/Ticket.js";

// Get customer satisfaction analytics
export const getFeedbackAnalytics = async () => {
    const [result] = await Ticket.aggregate([
        {
            $unwind: "$feedbackHistory",
        },

        {
            $facet: {
                summary: [
                    {
                        $group: {
                            _id: null,

                            totalFeedback: {
                                $sum: 1,
                            },

                            averageRating: {
                                $avg: "$feedbackHistory.rating",
                            },

                            satisfiedCustomers: {
                                $sum: {
                                    $cond: [
                                        {
                                            $gte: [
                                                "$feedbackHistory.rating",
                                                4,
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

                distribution: [
                    {
                        $group: {
                            _id: "$feedbackHistory.rating",
                            count: {
                                $sum: 1,
                            },
                        },
                    },
                    {
                        $sort: {
                            _id: 1,
                        },
                    },
                ],
            },
        },
    ]);

    const summary = result.summary[0];

    const totalFeedback =
        summary?.totalFeedback ?? 0;

    const satisfiedCustomers =
        summary?.satisfiedCustomers ?? 0;

    const ratingDistribution = [
        1, 2, 3, 4, 5
    ].map((rating) => ({
        rating,
        count:
            result.distribution.find(
                (item) => item._id === rating
            )?.count ?? 0,
    }));

    return {
        totalFeedback,

        averageRating: totalFeedback
            ? Number(
                summary.averageRating.toFixed(2)
            )
            : null,

        satisfiedCustomers,

        csatScore: totalFeedback
            ? Number(
                (
                    satisfiedCustomers /
                    totalFeedback * 100
                ).toFixed(2)
            )
            : null,

        ratingDistribution,
    };
};
