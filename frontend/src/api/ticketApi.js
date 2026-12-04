
import api from "./axiosInstance.js";

// Create ticket
export const createTicket = async (ticketData) => {
    const response = await api.post("/tickets", ticketData);

    return response.data;
};

// Get logged-in user's tickets
export const getMyTickets = async () => {
    const response = await api.get("/tickets");

    return response.data;
};

// Get ticket details
export const getTicketById = async (id) => {
    const response = await api.get(`/tickets/${id}`);

    return response.data;
};

// Update ticket
export const updateTicket = async (id, ticketData) => {
    const response = await api.patch(
        `/tickets/${id}`,
        ticketData
    );

    return response.data;
};

// Delete ticket
export const deleteTicket = async (id) => {
    const response = await api.delete(`/tickets/${id}`);

    return response.data;
};

// Preview smart classification
export const previewClassification = async (ticketData) => {
    const response = await api.post(
        "/tickets/classify",
        ticketData
    );

    return response.data;
};

// Get ticket activity timeline
export const getTicketActivity = async (id) => {
    const response = await api.get(`/tickets/${id}/activity`);

    return response.data;
};

// Add ticket comment
export const addComment = async (id, message) => {
    const response = await api.post(
        `/tickets/${id}/comments`,
        { message }
    );

    return response.data;
};

// Get ticket comments
export const getTicketComments = async (id) => {
    const response = await api.get(`/tickets/${id}/comments`);

    return response.data;
};
