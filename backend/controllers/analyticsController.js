
import {
    getDashboardAnalytics,
    getSLAAnalytics,
    getTicketTrends,
    getAgentAnalytics,
} from "../services/analyticsService.js";

import {
    getFeedbackAnalytics,
} from "../services/feedbackService.js";


// Get dashboard overview
export const getDashboard = async (req, res) => {
    try {
        const analytics =
            await getDashboardAnalytics();

        return res.status(200).json({
            success: true,
            analytics,
        });

    } catch (error) {
        console.error(
            "Dashboard analytics error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};


// Get SLA statistics
export const getSLAStats = async (req, res) => {
    try {
        const analytics =
            await getSLAAnalytics();

        return res.status(200).json({
            success: true,
            analytics,
        });

    } catch (error) {
        console.error(
            "SLA analytics error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};


// Get ticket trends
export const getTrends = async (req, res) => {
    try {
        const { days = "7" } = req.query;

        if (typeof days !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid days value",
            });
        }

        const numberOfDays = Number(days);

        if (
            !Number.isSafeInteger(numberOfDays) ||
            numberOfDays < 1 ||
            numberOfDays > 90
        ) {
            return res.status(400).json({
                success: false,
                message:
                    "Days must be an integer between 1 and 90",
            });
        }

        const analytics =
            await getTicketTrends(numberOfDays);

        return res.status(200).json({
            success: true,
            analytics,
        });

    } catch (error) {
        console.error(
            "Ticket trends error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};


// Get administrator performance
export const getAgents = async (req, res) => {
    try {
        const agents =
            await getAgentAnalytics();

        return res.status(200).json({
            success: true,
            count: agents.length,
            agents,
        });

    } catch (error) {
        console.error(
            "Agent analytics error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};


export const getFeedbackStats = async (req, res) => {
    try {
        const analytics =
            await getFeedbackAnalytics();

        return res.status(200).json({
            success: true,
            analytics,
        });

    } catch (error) {
        console.error(
            "Feedback analytics error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};
