
import {
    useState,
    useEffect,
    useRef,
    useCallback,
} from "react";

import useAuth from "./useAuth.js";

import {
    reopenTicket,
    submitFeedback,
    getTicketFeedback,
} from "../api/feedbackApi.js";

import {
    validateReopenReason,
    validateFeedback,
    sortFeedbackHistory,
} from "../utils/feedbackUtils.js";

import {
    getErrorMessage,
} from "../utils/errorHandler.js";

// Create initial feedback state
const createInitialState = (key = "") => ({
    key,
    feedback: null,
    loading: Boolean(key),
    refreshing: false,
    error: "",
    refreshError: "",
    activeAction: null,
    actionError: "",
    lastUpdated: null,
});

const useTicketFeedback = (ticketId) => {
    const { user } = useAuth();

    const userId = user?.id || user?._id;

    const requestKey =
        ticketId && userId
            ? `${userId}:${user.role}:${ticketId}`
            : "";

    const [state, setState] = useState(
        () => createInitialState(requestKey)
    );

    const sessionRef = useRef(null);

    // Retrieve feedback details
    const fetchFeedback = useCallback(async (session) => {
        if (
            !session?.active ||
            session.fetching ||
            !session.ticketId
        ) {
            return false;
        }

        const controller = new AbortController();

        session.controller = controller;
        session.fetching = true;

        const isCurrentRequest = () =>
            session.active &&
            sessionRef.current === session &&
            !controller.signal.aborted;

        setState((previous) => ({
            ...previous,
            loading: !session.hasLoaded,
            refreshing: session.hasLoaded,
            error: "",
            refreshError: "",
        }));

        try {
            const response = await getTicketFeedback(
                session.ticketId,
                controller.signal
            );

            if (!isCurrentRequest()) {
                return false;
            }

            if (
                !response?.success ||
                !Array.isArray(response.feedbackHistory)
            ) {
                throw new Error(
                    response?.message ||
                    "Invalid feedback response."
                );
            }

            session.hasLoaded = true;

            setState((previous) => ({
                ...previous,

                feedback: {
                    ticketId: response.ticketId,
                    status: response.status,
                    currentCycle: response.currentCycle,

                    canSubmitFeedback:
                        response.canSubmitFeedback === true,

                    currentFeedback:
                        response.currentFeedback || null,

                    count: response.count,

                    feedbackHistory:
                        sortFeedbackHistory(
                            response.feedbackHistory
                        ),
                },

                loading: false,
                refreshing: false,
                error: "",
                refreshError: "",
                lastUpdated: new Date(),
            }));

            return true;
        } catch (error) {
            if (!isCurrentRequest()) {
                return false;
            }

            const message = getErrorMessage(error);
            const status = error?.response?.status;

            if (
                status === 401 ||
                status === 403 ||
                status === 404
            ) {
                session.hasLoaded = false;

                setState((previous) => ({
                    ...previous,
                    feedback: null,
                    error: message,
                    refreshError: "",
                }));
            } else {
                setState((previous) => ({
                    ...previous,

                    error: session.hasLoaded
                        ? ""
                        : message,

                    refreshError: session.hasLoaded
                        ? message
                        : "",
                }));
            }

            return false;
        } finally {
            if (session.controller === controller) {
                session.fetching = false;
                session.controller = null;
            }

            if (isCurrentRequest()) {
                setState((previous) => ({
                    ...previous,
                    loading: false,
                    refreshing: false,
                }));
            }
        }
    }, []);

    // Initialize ticket feedback session
    useEffect(() => {
        if (!requestKey) {
            return;
        }

        const session = {
            key: requestKey,
            ticketId,
            active: true,
            fetching: false,
            mutating: false,
            hasLoaded: false,
            controller: null,
        };

        sessionRef.current = session;

        const timer = setTimeout(() => {
            if (!session.active) return;

            setState(
                createInitialState(requestKey)
            );

            void fetchFeedback(session);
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
        ticketId,
        fetchFeedback,
    ]);

    // Refresh feedback details
    const refreshFeedback = useCallback(() => {
        return fetchFeedback(
            sessionRef.current
        );
    }, [fetchFeedback]);

    // Clear previous action errors
    const clearActionError = useCallback(() => {
        setState((previous) => ({
            ...previous,
            actionError: "",
        }));
    }, []);

    // Execute a feedback or reopening action
    const executeAction = useCallback(
        async (action, request) => {
            const session = sessionRef.current;

            if (
                !session?.active ||
                session.mutating ||
                user?.role !== "user"
            ) {
                return false;
            }

            session.mutating = true;

            setState((previous) => ({
                ...previous,
                activeAction: action,
                actionError: "",
            }));

            try {
                const response = await request(
                    session.ticketId
                );

                if (!response?.success) {
                    throw new Error(
                        response?.message ||
                        "Unable to complete this action."
                    );
                }

                if (
                    !session.active ||
                    sessionRef.current !== session
                ) {
                    return true;
                }

                // Cancel outdated feedback retrieval
                session.controller?.abort();
                session.controller = null;
                session.fetching = false;

                await fetchFeedback(session);

                return true;
            } catch (error) {
                if (
                    session.active &&
                    sessionRef.current === session
                ) {
                    setState((previous) => ({
                        ...previous,
                        actionError:
                            getErrorMessage(error),
                    }));
                }

                return false;
            } finally {
                session.mutating = false;

                if (
                    session.active &&
                    sessionRef.current === session
                ) {
                    setState((previous) => ({
                        ...previous,
                        activeAction: null,
                    }));
                }
            }
        },
        [fetchFeedback, user?.role]
    );

    // Reopen ticket
    const reopenCurrentTicket = useCallback(
        async (reason) => {
            const validationError =
                validateReopenReason(reason);

            if (validationError) {
                setState((previous) => ({
                    ...previous,
                    actionError: validationError,
                }));

                return false;
            }

            return executeAction(
                "reopen",
                (id) =>
                    reopenTicket(
                        id,
                        String(reason).trim()
                    )
            );
        },
        [executeAction]
    );

    // Submit customer feedback
    const submitTicketFeedback = useCallback(
        async (data) => {
            const errors = validateFeedback(data);

            if (Object.keys(errors).length > 0) {
                setState((previous) => ({
                    ...previous,
                    actionError:
                        Object.values(errors)[0],
                }));

                return false;
            }

            return executeAction(
                "feedback",
                (id) =>
                    submitFeedback(id, {
                        rating: Number(data.rating),
                        message: String(
                            data.message ?? ""
                        ).trim(),
                    })
            );
        },
        [executeAction]
    );

    // Prevent displaying another ticket's feedback
    const currentState =
        state.key === requestKey
            ? state
            : createInitialState(requestKey);

    return {
        feedback: currentState.feedback,

        feedbackHistory:
            currentState.feedback?.feedbackHistory || [],

        currentFeedback:
            currentState.feedback?.currentFeedback || null,

        currentCycle:
            currentState.feedback?.currentCycle ?? null,

        canSubmitFeedback:
            currentState.feedback?.canSubmitFeedback === true,

        loading: currentState.loading,
        refreshing: currentState.refreshing,

        error: currentState.error,
        refreshError: currentState.refreshError,

        activeAction: currentState.activeAction,

        isReopening:
            currentState.activeAction === "reopen",

        isSubmitting:
            currentState.activeAction === "feedback",

        isMutating:
            Boolean(currentState.activeAction),

        actionError: currentState.actionError,
        lastUpdated: currentState.lastUpdated,

        refreshFeedback,
        reopenCurrentTicket,
        submitTicketFeedback,
        clearActionError,
    };
};

export default useTicketFeedback;
