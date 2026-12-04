
// Category classification rules
const CATEGORY_KEYWORDS = {
    Technical: [
        "error",
        "bug",
        "crash",
        "server",
        "website",
        "loading",
        "not working",
        "connection",
        "system",
        "slow",
        "data loss",
        "security breach",
    ],

    Account: [
        "login",
        "password",
        "account",
        "registration",
        "sign in",
        "verification",
        "otp",
        "authentication",
        "profile",
        "account hacked",
    ],

    Billing: [
        "payment",
        "refund",
        "invoice",
        "transaction",
        "money",
        "deducted",
        "billing",
        "subscription",
        "charged",
    ],

    "Feature Request": [
        "new feature",
        "suggestion",
        "enhancement",
        "improvement",
        "feature request",
        "add feature",
        "recommendation",
    ],

    General: [
        "help",
        "question",
        "inquiry",
        "information",
        "guidance",
        "support",
    ],
};

// Priority classification rules
const PRIORITY_KEYWORDS = {
    Critical: [
        "server down",
        "system down",
        "data loss",
        "security breach",
        "account hacked",
        "system outage",
        "database failure",
    ],

    High: [
        "urgent",
        "unable to login",
        "cannot login",
        "payment failed",
        "money deducted",
        "payment deducted",
        "access denied",
        "blocked",
        "as soon as possible",
    ],

    Medium: [
        "error",
        "bug",
        "slow",
        "not working",
        "loading",
        "issue",
        "problem",
    ],

    Low: [
        "suggestion",
        "feedback",
        "inquiry",
        "information",
        "new feature",
        "improvement",
        "question",
    ],
};

// Normalize text before classification
const normalizeText = (text = "") => {
    return text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, " ")
        .trim();
};

// Check whether a complete keyword or phrase exists
const containsKeyword = (text, keyword) => {
    const normalizedKeyword = normalizeText(keyword);

    return ` ${text} `.includes(
        ` ${normalizedKeyword} `
    );
};

// Classify ticket category
export const classifyCategory = (title, description) => {
    const text = normalizeText(
        `${title} ${description}`
    );

    let bestCategory = "General";
    let highestScore = 0;

    for (const [category, keywords] of Object.entries(
        CATEGORY_KEYWORDS
    )) {
        let score = 0;

        for (const keyword of keywords) {
            if (containsKeyword(text, keyword)) {
                score++;
            }
        }

        if (score > highestScore) {
            highestScore = score;
            bestCategory = category;
        }
    }

    return bestCategory;
};

// Classify ticket priority
export const classifyPriority = (title, description) => {
    const text = normalizeText(
        `${title} ${description}`
    );

    // Check highest priority first
    const priorityOrder = [
        "Critical",
        "High",
        "Medium",
        "Low",
    ];

    for (const priority of priorityOrder) {
        const keywords = PRIORITY_KEYWORDS[priority];

        const matched = keywords.some((keyword) =>
            containsKeyword(text, keyword)
        );

        if (matched) {
            return priority;
        }
    }

    return "Medium";
};

// Combined ticket classification
export const classifyTicket = (title, description) => {
    return {
        category: classifyCategory(title, description),
        priority: classifyPriority(title, description),
    };
};
