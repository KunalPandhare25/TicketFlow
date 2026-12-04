
import eventBus from "./eventBus.js";
import EVENTS from "./eventTypes.js";
import Ticket from "../models/Ticket.js";

import {
    createNotifications,
    getAdminIds,
} from "../services/notificationService.js";

let initialized = false;

// Register event listeners with error handling
const registerListener = (event, handler) => {
    eventBus.on(event, async (data) => {
        try {
            await handler(data);
        } catch (error) {
            console.error(
                `[NOTIFICATION ERROR] ${event}:`,
                error.message
            );
        }
    });
};

// Reusable notification helper
const notify = async (
    data,
    recipients,
    type,
    title,
    message
) => {
    return createNotifications({
        recipients,
        sender: data.userId ?? null,
        ticket: data.ticketMongoId,
        ticketId: data.ticketId,
        type,
        title,
        message,
    });
};

// Initialize notification event listeners
const initializeNotificationListeners = () => {
    if (initialized) return;

    initialized = true;

    // 1. New ticket created
    registerListener(
        EVENTS.TICKET_CREATED,
        async (data) => {
            const admins = await getAdminIds();

            await notify(
                data,
                admins,
                "TICKET_CREATED",
                "New support ticket",
                `A new ${data.priority} priority ticket ${data.ticketId} has been created.`
            );
        }
    );

    // 2. Ticket updated
    registerListener(
        EVENTS.TICKET_UPDATED,
        async (data) => {
            const admins = await getAdminIds();

            await notify(
                data,
                admins,
                "TICKET_UPDATED",
                "Ticket details updated",
                `The details of ticket ${data.ticketId} have been updated.`
            );
        }
    );

    // 3. Ticket deleted
    registerListener(
        EVENTS.TICKET_DELETED,
        async (data) => {
            const admins = await getAdminIds();

            await notify(
                data,
                admins,
                "TICKET_DELETED",
                "Ticket deleted",
                `Ticket ${data.ticketId} has been deleted.`
            );
        }
    );

    // 4. Ticket status changed
    registerListener(
        EVENTS.TICKET_STATUS_CHANGED,
        async (data) => {
            // These statuses have dedicated events.
            // Avoid duplicate notifications.
            if (
                ["Resolved", "Closed"].includes(
                    data.newStatus
                )
            ) {
                return;
            }

            await notify(
                data,
                [data.ownerId],
                "STATUS_CHANGED",
                "Ticket status updated",
                `Your ticket ${data.ticketId} changed from ${data.previousStatus} to ${data.newStatus}.`
            );
        }
    );

    // 5. Ticket priority changed
    registerListener(
        EVENTS.TICKET_PRIORITY_CHANGED,
        async (data) => {
            await notify(
                data,
                [data.ownerId],
                "PRIORITY_CHANGED",
                "Ticket priority updated",
                `Your ticket ${data.ticketId} now has ${data.priority} priority.`
            );
        }
    );

    // 6. Ticket assigned
    registerListener(
        EVENTS.TICKET_ASSIGNED,
        async (data) => {
            await notify(
                data,
                [data.assignedTo],
                "TICKET_ASSIGNED",
                "New ticket assigned",
                `Ticket ${data.ticketId} has been assigned to you.`
            );

            await notify(
                data,
                [data.ownerId],
                "TICKET_ASSIGNED",
                "Support agent assigned",
                `An administrator has been assigned to your ticket ${data.ticketId}.`
            );
        }
    );

    // 7. Ticket resolved
    registerListener(
        EVENTS.TICKET_RESOLVED,
        async (data) => {
            await notify(
                data,
                [data.ownerId],
                "TICKET_RESOLVED",
                "Ticket resolved",
                `Your support ticket ${data.ticketId} has been resolved.`
            );
        }
    );

    // 8. Ticket closed
    registerListener(
        EVENTS.TICKET_CLOSED,
        async (data) => {
            await notify(
                data,
                [data.ownerId],
                "TICKET_CLOSED",
                "Ticket closed",
                `Your support ticket ${data.ticketId} has been closed.`
            );
        }
    );

    // 9. Comment added
    registerListener(
        EVENTS.COMMENT_ADDED,
        async (data) => {
            const ticket = await Ticket.findById(
                data.ticketMongoId
            ).select("createdBy assignedTo");

            if (!ticket) return;

            let recipients;

            // Ticket owner posted the comment
            if (
                ticket.createdBy.toString() ===
                data.userId?.toString()
            ) {
                recipients = ticket.assignedTo
                    ? [ticket.assignedTo]
                    : await getAdminIds();
            } else {
                // Administrator posted the comment
                recipients = [ticket.createdBy];
            }

            await notify(
                data,
                recipients,
                "COMMENT_ADDED",
                "New ticket comment",
                `A new comment has been added to ticket ${data.ticketId}.`
            );
        }
    );

    // 10. SLA deadline breached
    registerListener(
        EVENTS.TICKET_ESCALATED,
        async (data) => {
            const admins = await getAdminIds();

            await notify(
                data,
                admins,
                "TICKET_ESCALATED",
                "SLA deadline breached",
                `Ticket ${data.ticketId} has exceeded its SLA deadline and requires immediate attention.`
            );
        }
    );


    // Ticket reopened notification
    registerListener(
        EVENTS.TICKET_REOPENED,
        async (data) => {
            const recipients = data.assignedTo
                ? [data.assignedTo]
                : await getAdminIds();

            await notify(
                data,
                recipients,
                "TICKET_REOPENED",
                "Support ticket reopened",
                `Ticket ${data.ticketId} has been reopened and requires further attention.`
            );
        }
    );


    // Feedback submitted notification
    registerListener(
        EVENTS.FEEDBACK_SUBMITTED,
        async (data) => {
            const recipients = data.assignedTo
                ? [data.assignedTo]
                : await getAdminIds();

            await notify(
                data,
                recipients,
                "FEEDBACK_SUBMITTED",
                "New customer feedback",
                `Ticket ${data.ticketId} received a ${data.rating}-star rating.`
            );
        }
    );


    console.log(
        "TicketFlow notification listeners initialized"
    );
};



export default initializeNotificationListeners;
