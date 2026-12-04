
import {
    useEffect,
    useRef,
    useState,
} from "react";

import useAuth from "./useAuth.js";

import {
    getTicketById,
    updateTicket,
} from "../api/ticketApi.js";

import {
    getErrorMessage,
} from "../utils/errorHandler.js";

import {
    TICKET_LIMITS,
    TICKET_CATEGORIES,
} from "../config/ticketConfig.js";

import {
    canEditTicket,
} from "../utils/ticketUtils.js";

const INITIAL_VALUES = {
    title: "",
    description: "",
    category: "",
    priority: "",
};

// Extract editable ticket information
const getFormValues = (ticket) => ({
    title: ticket.title || "",
    description: ticket.description || "",
    category: ticket.category || "",
    priority: ticket.priority || "",
});

// Validate editable fields
const validateField = (name, value) => {
    const text = String(value || "").trim();

    switch (name) {
        case "title":
            if (!text) {
                return "Ticket title is required.";
            }

            if (text.length < TICKET_LIMITS.TITLE_MIN) {
                return "Title must contain at least 5 characters.";
            }

            if (text.length > TICKET_LIMITS.TITLE_MAX) {
                return "Title cannot exceed 100 characters.";
            }

            break;

        case "description":
            if (!text) {
                return "Description is required.";
            }

            if (
                text.length <
                TICKET_LIMITS.DESCRIPTION_MIN
            ) {
                return "Description must contain at least 10 characters.";
            }

            if (
                text.length >
                TICKET_LIMITS.DESCRIPTION_MAX
            ) {
                return "Description cannot exceed 2000 characters.";
            }

            break;

        case "category":
            if (!TICKET_CATEGORIES.includes(value)) {
                return "Select a valid category.";
            }

            break;

        default:
            break;
    }

    return "";
};

const EDITABLE_FIELDS = [
    "title",
    "description",
    "category",
];

