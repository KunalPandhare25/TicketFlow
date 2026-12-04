
import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";

import useAuth from "./useAuth.js";

import {
    getMyTickets,
    deleteTicket,
} from "../api/ticketApi.js";

import { getErrorMessage } from "../utils/errorHandler.js";

import {
    DEFAULT_TICKET_FILTERS,
    DEFAULT_PAGE_SIZE,
    PAGE_SIZE_OPTIONS,
} from "../config/ticketConfig.js";

import {
    filterTickets,
    sortTickets,
    paginateTickets,
    getTicketListStats,
    canDeleteTicket,
} from "../utils/ticketUtils.js";

const createInitialState = (userId) => ({
    userId,
    tickets: [],
    loading: Boolean(userId),
    refreshing: false,
    error: "",
    lastUpdated: null,
});

const useTickets = () => {
    const { user } = useAuth();
    const userId = user?.id;

    const [state, setState] = useState(() =>
        createInitialState(userId)
    );

    const [filters, setFilters] = useState({
        ...DEFAULT_TICKET_FILTERS,
    });

    const [page, setPage] = useState(1);

    const [pageSize, setPageSize] = useState(
        DEFAULT_PAGE_SIZE
    );

    const [deletion, setDeletion] = useState(null);

    const sessionRef = useRef(null);

    // Fetch tickets
    const fetchTickets = useCallback(
        async (session, isRefresh = false) => {
            if (
                !session ||
                !session.active ||
                session.fetching ||
                session.deleting
            ) {
                return false;
            }

            session.fetching = true;

            const isCurrentSession = () =>
                session.active &&
                sessionRef.current === session;

            setState((previous) => {
                const current =
                    previous.userId === session.userId
                        ? previous
                        : createInitialState(
                            session.userId
                        );

                return {
                    ...current,
                    loading:
                        !isRefresh &&
                        !current.lastUpdated,
                    refreshing: isRefresh,
                    error: "",
                };
            });

            try {
                const response = await getMyTickets();

                if (
                    !response.success ||
                    !Array.isArray(response.tickets)
                ) {
                    throw new Error(
                        "Invalid ticket response"
                    );
                }

                if (!isCurrentSession()) {
                    return false;
                }

                setState((previous) => ({
                    ...previous,
                    tickets: response.tickets,
                    lastUpdated: new Date(),
                    error: "",
                }));

                return true;
            } catch (error) {
                if (isCurrentSession()) {
                    setState((previous) => ({
                        ...previous,
                        error: getErrorMessage(error),
                    }));
                }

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

    // Load tickets for the current user
    useEffect(() => {
        if (!userId) {
            return;
        }

        const session = {
            userId,
            active: true,
            fetching: false,
            deleting: false,
        };

        sessionRef.current = session;

        const initialRequest = setTimeout(() => {
            fetchTickets(session);
        }, 0);

        return () => {
            session.active = false;

            clearTimeout(initialRequest);
        };
    }, [userId, fetchTickets]);

    // Prevent displaying another user's tickets
    const ticketState = useMemo(
        () =>
            state.userId === userId
                ? state
                : createInitialState(userId),
        [state, userId]
    );

    const {
        tickets,
        loading,
        refreshing,
        error,
        lastUpdated,
    } = ticketState;

    const deletingId =
        deletion?.userId === userId
            ? deletion.ticketId
            : null;

    // Calculate overall statistics
    const stats = useMemo(
        () => getTicketListStats(tickets),
        [tickets]
    );

    // Apply filters
    const filteredTickets = useMemo(
        () => filterTickets(tickets, filters),
        [tickets, filters]
    );

    // Apply sorting
    const sortedTickets = useMemo(
        () => sortTickets(
            filteredTickets,
            filters.sort
        ),
        [filteredTickets, filters.sort]
    );

    // Apply pagination
    const pagination = useMemo(
        () => paginateTickets(
            sortedTickets,
            page,
            pageSize
        ),
        [sortedTickets, page, pageSize]
    );

    // Update an individual filter
    const updateFilter = useCallback(
        (name, value) => {
            if (
                !Object.prototype.hasOwnProperty.call(
                    DEFAULT_TICKET_FILTERS,
                    name
                )
            ) {
                return;
            }

            setFilters((previous) => ({
                ...previous,
                [name]: value,
            }));

            setPage(1);
        },
        []
    );

    // Reset all filters
    const resetFilters = useCallback(() => {
        setFilters({
            ...DEFAULT_TICKET_FILTERS,
        });

        setPage(1);
    }, []);

    // Change page
    const changePage = useCallback(
        (nextPage) => {
            const targetPage = Math.min(
                Math.max(
                    1,
                    Math.floor(Number(nextPage)) || 1
                ),
                pagination.totalPages
            );

            setPage(targetPage);
        },
        [pagination.totalPages]
    );

    // Change page size
    const changePageSize = useCallback(
        (size) => {
            const nextSize = Number(size);

            if (
                !PAGE_SIZE_OPTIONS.includes(nextSize)
            ) {
                return;
            }

            setPageSize(nextSize);
            setPage(1);
        },
        []
    );

    // Refresh ticket list
    const refreshTickets = useCallback(() => {
        const session = sessionRef.current;

        if (
            session?.active &&
            session.userId === userId
        ) {
            return fetchTickets(session, true);
        }

        return Promise.resolve(false);
    }, [userId, fetchTickets]);

    // Delete an eligible ticket
    const removeTicket = useCallback(
        async (id) => {
            const session = sessionRef.current;

            if (
                !session?.active ||
                session.userId !== userId
            ) {
                return {
                    success: false,
                    message: "Session is unavailable.",
                };
            }

            if (
                session.fetching ||
                session.deleting
            ) {
                return {
                    success: false,
                    message:
                        "Another request is in progress.",
                };
            }

            const ticket = tickets.find(
                (item) => item._id === id
            );

            if (!ticket) {
                return {
                    success: false,
                    message: "Ticket not found.",
                };
            }

            if (!canDeleteTicket(ticket)) {
                return {
                    success: false,
                    message:
                        "Only open tickets can be deleted.",
                };
            }

            session.deleting = true;

            setDeletion({
                userId,
                ticketId: id,
            });

            const isCurrentSession = () =>
                session.active &&
                sessionRef.current === session;

            try {
                const response = await deleteTicket(id);

                if (!response.success) {
                    throw new Error(
                        response.message ||
                        "Unable to delete ticket"
                    );
                }

                if (isCurrentSession()) {
                    setState((previous) => ({
                        ...previous,
                        tickets: previous.tickets.filter(
                            (item) => item._id !== id
                        ),
                    }));

                    setPage(1);
                }

                return {
                    success: true,
                    message:
                        response.message ||
                        "Ticket deleted successfully",
                };
            } catch (error) {
                return {
                    success: false,
                    message: getErrorMessage(error),
                };
            } finally {
                session.deleting = false;

                if (isCurrentSession()) {
                    setDeletion(null);
                }
            }
        },
        [tickets, userId]
    );

    // Check whether filters are active
    const hasActiveFilters =
        filters.search.trim() !== "" ||
        filters.status !== "All" ||
        filters.priority !== "All" ||
        filters.category !== "All" ||
        filters.sort !== "newest";

    return {
        tickets,
        stats,
        filteredTickets,
        sortedTickets,
        paginatedTickets: pagination.tickets,
        pagination,
        filters,
        page: pagination.currentPage,
        pageSize,
        loading,
        refreshing,
        error,
        lastUpdated,
        deletingId,
        hasActiveFilters,
        updateFilter,
        resetFilters,
        changePage,
        changePageSize,
        refreshTickets,
        removeTicket,
    };
};

export default useTickets;
