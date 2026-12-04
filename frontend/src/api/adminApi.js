
import api from "./axiosInstance.js";

// Get all tickets
export const getAllTickets = async (
    filters = {},
    signal
) => {
    const response = await api.get(
        "/admin/tickets",
        {
            params: filters,
            signal,
        }
    );

    return response.data;
};



// Update ticket status
export const updateTicketStatus = async (id, status) => {
    const response = await api.patch(
        `/admin/tickets/${id}/status`,
        { status }
    );

    return response.data;
};


// Update ticket priority
export const updateTicketPriority = async (id, priority) => {
    const response = await api.patch(
        `/admin/tickets/${id}/priority`,
        { priority }
    );

    return response.data;
};


// 4. Assign ticket to administrator
export const assignTicket = async (
    id,
    adminId
) => {
    const response = await api.patch(
        `/admin/tickets/${id}/assign`,
        { adminId }
    );

    return response.data;
};


// Get eligible support agents
export const getSupportAgents = async (signal) => {
    const response = await api.get(
        "/admin/agents",
        { signal }
    );

    return response.data;
};
