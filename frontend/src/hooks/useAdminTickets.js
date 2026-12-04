
import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";

import useAuth from "./useAuth.js";

import {
    getAllTickets,
} from "../api/adminApi.js";

import {
    DEFAULT_ADMIN_FILTERS,
    ADMIN_DEFAULT_PAGE,
    ADMIN_DEFAULT_PAGE_SIZE,
    ADMIN_PAGE_SIZE_OPTIONS,
    ADMIN_SEARCH_DEBOUNCE,
} from "../config/adminConfig.js";

import {
    buildAdminTicketParams,
    normalizeAdminPagination,
    hasActiveAdminFilters,
} from "../utils/adminUtils.js";

import {
    getErrorMessage,
} from "../utils/errorHandler.js";

import useAutoRefresh from "./useAutoRefresh.js";

import {
    POLLING_INTERVALS,
} from "../config/pollingConfig.js";

// Initial query configuration
const createInitialQuery = () => ({
    filters: {
        ...DEFAULT_ADMIN_FILTERS,
    },
    page: ADMIN_DEFAULT_PAGE,
    pageSize: ADMIN_DEFAULT_PAGE_SIZE,
});

// Initial ticket state
const createInitialState = (
    key = "",
    page = ADMIN_DEFAULT_PAGE,
    pageSize = ADMIN_DEFAULT_PAGE_SIZE
) => ({
    key,
    tickets: [],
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

const useAdminTickets = () => {
    const { user } = useAuth();

    const userId = user?.id;
    const isAdmin = user?.role === "admin";

    const [query, setQuery] = useState(
        createInitialQuery
    );

    const [search, setSearch] = useState("");

    const {
        filters,
        page,
        pageSize,
    } = query;

    // Prepare API query parameters
    const params = useMemo(() => {
        return buildAdminTicketParams(
            filters,
            page,
            pageSize
        );
    }, [
        filters,
        page,
        pageSize,
    ]);

    const requestKey = JSON.stringify([
        userId || "",
        isAdmin,
        params,
    ]);

    const [state, setState] = useState(() =>
        createInitialState(
            requestKey,
            page,
            pageSize
        )
    );

    const sessionRef = useRef(null);

    // Fetch administrator tickets
    const fetchTickets = useCallback(
        async (session, isRefresh = false) => {
            if (
                !session?.active ||
                session.fetching
            ) {
                return false;
            }

            session.fetching = true;

            const controller = new AbortController();

            session.controller = controller;

            const isCurrentSession = () =>
                session.active &&
                sessionRef.current === session &&
                !controller.signal.aborted;

            setState((previous) => {
                const current =
                    previous.key === session.key
                        ? previous
                        : createInitialState(
                            session.key,
                            session.params.page,
                            session.params.limit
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

                const response = await getAllTickets(
                    session.params,
                    controller.signal
                );

                if (!isCurrentSession()) {
                    return false;
                }

                if (
                    !response.success ||
                    !Array.isArray(response.tickets)
                ) {
                    throw new Error(
                        response.message ||
                        "Unable to retrieve tickets."
                    );
                }

                const pagination =
                    normalizeAdminPagination(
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

                session.hasLoaded = true;

                setState({
                    key: session.key,
                    tickets: response.tickets,
                    pagination,
                    loading: false,
                    refreshing: false,
                    error: "",
                    refreshError: "",
                    lastUpdated: new Date(),
                });

                return true;

            } catch (error) {
                if (
                    !isCurrentSession() ||
                    error.code === "ERR_CANCELED"
                ) {
                    return false;
                }

                const message =
                    getErrorMessage(error);

                const accessDenied = [
                    401,
                    403,
                ].includes(
                    error.response?.status
                );

                if (accessDenied) {
                    session.hasLoaded = false;

                    setState({
                        ...createInitialState(
                            session.key,
                            session.params.page,
                            session.params.limit
                        ),
                        loading: false,
                        error: message,
                    });

                    return false;
                }

                setState((previous) => {
                    const current =
                        previous.key === session.key
                            ? previous
                            : createInitialState(
                                session.key,
                                session.params.page,
                                session.params.limit
                            );

                    return {
                        ...current,
                        error: session.hasLoaded
                            ? ""
                            : message,
                        refreshError: session.hasLoaded
                            ? message
                            : "",
                    };
                });

                return false;

            } finally {
                session.fetching = false;

                if (
                    session.controller === controller
                ) {
                    session.controller = null;
                }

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

    // Fetch when query or session changes
    useEffect(() => {
        const session = {
            key: requestKey,
            userId,
            isAdmin,
            params,
            active: true,
            fetching: false,
            hasLoaded: false,
            controller: null,
        };

        sessionRef.current = session;

        const timer = setTimeout(() => {
            fetchTickets(session);
        }, 0);

        return () => {
            session.active = false;

            clearTimeout(timer);

            session.controller?.abort();
        };
    }, [
        requestKey,
        userId,
        isAdmin,
        params,
        fetchTickets,
    ]);

    // Update a single filter
    const updateFilter = useCallback(
        (name, value) => {
            if (
                !Object.prototype.hasOwnProperty.call(
                    DEFAULT_ADMIN_FILTERS,
                    name
                )
            ) {
                return;
            }

            setQuery((previous) => {
                if (previous.filters[name] === value) {
                    return previous;
                }

                return {
                    ...previous,
                    filters: {
                        ...previous.filters,
                        [name]: value,
                    },
                    page: ADMIN_DEFAULT_PAGE,
                };
            });
        },
        []
    );


    // Check whether a search is pending
    const isSearchPending =
        search.trim() !== filters.search;

    // Apply search after typing stops
    useEffect(() => {
        const keyword = search.trim();

        if (keyword === filters.search) {
            return;
        }

        const timer = setTimeout(() => {
            updateFilter("search", keyword);
        }, keyword ? ADMIN_SEARCH_DEBOUNCE : 0);

        return () => clearTimeout(timer);
    }, [
        search,
        filters.search,
        updateFilter,
    ]);

    // Apply search immediately
    const applySearch = useCallback(() => {
        updateFilter("search", search.trim());
    }, [search, updateFilter]);

    // Clear search immediately
    const clearSearch = useCallback(() => {
        setSearch("");
        updateFilter("search", "");
    }, [updateFilter]);


    // Reset search and filters
    const resetFilters = useCallback(() => {
        setSearch("");

        setQuery((previous) => ({
            ...previous,
            filters: {
                ...DEFAULT_ADMIN_FILTERS,
            },
            page: ADMIN_DEFAULT_PAGE,
        }));
    }, []);

    // Prevent displaying an outdated query result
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

    // Change current page
    const changePage = useCallback(
        (newPage) => {
            const nextPage = Number(newPage);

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

    // Change records per page
    const changePageSize = useCallback(
        (newPageSize) => {
            const nextPageSize =
                Number(newPageSize);

            if (
                !ADMIN_PAGE_SIZE_OPTIONS.includes(
                    nextPageSize
                )
            ) {
                return;
            }

            setQuery((previous) => {
                if (
                    previous.pageSize === nextPageSize
                ) {
                    return previous;
                }

                return {
                    ...previous,
                    page: ADMIN_DEFAULT_PAGE,
                    pageSize: nextPageSize,
                };
            });
        },
        []
    );

    // Refresh the current query
    const refreshTickets = useCallback(() => {
        const session = sessionRef.current;

        if (
            !session?.active ||
            session.key !== requestKey
        ) {
            return Promise.resolve(false);
        }

        return fetchTickets(session, true);
    }, [
        requestKey,
        fetchTickets,
    ]);

    // Automatically refresh the current ticket results
    useAutoRefresh({
        refresh: refreshTickets,
        interval: POLLING_INTERVALS.ADMIN_TICKETS,
        enabled: Boolean(
            userId &&
            isAdmin &&
            !isSearchPending
        ),
    });


    return {
        tickets: currentState.tickets,
        pagination: currentState.pagination,
        filters,
        page,
        pageSize,
        params,
        search,
        isSearchPending,
        loading: currentState.loading,
        refreshing: currentState.refreshing,
        error: currentState.error,
        refreshError: currentState.refreshError,
        lastUpdated: currentState.lastUpdated,

        hasActiveFilters:
            hasActiveAdminFilters(filters),

        setSearch,
        applySearch,
        clearSearch,
        updateFilter,
        resetFilters,
        changePage,
        changePageSize,
        refreshTickets,
    };

};

export default useAdminTickets;
