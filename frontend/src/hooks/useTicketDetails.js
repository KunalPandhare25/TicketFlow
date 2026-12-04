
import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react";

import useAuth from "./useAuth.js";
import useAutoRefresh from "./useAutoRefresh.js";

import {
    POLLING_INTERVALS,
} from "../config/pollingConfig.js";

import {
    getTicketById,
    getTicketActivity,
} from "../api/ticketApi.js";

import {
    getErrorMessage,
} from "../utils/errorHandler.js";

// Initial ticket details state
const createInitialState = (key = "") => ({
    key,
    ticket: null,
    activities: [],
    loading: true,
    refreshing: false,
    error: "",
    refreshError: "",
    activityError: "",
    lastUpdated: null,
});

// Remove duplicate activity records
const getUniqueActivities = (activities) => {
    if (!Array.isArray(activities)) {
        return [];
    }

    const activityMap = new Map();

    activities.forEach((activity) => {
        if (activity?._id) {
            activityMap.set(
                String(activity._id),
                activity
            );
        }
    });

    return Array.from(activityMap.values());
};

const useTicketDetails = (id) => {
    const { user } = useAuth();

    const userId = user?.id;

    const requestKey = `${userId || ""}:${id || ""}`;

    const [state, setState] = useState(() =>
        createInitialState(requestKey)
    );

    const sessionRef = useRef(null);

    // Fetch ticket details and activities
    const fetchDetails = useCallback(
        async (session, isRefresh = false) => {
            if (!session?.active || session.fetching) {
                return false;
            }

            session.fetching = true;

            const isCurrentSession = () =>
                session.active &&
                sessionRef.current === session;

            setState((previous) => {
                const current =
                    previous.key === session.key
                        ? previous
                        : createInitialState(session.key);

                return {
                    ...current,
                    loading: !current.ticket,
                    refreshing: isRefresh,
                    error: "",
                    refreshError: "",
                };
            });

            try {
                if (!session.id || !session.userId) {
                    throw new Error(
                        "Invalid ticket or user session."
                    );
                }

                const [ticketResult, activityResult] =
                    await Promise.allSettled([
                        getTicketById(session.id),
                        getTicketActivity(session.id),
                    ]);

                if (!isCurrentSession()) {
                    return false;
                }

                // Validate ticket response
                if (ticketResult.status === "rejected") {
                    throw ticketResult.reason;
                }

                const ticketResponse = ticketResult.value;

                if (
                    !ticketResponse.success ||
                    !ticketResponse.ticket
                ) {
                    throw new Error(
                        ticketResponse.message ||
                        "Unable to load ticket."
                    );
                }

                // Validate activity response
                let activities = null;
                let activityError = "";

                if (
                    activityResult.status === "fulfilled" &&
                    activityResult.value.success &&
                    Array.isArray(
                        activityResult.value.activities
                    )
                ) {
                    const rawActivities =
                        activityResult.value.activities;

                    // Store only unique activity records
                    activities = getUniqueActivities(
                        rawActivities
                    );

                    // Log invalid or duplicate records during development
                    if (
                        import.meta.env.DEV &&
                        rawActivities.length !== activities.length
                    ) {
                        console.warn(
                            "Activity records filtered:",
                            {
                                received: rawActivities.length,
                                unique: activities.length,
                                removed:
                                    rawActivities.length -
                                    activities.length,
                            }
                        );
                    }
                } else {
                    activityError =
                        activityResult.status === "rejected"
                            ? getErrorMessage(
                                activityResult.reason
                            )
                            : activityResult.value.message ||
                              "Unable to load ticket activity.";

                    // Clear history if access is denied
                    if (
                        activityResult.status === "rejected" &&
                        [401, 403, 404].includes(
                            activityResult.reason?.response?.status
                        )
                    ) {
                        activities = [];
                    }
                }

                // Store retrieved information
                setState((previous) => ({
                    ...previous,

                    ticket: ticketResponse.ticket,

                    activities:
                        activities ?? previous.activities,

                    activityError,

                    error: "",
                    refreshError: "",

                    lastUpdated: new Date(),
                }));

                return true;
            } catch (error) {
                if (!isCurrentSession()) {
                    return false;
                }

                const message = getErrorMessage(error);

                const status = error.response?.status;

                const accessDenied = [
                    401,
                    403,
                    404,
                ].includes(status);

                setState((previous) => {
                    if (accessDenied || !previous.ticket) {
                        return {
                            ...createInitialState(session.key),
                            loading: false,
                            error: message,
                        };
                    }

                    return {
                        ...previous,
                        refreshError: message,
                    };
                });

                return false;
            } finally {
                session.fetching = false;

                if (isCurrentSession()) {
                    setState((previous) => ({
                        ...previous,
                        loading: false,
                        refreshing: false,
                    }));
                }
            }
        },
        []
    );

    // Load ticket when the ID or user changes
    useEffect(() => {
        const session = {
            id,
            userId,
            key: requestKey,
            active: true,
            fetching: false,
        };

        sessionRef.current = session;

        const timer = setTimeout(() => {
            fetchDetails(session);
        }, 0);

        return () => {
            session.active = false;
            clearTimeout(timer);
        };
    }, [
        id,
        userId,
        requestKey,
        fetchDetails,
    ]);

    // Refresh current ticket
    const refreshDetails = useCallback(() => {
        const session = sessionRef.current;

        if (
            !session?.active ||
            session.key !== requestKey
        ) {
            return Promise.resolve(false);
        }

        return fetchDetails(session, true);
    }, [
        requestKey,
        fetchDetails,
    ]);

    // Automatically refresh ticket details
    useAutoRefresh({
        refresh: refreshDetails,
        interval: POLLING_INTERVALS.TICKET_DETAILS,
        enabled: Boolean(id && userId),
    });

    // Prevent displaying another ticket's data
    const currentState =
        state.key === requestKey
            ? state
            : createInitialState(requestKey);

    return {
        ticket: currentState.ticket,
        activities: currentState.activities,
        loading: currentState.loading,
        refreshing: currentState.refreshing,
        error: currentState.error,
        refreshError: currentState.refreshError,
        activityError: currentState.activityError,
        lastUpdated: currentState.lastUpdated,
        refreshDetails,
    };
};

export default useTicketDetails;
