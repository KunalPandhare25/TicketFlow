
export const REOPEN_REASON_MIN_LENGTH = 10;
export const REOPEN_REASON_MAX_LENGTH = 500;

export const FEEDBACK_MESSAGE_MAX_LENGTH = 1000;

export const FEEDBACK_MIN_RATING = 1;
export const FEEDBACK_MAX_RATING = 5;

export const FEEDBACK_ELIGIBLE_STATUSES = [
    "Resolved",
    "Closed",
];

export const RATING_OPTIONS = [
    {
        value: 1,
        label: "Very dissatisfied",
        color: "#F43F5E",
    },
    {
        value: 2,
        label: "Dissatisfied",
        color: "#F97316",
    },
    {
        value: 3,
        label: "Neutral",
        color: "#F59E0B",
    },
    {
        value: 4,
        label: "Satisfied",
        color: "#84CC16",
    },
    {
        value: 5,
        label: "Very satisfied",
        color: "#10B981",
    },
];

export const DEFAULT_FEEDBACK_FORM = {
    rating: 0,
    message: "",
};
