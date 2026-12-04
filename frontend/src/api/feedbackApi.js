
import api from "./axiosInstance.js";

// Reopen a completed ticket
export const reopenTicket = async (ticketId, reason) => {
    const response = await api.patch(
        `/tickets/${ticketId}/reopen`,
        { reason }
    );

    return response.data;
};

// Submit ticket feedback
export const submitFeedback = async (ticketId, data) => {
    const response = await api.post(
        `/tickets/${ticketId}/feedback`,
        data
    );

    return response.data;
};

// Retrieve ticket feedback history
export const getTicketFeedback = async (ticketId, signal) => {
    const response = await api.get(
        `/tickets/${ticketId}/feedback`,
        { signal }
    );

    return response.data;
};
