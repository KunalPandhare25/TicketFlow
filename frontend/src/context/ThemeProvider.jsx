
import { useEffect, useState } from "react";

import ThemeContext from "./ThemeContext.js";

const THEME_KEY = "ticketflow_theme";

// Get saved theme
const getInitialTheme = () => {
    try {
        const savedTheme = localStorage.getItem(THEME_KEY);

        if (savedTheme === "light" || savedTheme === "dark") {
            return savedTheme;
        }
    } catch {
        return "light";
    }

    return "light";
};

const ThemeProvider = ({ children }) => {
    const [theme, setTheme] = useState(getInitialTheme);

    const isDark = theme === "dark";

    // Apply theme to document
    useEffect(() => {
        document.documentElement.classList.toggle("dark", isDark);

        try {
            localStorage.setItem(THEME_KEY, theme);
        } catch {
            // Continue without saving preference
        }
    }, [theme, isDark]);

    // Toggle theme
    const toggleTheme = () => {
        setTheme((previous) =>
            previous === "light" ? "dark" : "light"
        );
    };

    const value = {
        theme,
        isDark,
        toggleTheme,
    };

    return (
        <ThemeContext.Provider value={value}>
            {children}
        </ThemeContext.Provider>
    );
};

export default ThemeProvider;
