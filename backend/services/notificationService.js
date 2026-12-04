
import Notification from "../models/Notification.js";
import User from "../models/User.js";

// Retrieve administrator IDs
export const getAdminIds = async () => {
    const admins = await User.find({
        role: "admin",
    })
        .select("_id")
        .lean();

    return admins.map((admin) => admin._id);
};

// Create notifications for one or more recipients
export const createNotifications = async ({
    recipients,
    sender = null,
    ticket = null,
    ticketId = null,
    type,
    title,
    message,
}) => {
    // Convert IDs to strings and remove duplicates
    const uniqueRecipients = [
        ...new Set(
            recipients
                .filter(Boolean)
                .map((id) => id.toString())
        ),
    ];

    // Do not notify the person who triggered the event
    const validRecipients = uniqueRecipients.filter(
        (recipient) =>
            !sender || recipient !== sender.toString()
    );

    if (validRecipients.length === 0) {
        return [];
    }

    // Prepare notification documents
    const documents = validRecipients.map(
        (recipient) => ({
            recipient,
            sender,
            ticket,
            ticketId,
            type,
            title,
            message,
            isRead: false,
            readAt: null,
        })
    );

    // Insert all notifications
    const notifications =
        await Notification.insertMany(documents);

    console.log(
        `[NOTIFICATION] ${notifications.length} ${type} notification(s) created`
    );

    return notifications;
};
