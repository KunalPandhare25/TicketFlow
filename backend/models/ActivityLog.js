
import mongoose from "mongoose";

const activityLogSchema = new mongoose.Schema(
    {
        ticket: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Ticket",
            required: true,
        },

        ticketId: {
            type: String,
            required: true,
        },

        performedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null,
        },

        action: {
            type: String,
            required: true,
            enum: [
                "TICKET_CREATED",
                "TICKET_UPDATED",
                "TICKET_DELETED",
                "STATUS_CHANGED",
                "PRIORITY_CHANGED",
                "TICKET_ASSIGNED",
                "TICKET_RESOLVED",
                "TICKET_CLOSED",
                "TICKET_REOPENED",
                "TICKET_ESCALATED",
                "COMMENT_ADDED",
                "FEEDBACK_SUBMITTED",
            ],
        },

        description: {
            type: String,
            required: true,
            trim: true,
        },

        metadata: {
            type: mongoose.Schema.Types.Mixed,
            default: () => ({}),
        },
    },
    {
        timestamps: true,
    }
);

// Index for retrieving ticket activity efficiently
activityLogSchema.index({
    ticket: 1,
    createdAt: 1,
    _id: 1,
});

const ActivityLog = mongoose.model(
    "ActivityLog",
    activityLogSchema
);

export default ActivityLog;
