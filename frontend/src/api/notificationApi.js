
import api from "./axiosInstance.js";

// Retrieve notifications
export const getNotifications = async (
    filters = {},
    signal
) => {
    const response = await api.get(
        "/notifications",
        {
            params: filters,
            signal,
        }
    );

    return response.data;
};

// Retrieve unread notification count
export const getUnreadCount = async (signal) => {
    const response = await api.get(
        "/notifications/unread-count",
        { signal }
    );

    return response.data;
};

// Mark an individual notification as read
export const markAsRead = async (id) => {
    const response = await api.patch(
        `/notifications/${id}/read`
    );

    return response.data;
};

// Mark all notifications as read
export const markAllAsRead = async () => {
    const response = await api.patch(
        "/notifications/read-all"
    );

    return response.data;
};

// Delete an individual notification
export const deleteNotification = async (id) => {
    const response = await api.delete(
        `/notifications/${id}`
    );

    return response.data;
};
