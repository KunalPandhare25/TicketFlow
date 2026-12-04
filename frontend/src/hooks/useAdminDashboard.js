
import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react";

import useAuth from "./useAuth.js";

import {
    getDashboardAnalytics,
    getSLAAnalytics,
} from "../api/analyticsApi.js";

import {
    getAllTickets,
} from "../api/adminApi.js";

import {
    ADMIN_DASHBOARD_SETTINGS,
} from "../config/adminConfig.js";

import {
    prepareAdminDashboardData,
    prepareAdminSLAData,
    getAdminRecentTickets,
    getAttentionTickets,
} from "../utils/adminUtils.js";

import {
    getErrorMessage,
} from "../utils/errorHandler.js";

import useAutoRefresh from "./useAutoRefresh.js";

import {
    POLLING_INTERVALS,
} from "../config/pollingConfig.js";

// Initial dashboard state
const createInitialState = (key = "") => ({
    key,
    dashboard: null,
    sla: null,
    recentTickets: [],
    attentionTickets: [],
    loading: true,
    refreshing: false,
    error: "",
    refreshError: "",
    sectionErrors: {},
    lastUpdated: null,
});

// Validate dashboard response
const fetchDashboardAnalytics = async () => {
    const response =
        await getDashboardAnalytics();

    if (!response.success || !response.analytics) {
        throw new Error(
            response.message ||
            "Unable to load dashboard analytics."
        );
    }

    const dashboard = prepareAdminDashboardData(
        response.analytics
    );

    if (!dashboard) {
        throw new Error(
            "Invalid dashboard analytics response."
        );
    }

    return dashboard;
};

// Validate SLA response
const fetchSLAAnalytics = async () => {
    const response = await getSLAAnalytics();

    if (!response.success || !response.analytics) {
        throw new Error(
            response.message ||
            "Unable to load SLA analytics."
        );
    }

    const sla = prepareAdminSLAData(
        response.analytics
    );

    if (!sla) {
        throw new Error(
            "Invalid SLA analytics response."
        );
    }

    return sla;
};

// Retrieve and validate ticket records
const fetchTicketRecords = async (params) => {
    const response = await getAllTickets(params);

    if (
        !response.success ||
        !Array.isArray(response.tickets)
    ) {
        throw new Error(
            response.message ||
            "Unable to retrieve tickets."
        );
    }

    return response.tickets;
};

// Retrieve recent tickets
const fetchRecentTickets = async () => {
    const limit =
        ADMIN_DASHBOARD_SETTINGS.RECENT_TICKETS_LIMIT;

    const tickets = await fetchTicketRecords({
        page: 1,
        limit,
    });

    return getAdminRecentTickets(
        tickets,
        limit
    );
};

// Retrieve high-priority active ticket candidates
const fetchAttentionCandidates = async () => {
    const filters = [
        {
            status: "Open",
            priority: "Critical",
        },
        {
            status: "In Progress",
            priority: "Critical",
        },
        {
            status: "Open",
            priority: "High",
        },
        {
            status: "In Progress",
            priority: "High",
        },
    ];

    const results = await Promise.all(
        filters.map((filter) =>
            fetchTicketRecords({
                ...filter,
                page: 1,
                limit: 20,
            })
        )
    );

    return results.flat();
};

