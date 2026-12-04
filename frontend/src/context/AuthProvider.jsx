
import { useEffect, useState } from "react";
import AuthContext from "./AuthContext.js";

import {
    loginUser,
    registerUser,
    getCurrentUser,
} from "../api/authApi.js";

import {
    getToken,
    setToken,
    removeToken,
} from "../utils/tokenStorage.js";

const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Restore existing session
    useEffect(() => {
        let active = true;

        const restoreSession = async () => {
            try {
                if (!getToken()) return;

                const response = await getCurrentUser();

                if (active) {
                    setUser(response.user);
                }

            } catch (error) {
                if (active) {
                    if (error.response?.status === 401) {
                        removeToken();
                    }

                    setUser(null);
                }

            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        const handleUnauthorized = () => {
            setUser(null);
            setLoading(false);
        };

        window.addEventListener(
            "ticketflow:unauthorized",
            handleUnauthorized
        );

        restoreSession();

        return () => {
            active = false;

            window.removeEventListener(
                "ticketflow:unauthorized",
                handleUnauthorized
            );
        };

    }, []);

    // Common login for user and administrator
    const login = async (credentials) => {

        const response = await loginUser(credentials);

        if (!response.token) {
            throw new Error("Authentication token missing");
        }

        setToken(response.token);

        try {
            const profile = await getCurrentUser();

            if (!profile.user) {
                throw new Error("Unable to retrieve profile");
            }

            setUser(profile.user);

            return profile.user;

        } catch (error) {
            removeToken();
            setUser(null);

            throw error;
        }
    };

    // User registration
    const register = async (userData) => {
        return registerUser({
            name: userData.name,
            email: userData.email,
            password: userData.password,
        });
    };

    // Logout
    const logout = () => {
        removeToken();
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                login,
                register,
                logout,
                isAuthenticated: Boolean(user),
                isAdmin: user?.role === "admin",
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export default AuthProvider;
