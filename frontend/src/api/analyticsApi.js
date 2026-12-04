
import api from "./axiosInstance.js";

// Get dashboard analytics
export const getDashboardAnalytics = async (signal) => {
    const response = await api.get(
        "/admin/analytics/dashboard",
        { signal }
    );

    return response.data;
};

// Get SLA performance analytics
export const getSLAAnalytics = async (signal) => {
    const response = await api.get(
        "/admin/analytics/sla",
        { signal }
    );

    return response.data;
};

// Get ticket activity trends
export const getTicketTrends = async (days = 7, signal) => {
    const response = await api.get(
        "/admin/analytics/trends",
        {
            params: { days },
            signal,
        }
    );

    return response.data;
};

// Get agent performance analytics
export const getAgentAnalytics = async (signal) => {
    const response = await api.get(
        "/admin/analytics/agents",
        { signal }
    );

    return response.data;
};

// Get customer feedback analytics
export const getFeedbackAnalytics = async (signal) => {
    const response = await api.get(
        "/admin/analytics/feedback",
        { signal }
    );

    return response.data;
};