const useAdminDashboard = () => {
    const { user } = useAuth();

    const userId = user?.id;

    const isAdmin =
        user?.role === "admin";

    const requestKey =
        `${userId || ""}:${user?.role || ""}`;

    const [state, setState] = useState(() =>
        createInitialState(requestKey)
    );

    const sessionRef = useRef(null);

    // Load administrator dashboard data
    const fetchDashboard = useCallback(
        async (session, isRefresh = false) => {
            if (
                !session?.active ||
                session.fetching
            ) {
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
                        : createInitialState(
                            session.key
                        );

                return {
                    ...current,
                    loading: !session.hasLoaded,
                    refreshing: isRefresh,
                    error: "",
                    refreshError: "",
                };
            });

            try {
                if (
                    !session.userId ||
                    !session.isAdmin
                ) {
                    throw new Error(
                        "Administrator access is required."
                    );
                }

                // Fetch independent dashboard sections
                const [
                    dashboardResult,
                    slaResult,
                    recentResult,
                    attentionResult,
                ] = await Promise.allSettled([
                    fetchDashboardAnalytics(),
                    fetchSLAAnalytics(),
                    fetchRecentTickets(),
                    fetchAttentionCandidates(),
                ]);

                if (!isCurrentSession()) {
                    return false;
                }

                const results = {
                    dashboard: dashboardResult,
                    sla: slaResult,
                    recentTickets: recentResult,
                    attentionTickets: attentionResult,
                };

                const sectionErrors = {};

                for (
                    const [section, result]
                    of Object.entries(results)
                ) {
                    if (result.status === "rejected") {
                        sectionErrors[section] =
                            getErrorMessage(
                                result.reason
                            );
                    }
                }

                // Clear data if authorization is lost
                const accessDenied = Object.values(
                    results
                ).some((result) =>
                    result.status === "rejected" &&
                    [401, 403].includes(
                        result.reason?.response?.status
                    )
                );

                if (accessDenied) {
                    session.hasLoaded = false;

                    setState({
                        ...createInitialState(session.key),
                        loading: false,
                        error: "Administrator access is unavailable. Please sign in again.",
                    });

                    return false;
                }

                const allFailed = Object.values(
                    results
                ).every(
                    (result) =>
                        result.status === "rejected"
                );

                // Handle complete retrieval failure
                if (allFailed) {
                    const errorMessage =
                        sectionErrors.dashboard ||
                        "Unable to load the administrator dashboard.";

                    setState((previous) => ({
                        ...previous,
                        error: session.hasLoaded
                            ? ""
                            : errorMessage,
                        refreshError: session.hasLoaded
                            ? errorMessage
                            : "",
                        sectionErrors,
                    }));

                    return false;
                }

                session.hasLoaded = true;

                const fetchedAt = new Date();

                // Retain successful and previously loaded data
                setState((previous) => {
                    const current =
                        previous.key === session.key
                            ? previous
                            : createInitialState(
                                session.key
                            );

                    const recentTickets =
                        recentResult.status === "fulfilled"
                            ? recentResult.value
                            : current.recentTickets;

                    const attentionTickets =
                        attentionResult.status === "fulfilled"
                            ? getAttentionTickets(
                                [
                                    ...attentionResult.value,
                                    ...recentTickets,
                                ],
                                ADMIN_DASHBOARD_SETTINGS
                                    .ATTENTION_TICKETS_LIMIT,
                                fetchedAt.getTime()
                            )
                            : current.attentionTickets;

                    return {
                        ...current,

                        dashboard:
                            dashboardResult.status === "fulfilled"
                                ? dashboardResult.value
                                : current.dashboard,

                        sla:
                            slaResult.status === "fulfilled"
                                ? slaResult.value
                                : current.sla,

                        recentTickets,
                        attentionTickets,

                        error: "",
                        refreshError: "",
                        sectionErrors,
                        lastUpdated: fetchedAt,
                    };
                });

                return true;
            } catch (error) {
                if (!isCurrentSession()) {
                    return false;
                }

                const errorMessage =
                    getErrorMessage(error);

                setState((previous) => ({
                    ...previous,
                    error: session.hasLoaded
                        ? ""
                        : errorMessage,
                    refreshError: session.hasLoaded
                        ? errorMessage
                        : "",
                }));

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

    // Load dashboard when administrator session changes
    useEffect(() => {
        const session = {
            key: requestKey,
            userId,
            isAdmin,
            active: true,
            fetching: false,
            hasLoaded: false,
        };

        sessionRef.current = session;

        const timer = setTimeout(() => {
            fetchDashboard(session);
        }, 0);

        return () => {
            session.active = false;
            clearTimeout(timer);
        };
    }, [
        requestKey,
        userId,
        isAdmin,
        fetchDashboard,
    ]);

    // Manually refresh dashboard
    const refreshDashboard = useCallback(() => {
        const session = sessionRef.current;

        if (
            !session?.active ||
            session.key !== requestKey
        ) {
            return Promise.resolve(false);
        }

        return fetchDashboard(
            session,
            true
        );
    }, [
        requestKey,
        fetchDashboard,
    ]);

    // Automatically refresh administrator dashboard
    useAutoRefresh({
        refresh: refreshDashboard,
        interval: POLLING_INTERVALS.ADMIN_DASHBOARD,
        enabled: Boolean(userId && isAdmin),
    });

    // Prevent displaying another session's data
    const currentState =
        state.key === requestKey
            ? state
            : createInitialState(requestKey);

    return {
        dashboard: currentState.dashboard,

        summary:
            currentState.dashboard?.summary || null,

        statusDistribution:
            currentState.dashboard?.statusDistribution || [],

        priorityDistribution:
            currentState.dashboard?.priorityDistribution || [],

        categoryDistribution:
            currentState.dashboard?.categoryDistribution || [],

        sla: currentState.sla,

        recentTickets: currentState.recentTickets,

        attentionTickets: currentState.attentionTickets,

        loading: currentState.loading,

        refreshing: currentState.refreshing,

        error: currentState.error,

        refreshError: currentState.refreshError,

        sectionErrors: currentState.sectionErrors,

        lastUpdated: currentState.lastUpdated,

        refreshDashboard,
    };
};

export default useAdminDashboard;