const useEditTicket = (id) => {
    const { user } = useAuth();
    const userId = user?.id;

    const requestKey = `${userId || ""}:${id || ""}`;

    const [state, setState] = useState({
        key: "",
        ticket: null,
        originalValues: INITIAL_VALUES,
        values: INITIAL_VALUES,
        loading: true,
        error: "",
    });

    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState("");
    const [retryCount, setRetryCount] = useState(0);

    const sessionRef = useRef(null);

    // Fetch existing ticket
    useEffect(() => {
        const session = {
            key: requestKey,
            active: true,
            submitting: false,
        };

        sessionRef.current = session;

        const timer = setTimeout(async () => {
            setErrors({});
            setTouched({});
            setSubmitting(false);
            setSubmitError("");

            setState({
                key: requestKey,
                ticket: null,
                originalValues: INITIAL_VALUES,
                values: INITIAL_VALUES,
                loading: true,
                error: "",
            });

            try {
                if (!id || !userId) {
                    throw new Error(
                        "Invalid ticket or user session."
                    );
                }

                const response = await getTicketById(id);

                if (!response.success || !response.ticket) {
                    throw new Error(
                        response.message ||
                        "Unable to load ticket."
                    );
                }

                if (!session.active) {
                    return;
                }

                const values = getFormValues(
                    response.ticket
                );

                setState({
                    key: requestKey,
                    ticket: response.ticket,
                    originalValues: values,
                    values,
                    loading: false,
                    error: "",
                });
            } catch (error) {
                if (!session.active) {
                    return;
                }

                setState({
                    key: requestKey,
                    ticket: null,
                    originalValues: INITIAL_VALUES,
                    values: INITIAL_VALUES,
                    loading: false,
                    error: getErrorMessage(error),
                });
            }
        }, 0);

        return () => {
            session.active = false;
            clearTimeout(timer);
        };
    }, [id, userId, requestKey, retryCount]);

    const isCurrent = state.key === requestKey;

    const ticket = isCurrent
        ? state.ticket
        : null;

    const values = isCurrent
        ? state.values
        : INITIAL_VALUES;

    const loading = !isCurrent || state.loading;

    const error = isCurrent
        ? state.error
        : "";

    const editable = canEditTicket(ticket);

    // Update editable field
    const updateField = (name, value) => {
        if (
            !EDITABLE_FIELDS.includes(name) ||
            !editable ||
            submitting
        ) {
            return;
        }

        setState((previous) => ({
            ...previous,
            values: {
                ...previous.values,
                [name]: value,
            },
        }));

        setSubmitError("");

        setErrors((previous) => ({
            ...previous,
            [name]: touched[name]
                ? validateField(name, value)
                : "",
        }));
    };

    // Validate field on blur
    const handleBlur = (name) => {
        if (!EDITABLE_FIELDS.includes(name)) {
            return;
        }

        setTouched((previous) => ({
            ...previous,
            [name]: true,
        }));

        setErrors((previous) => ({
            ...previous,
            [name]: validateField(name, values[name]),
        }));
    };

    // Restore original ticket values
    const resetForm = () => {
        if (submitting) {
            return;
        }

        setState((previous) => ({
            ...previous,
            values: {
                ...previous.originalValues,
            },
        }));

        setErrors({});
        setTouched({});
        setSubmitError("");
    };

    const isDirty =
        isCurrent &&
        EDITABLE_FIELDS.some(
            (field) =>
                values[field] !==
                state.originalValues[field]
        );

    // Save ticket changes
    const submitChanges = async () => {
        const session = sessionRef.current;

        if (
            !session?.active ||
            session.key !== requestKey ||
            session.submitting
        ) {
            return {
                success: false,
                message: "Request already in progress or session unavailable.",
            };
        }

        if (!editable) {
            return {
                success: false,
                message: "Only open tickets can be edited.",
            };
        }

        if (!isDirty) {
            return {
                success: false,
                message: "No changes to save.",
            };
        }

        const validationErrors = {};

        EDITABLE_FIELDS.forEach((field) => {
            const message = validateField(
                field,
                values[field]
            );

            if (message) {
                validationErrors[field] = message;
            }
        });

        setTouched({
            title: true,
            description: true,
            category: true,
        });

        setErrors(validationErrors);

        if (Object.keys(validationErrors).length > 0) {
            return {
                success: false,
                validationFailed: true,
                message: "Please correct the form errors.",
            };
        }

        // Include only changed editable fields
        const payload = {};

        EDITABLE_FIELDS.forEach((field) => {
            const value = values[field].trim();

            if (
                value !==
                state.originalValues[field].trim()
            ) {
                payload[field] = value;
            }
        });

        if (Object.keys(payload).length === 0) {
            return {
                success: false,
                message: "No changes to save.",
            };
        }

        session.submitting = true;
        setSubmitting(true);
        setSubmitError("");

        try {
            const response = await updateTicket(
                id,
                payload
            );

            if (!session.active) {
                return {
                    success: false,
                    cancelled: true,
                };
            }

            if (!response.success || !response.ticket) {
                throw new Error(
                    response.message ||
                    "Unable to update ticket."
                );
            }

            const updatedValues = getFormValues(
                response.ticket
            );

            setState((previous) => ({
                ...previous,
                ticket: response.ticket,
                originalValues: updatedValues,
                values: updatedValues,
            }));

            return {
                success: true,
                message:
                    response.message ||
                    "Ticket updated successfully.",
                ticket: response.ticket,
            };
        } catch (error) {
            if (!session.active) {
                return {
                    success: false,
                    cancelled: true,
                };
            }

            const message = getErrorMessage(error);

            const serverErrors =
                error.response?.data?.errors;

            if (Array.isArray(serverErrors)) {
                const fieldErrors = {};

                serverErrors.forEach((item) => {
                    const field =
                        item.field ||
                        item.path ||
                        item.param;

                    if (EDITABLE_FIELDS.includes(field)) {
                        fieldErrors[field] =
                            item.message ||
                            item.msg ||
                            "Invalid value.";
                    }
                });

                setErrors((previous) => ({
                    ...previous,
                    ...fieldErrors,
                }));
            }

            setSubmitError(message);

            return {
                success: false,
                message,
            };
        } finally {
            session.submitting = false;

            if (session.active) {
                setSubmitting(false);
            }
        }
    };

    // Retry loading ticket
    const retryLoad = () => {
        setRetryCount((previous) => previous + 1);
    };

    return {
        ticket,
        values,
        errors,
        loading,
        error,
        editable,
        submitting,
        submitError,
        isDirty,
        updateField,
        handleBlur,
        resetForm,
        submitChanges,
        retryLoad,
    };
};

export default useEditTicket;
