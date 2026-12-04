
import {
    useEffect,
    useRef,
} from "react";

const useAutoRefresh = ({
    refresh,
    interval = 15000,
    enabled = true,
}) => {
    const refreshingRef = useRef(false);

    useEffect(() => {
        if (
            !enabled ||
            typeof refresh !== "function" ||
            !Number.isFinite(interval) ||
            interval <= 0
        ) {
            return;
        }

        let active = true;

        // Execute a background refresh
        const runRefresh = async () => {
            if (
                !active ||
                refreshingRef.current ||
                document.hidden ||
                !navigator.onLine
            ) {
                return;
            }

            refreshingRef.current = true;

            try {
                await refresh();
            } catch (error) {
                console.warn(
                    "Automatic refresh failed:",
                    error
                );
            } finally {
                refreshingRef.current = false;
            }
        };

        // Refresh at the configured interval
        const timer = setInterval(
            runRefresh,
            interval
        );

        // Refresh when the browser tab becomes visible
        const handleVisibilityChange = () => {
            if (!document.hidden) {
                void runRefresh();
            }
        };

        // Refresh when internet connectivity returns
        const handleOnline = () => {
            void runRefresh();
        };

        document.addEventListener(
            "visibilitychange",
            handleVisibilityChange
        );

        window.addEventListener(
            "online",
            handleOnline
        );

        // Clean up timers and event listeners
        return () => {
            active = false;

            clearInterval(timer);

            document.removeEventListener(
                "visibilitychange",
                handleVisibilityChange
            );

            window.removeEventListener(
                "online",
                handleOnline
            );
        };
    }, [
        refresh,
        interval,
        enabled,
    ]);
};

export default useAutoRefresh;
