
import {
    useState,
    useEffect,
    useRef,
    useCallback,
    useMemo,
} from "react";

import useAuth from "./useAuth.js";
import useNotifications from "./useNotifications.js";

import {
    getNotifications,
} from "../api/notificationApi.js";

import {
    NOTIFICATION_FILTERS,
    NOTIFICATION_DEFAULT_PAGE,
    NOTIFICATION_DEFAULT_PAGE_SIZE,
    NOTIFICATION_PAGE_SIZE_OPTIONS,
} from "../config/notificationConfig.js";

import {
    buildNotificationParams,
    normalizeNotificationPagination,
    isValidNotificationFilter,
    sortNotifications,
} from "../utils/notificationUtils.js";

import {
    getErrorMessage,
} from "../utils/errorHandler.js";

import useAutoRefresh from "./useAutoRefresh.js";

import {
    POLLING_INTERVALS,
} from "../config/pollingConfig.js";

// Create the initial query
const createInitialQuery = () => ({
    filter: NOTIFICATION_FILTERS.ALL,
    page: NOTIFICATION_DEFAULT_PAGE,
    pageSize: NOTIFICATION_DEFAULT_PAGE_SIZE,
});

// Create the initial notification list state
const createInitialState = (
    key = "",
    page = NOTIFICATION_DEFAULT_PAGE,
    pageSize = NOTIFICATION_DEFAULT_PAGE_SIZE
) => ({
    key,
    notifications: [],
    pagination: {
        currentPage: page,
        totalPages: 1,
        totalItems: 0,
        pageSize,
        startItem: 0,
        endItem: 0,
        hasPreviousPage: false,
        hasNextPage: false,
    },
    loading: true,
    refreshing: false,
    error: "",
    refreshError: "",
    lastUpdated: null,
});

const useNotificationList = () => {
    const { user } = useAuth();

    const {
        revision,
        unreadCount,
        isMutating,
    } = useNotifications();

    const userId = user?.id;

    const [query, setQuery] = useState(
        createInitialQuery
    );

    const {
        filter,
        page,
        pageSize,
    } = query;

    const params = useMemo(
        () => buildNotificationParams(
            filter,
            page,
            pageSize
        ),
        [filter, page, pageSize]
    );

    const requestKey = JSON.stringify([
        userId || "",
        user?.role || "",
        params,
    ]);

    const [state, setState] = useState(
        () => createInitialState()
    );

    const sessionRef = useRef(null);

    // Retrieve notifications for the current query
    const fetchNotifications = useCallback(
        async (session) => {
            if (
                !session?.active ||
                session.fetching ||
                !session.userId
            ) {
                return false;
            }

            session.fetching = true;

            const controller = new AbortController();

            session.controller = controller;

            const isCurrentRequest = () =>
                session.active &&
                sessionRef.current === session &&
                !controller.signal.aborted;

            setState((previous) => {
                const sameQuery =
                    previous.key === session.key;

                const hasData =
                    sameQuery &&
                    Boolean(previous.lastUpdated);

                return {
                    ...(sameQuery
                        ? previous
                        : createInitialState(
                            session.key,
                            session.params.page,
                            session.params.limit
                        )),
                    loading: !hasData,
                    refreshing: hasData,
                    error: "",
                    refreshError: "",
                };
            });

            try {
                const response = await getNotifications(
                    session.params,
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

                const pagination =
                    normalizeNotificationPagination(
                        response,
                        session.params.page,
                        session.params.limit
                    );

                // Recover when the current page no longer exists
                if (
                    session.params.page >
                    pagination.totalPages
                ) {
                    setQuery((previous) => ({
                        ...previous,
                        page: pagination.totalPages,
                    }));

                    return false;
                }

                setState({
                    key: session.key,
                    notifications: sortNotifications(
                        response.notifications
                    ),
                    pagination,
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
                    setState({
                        ...createInitialState(
                            session.key,
                            session.params.page,
                            session.params.limit
                        ),
                        loading: false,
                        error: message,
                    });
                } else {
                    setState((previous) => {
                        const hasData =
                            previous.key === session.key &&
                            Boolean(previous.lastUpdated);

                        return {
                            ...previous,
                            loading: false,
                            refreshing: false,
                            error: hasData ? "" : message,
                            refreshError: hasData ? message : "",
                        };
                    });
                }

                return false;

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

    // Reload when filters, pagination or notification data change
    useEffect(() => {
        const session = {
            key: requestKey,
            userId,
            params,
            active: true,
            fetching: false,
            controller: null,
        };

        sessionRef.current = session;

        const timer = setTimeout(() => {
            void fetchNotifications(session);
        }, 0);

        return () => {
            session.active = false;

            clearTimeout(timer);

            session.controller?.abort();

            if (sessionRef.current === session) {
                sessionRef.current = null;
            }
        };
    }, [
        requestKey,
        userId,
        params,
        revision,
        fetchNotifications,
    ]);

    // Use only state belonging to the current query
    const currentState =
        state.key === requestKey
            ? state
            : createInitialState(
                requestKey,
                page,
                pageSize
            );

    const totalPages =
        currentState.pagination.totalPages;

    // Change the notification filter
    const changeFilter = useCallback((value) => {
        if (!isValidNotificationFilter(value)) {
            return;
        }

        setQuery((previous) => {
            if (previous.filter === value) {
                return previous;
            }

            return {
                ...previous,
                filter: value,
                page: NOTIFICATION_DEFAULT_PAGE,
            };
        });
    }, []);

    // Change the current notification page
    const changePage = useCallback(
        (value) => {
            const nextPage = Number(value);

            if (
                !Number.isSafeInteger(nextPage) ||
                nextPage < 1 ||
                nextPage > totalPages
            ) {
                return;
            }

            setQuery((previous) => {
                if (previous.page === nextPage) {
                    return previous;
                }

                return {
                    ...previous,
                    page: nextPage,
                };
            });
        },
        [totalPages]
    );

    // Change notifications per page
    const changePageSize = useCallback((value) => {
        const nextPageSize = Number(value);

        if (
            !NOTIFICATION_PAGE_SIZE_OPTIONS.includes(
                nextPageSize
            )
        ) {
            return;
        }

        setQuery((previous) => {
            if (previous.pageSize === nextPageSize) {
                return previous;
            }

            return {
                ...previous,
                pageSize: nextPageSize,
                page: NOTIFICATION_DEFAULT_PAGE,
            };
        });
    }, []);
    // Reset filters and pagination
    const resetFilters = useCallback(() => {
        setQuery(createInitialQuery());
    }, []);

    // Refresh the current notification list
    const refreshList = useCallback(() => {
        const session = sessionRef.current;

        if (!session?.active) {
            return Promise.resolve(false);
        }

        return fetchNotifications(session);
    }, [fetchNotifications]);

    // Automatically refresh the current notification list
    useAutoRefresh({
        refresh: refreshList,
        interval: POLLING_INTERVALS.NOTIFICATION_LIST,
        enabled:
            Boolean(userId) &&
            !isMutating,
    });

    return {
        notifications: userId
            ? currentState.notifications
            : [],

        pagination: currentState.pagination,
        unreadCount,

        filter,
        page,
        pageSize,
        params,

        loading: Boolean(
            userId && currentState.loading
        ),

        refreshing: Boolean(
            userId && currentState.refreshing
        ),

        error: currentState.error,
        refreshError: currentState.refreshError,
        lastUpdated: currentState.lastUpdated,

        changeFilter,
        changePage,
        changePageSize,
        resetFilters,
        refreshList,
    };
};

export default useNotificationList;
