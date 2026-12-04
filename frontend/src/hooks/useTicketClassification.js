
import { useEffect, useState } from "react";

import {
    previewClassification,
} from "../api/ticketApi.js";

import {
    getErrorMessage,
} from "../utils/errorHandler.js";

import {
    TICKET_LIMITS,
    TICKET_CATEGORIES,
    TICKET_PRIORITIES,
} from "../config/ticketConfig.js";

const DEBOUNCE_DELAY = 700;

// Normalize classification response
const normalizeClassification = (response) => {
    const result =
        response.classification ||
        response.suggestions ||
        response.suggestion ||
        response;

    const category =
        result.suggestedCategory ||
        result.category;

    const priority =
        result.suggestedPriority ||
        result.priority;

    if (
        !TICKET_CATEGORIES.includes(category) ||
        !TICKET_PRIORITIES.includes(priority)
    ) {
        throw new Error(
            "Invalid classification response."
        );
    }

    return {
        category,
        priority,
    };
};

const useTicketClassification = ({
    title = "",
    description = "",
    enabled = true,
}) => {
    const cleanTitle = title.trim();
    const cleanDescription = description.trim();

    const [state, setState] = useState({
        key: "",
        classification: null,
        loading: false,
        error: "",
    });

    const [retryCount, setRetryCount] = useState(0);

    // Validate classification input
    const canClassify =
        enabled &&
        cleanTitle.length >= TICKET_LIMITS.TITLE_MIN &&
        cleanTitle.length <= TICKET_LIMITS.TITLE_MAX &&
        cleanDescription.length >=
            TICKET_LIMITS.DESCRIPTION_MIN &&
        cleanDescription.length <=
            TICKET_LIMITS.DESCRIPTION_MAX;

    const requestKey = canClassify
        ? JSON.stringify([
            cleanTitle,
            cleanDescription,
            retryCount,
        ])
        : "";

    // Fetch classification after debounce
    useEffect(() => {
        if (!canClassify) {
            return;
        }

        let active = true;

        const timer = setTimeout(async () => {
            setState({
                key: requestKey,
                classification: null,
                loading: true,
                error: "",
            });

            try {
                const response =
                    await previewClassification({
                        title: cleanTitle,
                        description: cleanDescription,
                    });

                if (!response.success) {
                    throw new Error(
                        response.message ||
                        "Unable to classify ticket."
                    );
                }

                const classification =
                    normalizeClassification(response);

                if (!active) {
                    return;
                }

                setState({
                    key: requestKey,
                    classification,
                    loading: false,
                    error: "",
                });
            } catch (error) {
                if (!active) {
                    return;
                }

                setState({
                    key: requestKey,
                    classification: null,
                    loading: false,
                    error: getErrorMessage(error),
                });
            }
        }, DEBOUNCE_DELAY);

        return () => {
            active = false;
            clearTimeout(timer);
        };
    }, [
        canClassify,
        cleanTitle,
        cleanDescription,
        requestKey,
    ]);

    // Ignore suggestions for outdated input
    const isCurrent =
        canClassify &&
        state.key === requestKey;

    const classification = isCurrent
        ? state.classification
        : null;

    const loading =
        canClassify &&
        (!isCurrent || state.loading);

    const error = isCurrent
        ? state.error
        : "";

    // Retry classification
    const retryClassification = () => {
        setRetryCount((previous) => previous + 1);
    };

    return {
        classification,
        loading,
        error,
        canClassify,
        retryClassification,
    };
};

export default useTicketClassification;
