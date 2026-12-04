
import { useRef, useState } from "react";

import { createTicket } from "../api/ticketApi.js";
import { getErrorMessage } from "../utils/errorHandler.js";

import {
    TICKET_LIMITS,
    TICKET_CATEGORIES,
    TICKET_PRIORITIES,
} from "../config/ticketConfig.js";

const INITIAL_VALUES = {
    title: "",
    description: "",
    category: "Auto",
    priority: "Auto",
};

// Validate ticket fields
const validateField = (name, value) => {
    const text = String(value || "").trim();

    switch (name) {
        case "title":
            if (!text) {
                return "Ticket title is required.";
            }

            if (text.length < TICKET_LIMITS.TITLE_MIN) {
                return `Title must contain at least ${TICKET_LIMITS.TITLE_MIN} characters.`;
            }

            if (text.length > TICKET_LIMITS.TITLE_MAX) {
                return `Title cannot exceed ${TICKET_LIMITS.TITLE_MAX} characters.`;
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
                return `Description must contain at least ${TICKET_LIMITS.DESCRIPTION_MIN} characters.`;
            }

            if (
                text.length >
                TICKET_LIMITS.DESCRIPTION_MAX
            ) {
                return `Description cannot exceed ${TICKET_LIMITS.DESCRIPTION_MAX} characters.`;
            }

            break;

        case "category":
            if (
                value !== "Auto" &&
                !TICKET_CATEGORIES.includes(value)
            ) {
                return "Select a valid category.";
            }

            break;

        case "priority":
            if (
                value !== "Auto" &&
                !TICKET_PRIORITIES.includes(value)
            ) {
                return "Select a valid priority.";
            }

            break;

        default:
            break;
    }

    return "";
};

// Validate entire form
const validateForm = (values) => {
    const errors = {};

    Object.keys(INITIAL_VALUES).forEach((field) => {
        const message = validateField(
            field,
            values[field]
        );

        if (message) {
            errors[field] = message;
        }
    });

    return errors;
};

const useTicketForm = () => {
    const [values, setValues] = useState({
        ...INITIAL_VALUES,
    });

    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState("");

    const submittingRef = useRef(false);

    // Update form field
    const updateField = (name, value) => {
        if (
            !Object.prototype.hasOwnProperty.call(
                INITIAL_VALUES,
                name
            )
        ) {
            return;
        }

        setValues((previous) => ({
            ...previous,
            [name]: value,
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
        setTouched((previous) => ({
            ...previous,
            [name]: true,
        }));

        setErrors((previous) => ({
            ...previous,
            [name]: validateField(name, values[name]),
        }));
    };

    // Reset form
    const resetForm = () => {
        if (submittingRef.current) {
            return;
        }

        setValues({ ...INITIAL_VALUES });
        setErrors({});
        setTouched({});
        setSubmitError("");
    };

    // Prepare API request payload
    const buildPayload = () => {
        const payload = {
            title: values.title.trim(),
            description: values.description.trim(),
        };

        if (values.category !== "Auto") {
            payload.category = values.category;
        }

        if (values.priority !== "Auto") {
            payload.priority = values.priority;
        }

        return payload;
    };

    // Submit new ticket
    const submitTicket = async () => {
        if (submittingRef.current) {
            return {
                success: false,
                message: "Submission already in progress.",
            };
        }

        const validationErrors = validateForm(values);

        setTouched({
            title: true,
            description: true,
            category: true,
            priority: true,
        });

        setErrors(validationErrors);

        if (Object.keys(validationErrors).length > 0) {
            return {
                success: false,
                validationFailed: true,
                message: "Please correct the form errors.",
            };
        }

        submittingRef.current = true;
        setSubmitting(true);
        setSubmitError("");

        try {
            const payload = buildPayload();

            const response = await createTicket(payload);

            if (!response.success || !response.ticket) {
                throw new Error(
                    response.message ||
                    "Unable to create ticket."
                );
            }

            return {
                success: true,
                message:
                    response.message ||
                    "Ticket created successfully.",
                ticket: response.ticket,
                classification: response.classification,
            };
        } catch (error) {
            const message = getErrorMessage(error);

            const serverErrors =
                error.response?.data?.errors;

            if (Array.isArray(serverErrors)) {
                const fieldErrors = {};

                serverErrors.forEach((item) => {
                    const field =
                        item.field || item.path || item.param;

                    if (
                        field &&
                        Object.prototype.hasOwnProperty.call(
                            INITIAL_VALUES,
                            field
                        )
                    ) {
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
            submittingRef.current = false;
            setSubmitting(false);
        }
    };

    const isDirty = Object.keys(INITIAL_VALUES).some(
        (field) => values[field] !== INITIAL_VALUES[field]
    );

    const isValid =
        Object.keys(validateForm(values)).length === 0;

    return {
        values,
        errors,
        touched,
        submitting,
        submitError,
        isDirty,
        isValid,
        updateField,
        handleBlur,
        resetForm,
        submitTicket,
    };
};

export default useTicketForm;
