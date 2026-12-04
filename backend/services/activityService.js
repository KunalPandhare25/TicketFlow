
import ActivityLog from "../models/ActivityLog.js";

// Store ticket activity in MongoDB
export const createActivityLog = async ({
    ticket,
    ticketId,
    performedBy = null,
    action,
    description,
    metadata = {},
}) => {
    try {
        const activity = await ActivityLog.create({
            ticket,
            ticketId,
            performedBy,
            action,
            description,
            metadata,
        });

        console.log(`[ACTIVITY] ${action} recorded`);

        return activity;

    } catch (error) {
        console.error(
            "Activity log error:",
            error.message
        );

        return null;
    }
};
