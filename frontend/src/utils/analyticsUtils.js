
import {
    ANALYTICS_COLORS,
    ANALYTICS_DATE_RANGES,
} from "../config/analyticsConfig.js";

// Convert a value into a valid number
export const toAnalyticsNumber = (value, fallback = 0) => {
    if (
        value === null ||
        value === undefined ||
        value === ""
    ) {
        return fallback;
    }

    const number = Number(value);

    return Number.isFinite(number)
        ? number
        : fallback;
};

// Format numerical statistics
export const formatAnalyticsNumber = (value) => {
    const number = toAnalyticsNumber(value, null);

    return number === null
        ? "—"
        : number.toLocaleString("en-IN");
};

// Format percentages
export const formatPercentage = (value, digits = 1) => {
    const number = toAnalyticsNumber(value, null);

    return number === null
        ? "—"
        : `${number.toFixed(digits)}%`;
};

// Format resolution duration
export const formatResolutionTime = (hours) => {
    const value = toAnalyticsNumber(hours, null);

    if (value === null || value < 0) {
        return "—";
    }

    const totalMinutes = Math.round(value * 60);

    if (totalMinutes < 60) {
        return `${totalMinutes}m`;
    }

    if (totalMinutes < 1440) {
        const h = Math.floor(totalMinutes / 60);
        const m = totalMinutes % 60;

        return m > 0
            ? `${h}h ${m}m`
            : `${h}h`;
    }

    const days = Math.floor(totalMinutes / 1440);

    const remainingHours = Math.floor(
        (totalMinutes % 1440) / 60
    );

    return remainingHours > 0
        ? `${days}d ${remainingHours}h`
        : `${days}d`;
};

// Format chart dates using UTC
export const formatAnalyticsDate = (value) => {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "—";
    }

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        timeZone: "UTC",
    });
};

// Calculate a percentage safely
export const calculatePercentage = (value, total) => {
    const numerator = toAnalyticsNumber(value);
    const denominator = toAnalyticsNumber(total);

    if (denominator <= 0) {
        return 0;
    }

    return (numerator / denominator) * 100;
};

// Validate selected analytics date range
export const isValidAnalyticsRange = (days) => {
    return ANALYTICS_DATE_RANGES.some(
        (range) => range.value === Number(days)
    );
};

// Prepare chart distribution data
export const prepareDistributionData = (
    distribution = [],
    colors = {}
) => {
    if (!Array.isArray(distribution)) {
        return [];
    }

    return distribution.map((item) => ({
        name: item.name || "Unknown",
        count: Math.max(
            0,
            toAnalyticsNumber(item.count)
        ),
        fill:
            colors[item.name] ||
            ANALYTICS_COLORS.slate,
    }));
};

// Prepare ticket trend data
export const prepareTrendData = (trends = []) => {
    if (!Array.isArray(trends)) {
        return [];
    }

    return trends.map((item) => ({
        date: item.date,
        label: formatAnalyticsDate(item.date),
        created: toAnalyticsNumber(item.created),
        resolved: toAnalyticsNumber(item.resolved),
    }));
};

// Prepare customer rating distribution
export const prepareRatingData = (distribution = []) => {
    const records = Array.isArray(distribution)
        ? distribution
        : [];

    return [1, 2, 3, 4, 5].map((rating) => {
        const record = records.find(
            (item) => Number(item.rating) === rating
        );

        return {
            rating,
            name: `${rating} Star`,
            count: Math.max(
                0,
                toAnalyticsNumber(record?.count)
            ),
        };
    });
};
