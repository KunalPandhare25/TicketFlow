
import api from "./axiosInstance.js";

// Register new user
export const registerUser = async (userData) => {
    const response = await api.post(
        "/auth/register",
        userData
    );

    return response.data;
};

// Login user or administrator
export const loginUser = async (credentials) => {
    const response = await api.post(
        "/auth/login",
        credentials
    );

    return response.data;
};

// Get authenticated user profile
export const getCurrentUser = async () => {
    const response = await api.get("/auth/me");

    return response.data;
};
