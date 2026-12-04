
import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
    {
        recipient: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        sender: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null,
        },

        ticket: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Ticket",
            default: null,
        },

        ticketId: {
            type: String,
            default: null,
        },

        type: {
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

        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 150,
        },

        message: {
            type: String,
            required: true,
            trim: true,
            maxlength: 500,
        },

        isRead: {
            type: Boolean,
            default: false,
        },

        readAt: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

// Index for retrieving notifications
notificationSchema.index({
    recipient: 1,
    createdAt: -1,
    _id: -1,
});

// Index for unread notification queries
notificationSchema.index({
    recipient: 1,
    isRead: 1,
});

const Notification = mongoose.model(
    "Notification",
    notificationSchema
);

export default Notification;
