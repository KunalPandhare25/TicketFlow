
import { Moon, Sun } from "lucide-react";

import useTheme from "../../hooks/useTheme.js";

const ThemeToggle = () => {
    const { isDark, toggleTheme } = useTheme();

    return (
        <button
            type="button"
            onClick={toggleTheme}
            aria-label={
                isDark
                    ? "Switch to light mode"
                    : "Switch to dark mode"
            }
            title={
                isDark
                    ? "Switch to light mode"
                    : "Switch to dark mode"
            }
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-all hover:border-violet-300 hover:bg-violet-50 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:border-white/10 dark:bg-white/5 dark:text-violet-200 dark:hover:bg-violet-500/15"
        >
            {isDark ? (
                <Sun size={19} />
            ) : (
                <Moon size={19} />
            )}
        </button>
    );
};

export default ThemeToggle;
