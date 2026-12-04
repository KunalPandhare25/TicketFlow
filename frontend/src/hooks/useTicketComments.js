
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
    getTicketComments,
    addComment,
} from "../api/ticketApi.js";

import { getErrorMessage } from "../utils/errorHandler.js";

// Initial comments state
const createInitialState = (key = "") => ({
    key,
    comments: [],
    loading: true,
    refreshing: false,
    submitting: false,
    error: "",
    refreshError: "",
    submitError: "",
});

const useTicketComments = (id) => {
    const { user } = useAuth();
    const userId = user?.id;

    const requestKey = `${userId || ""}:${id || ""}`;

    const [state, setState] = useState(() =>
        createInitialState(requestKey)
    );

    const sessionRef = useRef(null);

    // Fetch existing comments
    const fetchComments = useCallback(
        async (session, isRefresh = false) => {
            if (
                !session?.active ||
                session.fetching ||
                session.submitting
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
                        : createInitialState(session.key);

                return {
                    ...current,
                    loading: !session.hasLoaded,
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

                const response = await getTicketComments(
                    session.id
                );

                if (
                    !response.success ||
                    !Array.isArray(response.comments)
                ) {
                    throw new Error(
                        response.message ||
                        "Unable to load comments."
                    );
                }

                if (!isCurrentSession()) {
                    return false;
                }

                session.hasLoaded = true;

                setState((previous) => ({
                    ...previous,
                    comments: response.comments,
                    error: "",
                    refreshError: "",
                }));

                return true;
            } catch (error) {
                if (!isCurrentSession()) {
                    return false;
                }

                const message = getErrorMessage(error);

                const accessDenied = [
                    401,
                    403,
                    404,
                ].includes(error.response?.status);

                if (accessDenied) {
                    session.hasLoaded = false;
                }

                setState((previous) => {
                    if (!session.hasLoaded) {
                        return {
                            ...previous,
                            comments: [],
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

    // Load comments when ticket changes
    useEffect(() => {
        const session = {
            id,
            userId,
            key: requestKey,
            active: true,
            fetching: false,
            submitting: false,
            hasLoaded: false,
        };

        sessionRef.current = session;

        const timer = setTimeout(() => {
            fetchComments(session);
        }, 0);

        return () => {
            session.active = false;
            clearTimeout(timer);
        };
    }, [
        id,
        userId,
        requestKey,
        fetchComments,
    ]);

    // Refresh existing comments
    const refreshComments = useCallback(() => {
        const session = sessionRef.current;

        if (
            !session?.active ||
            session.key !== requestKey
        ) {
            return Promise.resolve(false);
        }

        return fetchComments(session, true);
    }, [
        requestKey,
        fetchComments,
    ]);

    // Automatically refresh conversation
    useAutoRefresh({
        refresh: refreshComments,
        interval: POLLING_INTERVALS.TICKET_COMMENTS,
        enabled: Boolean(id && userId),
    });

    // Submit a new comment
    const submitComment = async (message) => {
        const session = sessionRef.current;

        if (
            !session?.active ||
            session.key !== requestKey ||
            !session.hasLoaded ||
            session.fetching ||
            session.submitting
        ) {
            return {
                success: false,
                message: "Comments are currently unavailable. Please try again.",
            };
        }

        const trimmedMessage =
            typeof message === "string"
                ? message.trim()
                : "";

        if (
            trimmedMessage.length < 2 ||
            trimmedMessage.length > 1000
        ) {
            const errorMessage =
                "Comment must contain 2 to 1000 characters.";

            setState((previous) => ({
                ...previous,
                submitError: errorMessage,
            }));

            return {
                success: false,
                message: errorMessage,
            };
        }

        session.submitting = true;

        const isCurrentSession = () =>
            session.active &&
            sessionRef.current === session;

        setState((previous) => ({
            ...previous,
            submitting: true,
            submitError: "",
        }));

        try {
            const response = await addComment(
                session.id,
                trimmedMessage
            );

            if (
                !response.success ||
                !response.comment
            ) {
                throw new Error(
                    response.message ||
                    "Unable to submit comment."
                );
            }

            if (!isCurrentSession()) {
                return {
                    success: false,
                    cancelled: true,
                };
            }

            // Add the saved comment to the conversation
            setState((previous) => {
                const alreadyExists =
                    previous.comments.some(
                        (comment) =>
                            comment._id === response.comment._id
                    );

                return {
                    ...previous,
                    comments: alreadyExists
                        ? previous.comments
                        : [
                            ...previous.comments,
                            response.comment,
                        ],
                    submitError: "",
                };
            });

            return {
                success: true,
                message:
                    response.message ||
                    "Comment added successfully.",
                comment: response.comment,
            };
        } catch (error) {
            if (!isCurrentSession()) {
                return {
                    success: false,
                    cancelled: true,
                };
            }

            const errorMessage =
                getErrorMessage(error);

            const accessDenied = [
                401,
                403,
                404,
            ].includes(error.response?.status);

            if (accessDenied) {
                session.hasLoaded = false;
            }

            setState((previous) => ({
                ...previous,
                comments: accessDenied
                    ? []
                    : previous.comments,
                error: accessDenied
                    ? errorMessage
                    : previous.error,
                submitError: errorMessage,
            }));

            return {
                success: false,
                message: errorMessage,
            };
        } finally {
            session.submitting = false;

            if (isCurrentSession()) {
                setState((previous) => ({
                    ...previous,
                    submitting: false,
                }));
            }
        }
    };

    // Clear submission error
    const clearSubmitError = () => {
        setState((previous) => {
            if (previous.key !== requestKey) {
                return previous;
            }

            return {
                ...previous,
                submitError: "",
            };
        });
    };

    // Prevent displaying another ticket's comments
    const currentState =
        state.key === requestKey
            ? state
            : createInitialState(requestKey);

    return {
        comments: currentState.comments,
        loading: currentState.loading,
        refreshing: currentState.refreshing,
        submitting: currentState.submitting,
        error: currentState.error,
        refreshError: currentState.refreshError,
        submitError: currentState.submitError,
        refreshComments,
        submitComment,
        clearSubmitError,
    };
};

export default useTicketComments;
