
import {
    useState,
    useEffect,
    useCallback,
    useRef,
} from "react";

import useAuth from "./useAuth.js";
import useAutoRefresh from "./useAutoRefresh.js";

import {
    getDashboardAnalytics,
    getSLAAnalytics,
    getTicketTrends,
    getAgentAnalytics,
    getFeedbackAnalytics,
} from "../api/analyticsApi.js";

import {
    ANALYTICS_DEFAULT_DAYS,
} from "../config/analyticsConfig.js";

import {
    POLLING_INTERVALS,
} from "../config/pollingConfig.js";

import {
    isValidAnalyticsRange,
} from "../utils/analyticsUtils.js";

import {
    getErrorMessage,
} from "../utils/errorHandler.js";

// Create initial analytics state
const createInitialState = () => ({
    dashboard: null,
    sla: null,
    trends: null,
    agents: null,
    feedback: null,
    sectionErrors: {},
    loading: true,
    refreshing: false,
    lastUpdated: null,
});

// Validate analytics API response
const extractAnalyticsData = (key, response) => {
    if (!response?.success) {
        throw new Error(
            response?.message ||
            "Unable to retrieve analytics."
        );
    }

    if (key === "agents") {
        if (!Array.isArray(response.agents)) {
            throw new Error(
                "Invalid agent analytics response."
            );
        }

        return response.agents;
    }

    if (
        !response.analytics ||
        typeof response.analytics !== "object" ||
        Array.isArray(response.analytics)
    ) {
        throw new Error(
            "Invalid analytics response."
        );
    }

    return response.analytics;
};

const useAnalytics = () => {
    const { user } = useAuth();

    const userId = user?.id;
    const isAdmin = user?.role === "admin";

    const [days, setDays] = useState(
        ANALYTICS_DEFAULT_DAYS
    );

    const [state, setState] = useState(
        createInitialState
    );

    const sessionRef = useRef(null);

    // Retrieve analytics sections
    const fetchAnalytics = useCallback(
        async (session, trendsOnly = false) => {
            if (
                !session?.active ||
                session.fetching ||
                !session.isAdmin
            ) {
                return false;
            }

            const controller = new AbortController();

            session.controller = controller;
            session.fetching = true;

            const signal = controller.signal;

            const isCurrentRequest = () =>
                session.active &&
                sessionRef.current === session &&
                !signal.aborted;

            setState((previous) => ({
                ...previous,
                loading: !session.hasLoaded,
                refreshing: session.hasLoaded,
            }));

            const requests = trendsOnly
                ? [
                    [
                        "trends",
                        getTicketTrends(
                            session.days,
                            signal
                        ),
                    ],
                ]
                : [
                    [
                        "dashboard",
                        getDashboardAnalytics(signal),
                    ],
                    [
                        "sla",
                        getSLAAnalytics(signal),
                    ],
                    [
                        "trends",
                        getTicketTrends(
                            session.days,
                            signal
                        ),
                    ],
                    [
                        "agents",
                        getAgentAnalytics(signal),
                    ],
                    [
                        "feedback",
                        getFeedbackAnalytics(signal),
                    ],
                ];

            try {
                const results =
                    await Promise.allSettled(
                        requests.map(
                            async ([key, request]) => {
                                const response =
                                    await request;

                                return extractAnalyticsData(
                                    key,
                                    response
                                );
                            }
                        )
                    );

                if (!isCurrentRequest()) {
                    return false;
                }

                const updates = {};
                const errors = {};
                let successfulRequests = 0;

                results.forEach((result, index) => {
                    const key = requests[index][0];

                    if (
                        result.status === "fulfilled"
                    ) {
                        updates[key] = result.value;
                        successfulRequests++;
                    } else {
                        errors[key] = getErrorMessage(
                            result.reason
                        );

                        const status =
                            result.reason?.response?.status;

                        if (
                            status === 401 ||
                            status === 403
                        ) {
                            updates[key] = null;
                        }
                    }
                });

                session.hasLoaded = true;

                setState((previous) => {
                    const nextErrors = {
                        ...previous.sectionErrors,
                    };

                    requests.forEach(([key]) => {
                        if (errors[key]) {
                            nextErrors[key] = errors[key];
                        } else {
                            delete nextErrors[key];
                        }
                    });

                    return {
                        ...previous,
                        ...updates,
                        sectionErrors: nextErrors,
                        loading: false,
                        refreshing: false,
                        lastUpdated:
                            successfulRequests > 0
                                ? new Date()
                                : previous.lastUpdated,
                    };
                });

                return successfulRequests > 0;
            } finally {
                session.fetching = false;
                session.controller = null;

                if (isCurrentRequest()) {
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

    // Initialize analytics session
    useEffect(() => {
        const session = {
            active: true,
            isAdmin: Boolean(userId && isAdmin),
            days: ANALYTICS_DEFAULT_DAYS,
            fetching: false,
            hasLoaded: false,
            controller: null,
        };

        sessionRef.current = session;

        const timer = setTimeout(() => {
            if (!session.active) return;

            setDays(ANALYTICS_DEFAULT_DAYS);

            setState({
                ...createInitialState(),
                loading: session.isAdmin,
            });

            if (session.isAdmin) {
                void fetchAnalytics(session);
            }
        }, 0);

        return () => {
            session.active = false;

            clearTimeout(timer);

            session.controller?.abort();

            if (sessionRef.current === session) {
                sessionRef.current = null;
            }
        };
    }, [userId, isAdmin, fetchAnalytics]);

    // Refresh all analytics sections
    const refreshAnalytics = useCallback(() => {
        return fetchAnalytics(
            sessionRef.current
        );
    }, [fetchAnalytics]);

    // Change the ticket trend date range
    const changeDateRange = useCallback(
        (value) => {
            const nextDays = Number(value);

            const session = sessionRef.current;

            if (
                !session?.active ||
                !session.isAdmin ||
                session.fetching ||
                !isValidAnalyticsRange(nextDays) ||
                session.days === nextDays
            ) {
                return;
            }

            session.days = nextDays;

            setDays(nextDays);

            setState((previous) => ({
                ...previous,
                trends: null,
            }));

            void fetchAnalytics(session, true);
        },
        [fetchAnalytics]
    );

    // Automatically synchronize analytics
    useAutoRefresh({
        refresh: refreshAnalytics,
        interval:
            POLLING_INTERVALS.ADMIN_ANALYTICS,
        enabled: Boolean(userId && isAdmin),
    });

    return {
        dashboard: state.dashboard,
        sla: state.sla,
        trends: state.trends,
        agents: state.agents,
        feedback: state.feedback,
        sectionErrors: state.sectionErrors,
        loading: state.loading,
        refreshing: state.refreshing,
        lastUpdated: state.lastUpdated,
        days,
        changeDateRange,
        refreshAnalytics,
    };
};

export default useAnalytics;
