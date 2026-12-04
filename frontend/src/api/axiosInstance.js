
import axios from "axios";

import {
    getToken,
    removeToken,
} from "../utils/tokenStorage.js";

// Create centralized Axios instance
const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,

    timeout: 30000,

    headers: {
        "Content-Type": "application/json",
    },
});


// Request interceptor
api.interceptors.request.use(
    (config) => {
        const token = getToken();

        // Do not attach an old token to login/register
        const isPublicAuthRequest = [
            "/auth/login",
            "/auth/register",
        ].includes(config.url);

        if (token && !isPublicAuthRequest) {
            config.headers.Authorization =
                `Bearer ${token}`;
        }

        return config;
    },

    (error) => {
        return Promise.reject(error);
    }
);


// Response interceptor
api.interceptors.response.use(
    (response) => {
        return response;
    },

    (error) => {
        const token = getToken();

        const authorization =
            error.config?.headers?.Authorization;

        // Clear the current session if its token is rejected
        if (
            error.response?.status === 401 &&
            token &&
            authorization === `Bearer ${token}`
        ) {
            removeToken();

            window.dispatchEvent(
                new Event("ticketflow:unauthorized")
            );
        }

        return Promise.reject(error);
    }
);

export default api;
