
import {
    useState,
    useEffect,
    useRef,
    useCallback,
    useMemo,
} from "react";

import NotificationContext from "./NotificationContext.js";
import useAuth from "../hooks/useAuth.js";

import {
    getNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
} from "../api/notificationApi.js";

import {
    NOTIFICATION_DROPDOWN_LIMIT,
} from "../config/notificationConfig.js";

import {
    sortNotifications,
} from "../utils/notificationUtils.js";

import {
    getErrorMessage,
} from "../utils/errorHandler.js";

import useAutoRefresh from "../hooks/useAutoRefresh.js";

import {
    POLLING_INTERVALS,
} from "../config/pollingConfig.js";

// Create notification state for the current session
const createInitialState = (enabled) => ({
    notifications: [],
    unreadCount: 0,
    totalNotifications: null,
    loading: enabled,
    refreshing: false,
    error: "",
    refreshError: "",
    lastUpdated: null,
});

// Manage notification state for one authenticated session
const NotificationSession = ({
    enabled,
    children,
}) => {
    const [state, setState] = useState(
        () => createInitialState(enabled)
    );

    const [revision, setRevision] = useState(0);
    const [activeAction, setActiveAction] = useState(null);
    const [actionError, setActionError] = useState("");

    const mountedRef = useRef(false);
    const controllerRef = useRef(null);
    const hasLoadedRef = useRef(false);
    const mutationRef = useRef(false);

    // Retrieve recent notifications and the total unread count
    const refreshNotifications = useCallback(async () => {
        if (!enabled || !mountedRef.current) {
            return false;
        }

        if (
            controllerRef.current &&
            !controllerRef.current.signal.aborted
        ) {
            return false;
        }

        const controller = new AbortController();

        controllerRef.current = controller;

        const isCurrentRequest = () =>
            mountedRef.current &&
            controllerRef.current === controller &&
            !controller.signal.aborted;

        setState((previous) => ({
            ...previous,
            loading: !hasLoadedRef.current,
            refreshing: hasLoadedRef.current,
            error: "",
            refreshError: "",
        }));

        try {
            const response = await getNotifications(
                {
                    page: 1,
                    limit: NOTIFICATION_DROPDOWN_LIMIT,
                },
                controller.signal
            );

            if (!isCurrentRequest()) {
                return false;
            }

            if (
                !response?.success ||
                !Array.isArray(response.notifications)
            ) {
                throw new Error(
                    "Invalid notification response."
                );
            }

            const unreadCount = response.unreadCount;

            if (
                !Number.isSafeInteger(unreadCount) ||
                unreadCount < 0
            ) {
                throw new Error(
                    "Invalid unread notification count."
                );
            }

            const totalNotifications =
                response.pagination?.totalNotifications;

            if (
                !Number.isSafeInteger(totalNotifications) ||
                totalNotifications < unreadCount
            ) {
                throw new Error(
                    "Invalid total notification count."
                );
            }

            hasLoadedRef.current = true;

            setState({
                notifications: sortNotifications(
                    response.notifications
                ),
                unreadCount,
                totalNotifications,
                loading: false,
                refreshing: false,
                error: "",
                refreshError: "",
                lastUpdated: new Date(),
            });

            return true;

        } catch (error) {
            if (!isCurrentRequest()) {
                return false;
            }

            const message = getErrorMessage(error);

            const status = error.response?.status;

            if (status === 401 || status === 403) {
                hasLoadedRef.current = false;

                setState({
                    ...createInitialState(false),
                    error: message,
                });
            } else {
                setState((previous) => ({
                    ...previous,
                    error: hasLoadedRef.current
                        ? ""
                        : message,
                    refreshError: hasLoadedRef.current
                        ? message
                        : "",
                }));
            }

            return false;

        } finally {
            if (isCurrentRequest()) {
                controllerRef.current = null;

                setState((previous) => ({
                    ...previous,
                    loading: false,
                    refreshing: false,
                }));
            }
        }
    }, [enabled]);

    // Load notifications for the authenticated account
    useEffect(() => {
        mountedRef.current = true;

        const timer = enabled
            ? setTimeout(() => {
                void refreshNotifications();
            }, 0)
            : null;

        return () => {
            mountedRef.current = false;

            if (timer !== null) {
                clearTimeout(timer);
            }

            controllerRef.current?.abort();
            controllerRef.current = null;
        };
    }, [enabled, refreshNotifications]);

    // Automatically synchronize notification data
    useAutoRefresh({
        refresh: refreshNotifications,
        interval: POLLING_INTERVALS.NOTIFICATION_COUNT,
        enabled:
            enabled &&
            !activeAction,
    });

    // Clear notification action errors
    const clearActionError = useCallback(() => {
        setActionError("");
    }, []);

    // Execute a shared notification operation
    const executeAction = useCallback(
        async (action, apiFunction, id = null) => {
            if (
                !enabled ||
                !mountedRef.current ||
                mutationRef.current
            ) {
                return false;
            }

            mutationRef.current = true;

            setActiveAction({ type: action, id });
            setActionError("");

            try {
                const response = await apiFunction();

                if (!response?.success) {
                    throw new Error(
                        response?.message ||
                        "Notification operation failed."
                    );
                }

                if (!mountedRef.current) {
                    return true;
                }

                // Cancel outdated notification retrieval
                controllerRef.current?.abort();
                controllerRef.current = null;

                // Reload active notification lists
                setRevision((previous) => previous + 1);

                // Synchronize recent notifications and unread count
                await refreshNotifications();

                return true;

            } catch (error) {
                if (mountedRef.current) {
                    setActionError(
                        getErrorMessage(error)
                    );
                }

                return false;

            } finally {
                mutationRef.current = false;

                if (mountedRef.current) {
                    setActiveAction(null);
                }
            }
        },
        [enabled, refreshNotifications]
    );

    // Mark one notification as read
    const markNotificationAsRead = useCallback(
        (id) => {
            if (!id) {
                return Promise.resolve(false);
            }

            return executeAction(
                "read",
                () => markAsRead(id),
                id
            );
        },
        [executeAction]
    );

    // Mark every notification as read
    const markAllNotificationsAsRead = useCallback(
        () => executeAction(
            "readAll",
            markAllAsRead
        ),
        [executeAction]
    );

    // Remove one notification
    const removeNotification = useCallback(
        (id) => {
            if (!id) {
                return Promise.resolve(false);
            }

            return executeAction(
                "delete",
                () => deleteNotification(id),
                id
            );
        },
        [executeAction]
    );

    // Share notification state and actions
    const value = useMemo(() => ({
        recentNotifications: state.notifications,
        unreadCount: state.unreadCount,
        totalNotifications: state.totalNotifications,
        loading: state.loading,
        refreshing: state.refreshing,
        error: state.error,
        refreshError: state.refreshError,
        lastUpdated: state.lastUpdated,

        revision,
        activeAction,
        isMutating: Boolean(activeAction),
        actionError,

        refreshNotifications,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        removeNotification,
        clearActionError,
    }), [
        state,
        revision,
        activeAction,
        actionError,
        refreshNotifications,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        removeNotification,
        clearActionError,
    ]);

    return (
        <NotificationContext.Provider value={value}>
            {children}
        </NotificationContext.Provider>
    );
};

// Isolate notification state between authenticated accounts
const NotificationProvider = ({ children }) => {
    const { user } = useAuth();

    const enabled = Boolean(user?.id);

    const sessionKey = enabled
        ? `${user.id}:${user.role}`
        : "anonymous";

    return (
        <NotificationSession
            key={sessionKey}
            enabled={enabled}
        >
            {children}
        </NotificationSession>
    );
};

export default NotificationProvider;
