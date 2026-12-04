
import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";

import useAuth from "./useAuth.js";

import { getMyTickets } from "../api/ticketApi.js";
import { getErrorMessage } from "../utils/errorHandler.js";

import {
    getTicketStats,
    getStatusDistribution,
    getPriorityDistribution,
    getSLAOverview,
    getRecentTickets,
} from "../utils/dashboardUtils.js";

const REFRESH_INTERVAL = 60000;
const SLA_UPDATE_INTERVAL = 1000;

const createInitialState = (userId) => ({
    userId,
    tickets: [],
    loading: Boolean(userId),
    refreshing: false,
    error: "",
    lastUpdated: null,
});

const useUserDashboard = () => {
    const { user } = useAuth();
    const userId = user?.id;

    const [state, setState] = useState(() =>
        createInitialState(userId)
    );

    const [currentTime, setCurrentTime] = useState(
        Date.now
    );

    const sessionRef = useRef(null);

    // Fetch tickets for the active session
    const fetchTickets = useCallback(
        async (session, isRefresh = false) => {
            if (
                !session ||
                !session.active ||
                session.fetching
            ) {
                return;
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
                    loading: !isRefresh,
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
                    return;
                }

                setState((previous) => ({
                    ...previous,
                    tickets: response.tickets,
                    lastUpdated: new Date(),
                    error: "",
                }));

                setCurrentTime(Date.now());
            } catch (error) {
                if (!isCurrentSession()) {
                    return;
                }

                setState((previous) => ({
                    ...previous,
                    error: getErrorMessage(error),
                }));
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

    // Manage fetching and automatic refresh
    useEffect(() => {
        if (!userId) {
            return;
        }

        const session = {
            userId,
            active: true,
            fetching: false,
        };

        sessionRef.current = session;

        // Schedule initial fetching
        const initialRequest = setTimeout(() => {
            fetchTickets(session);
        }, 0);

        const refreshInterval = setInterval(() => {
            fetchTickets(session, true);
        }, REFRESH_INTERVAL);

        return () => {
            session.active = false;

            clearTimeout(initialRequest);
            clearInterval(refreshInterval);
        };
    }, [userId, fetchTickets]);

    // Update SLA clock
    useEffect(() => {
        if (!userId) {
            return;
        }

        const interval = setInterval(() => {
            setCurrentTime(Date.now());
        }, SLA_UPDATE_INTERVAL);

        return () => {
            clearInterval(interval);
        };
    }, [userId]);

    // Prevent showing another user's data
    const dashboardState = useMemo(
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
    } = dashboardState;

    // Calculate ticket statistics
    const stats = useMemo(
        () => getTicketStats(tickets),
        [tickets]
    );

    const statusDistribution = useMemo(
        () => getStatusDistribution(tickets),
        [tickets]
    );

    const priorityDistribution = useMemo(
        () => getPriorityDistribution(tickets),
        [tickets]
    );

    const slaOverview = useMemo(
        () => getSLAOverview(tickets, currentTime),
        [tickets, currentTime]
    );

    const recentTickets = useMemo(
        () => getRecentTickets(tickets, 5),
        [tickets]
    );

    // Manual dashboard refresh
    const refreshDashboard = useCallback(() => {
        const session = sessionRef.current;

        if (
            session &&
            session.active &&
            session.userId === userId
        ) {
            return fetchTickets(session, true);
        }
    }, [userId, fetchTickets]);

    return {
        tickets,
        stats,
        statusDistribution,
        priorityDistribution,
        slaOverview,
        recentTickets,
        currentTime,
        loading,
        refreshing,
        error,
        lastUpdated,
        refreshDashboard,
    };
};

export default useUserDashboard;
