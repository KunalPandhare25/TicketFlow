
import mongoose from "mongoose";
import Notification from "../models/Notification.js";

// Get logged-in user's notifications
export const getNotifications = async (req, res) => {
    try {
        const {
            page = "1",
            limit = "10",
            unreadOnly = "false",
        } = req.query;

        const pageNumber = Number(page);
        const pageSize = Number(limit);

        if (
            typeof page !== "string" ||
            typeof limit !== "string" ||
            !Number.isSafeInteger(pageNumber) ||
            !Number.isSafeInteger(pageSize) ||
            pageNumber < 1 ||
            pageNumber > 10000 ||
            pageSize < 1 ||
            pageSize > 100
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid pagination values",
            });
        }

        if (
            !["true", "false"].includes(unreadOnly)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid unreadOnly value",
            });
        }

        // Users can only access their notifications
        const filter = {
            recipient: req.user._id,
        };

        if (unreadOnly === "true") {
            filter.isRead = false;
        }

        const skip = (pageNumber - 1) * pageSize;

        const [
            notifications,
            totalNotifications,
            unreadCount,
        ] = await Promise.all([
            Notification.find(filter)
                .populate("sender", "name role")
                .sort({
                    createdAt: -1,
                    _id: -1,
                })
                .skip(skip)
                .limit(pageSize),

            Notification.countDocuments(filter),

            Notification.countDocuments({
                recipient: req.user._id,
                isRead: false,
            }),
        ]);

        return res.status(200).json({
            success: true,
            count: notifications.length,
            unreadCount,
            pagination: {
                totalNotifications,
                currentPage: pageNumber,
                totalPages: Math.ceil(
                    totalNotifications / pageSize
                ),
                limit: pageSize,
            },
            notifications,
        });

    } catch (error) {
        console.error(
            "Get notifications error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};


// Get unread notification count
export const getUnreadCount = async (req, res) => {
    try {
        const unreadCount =
            await Notification.countDocuments({
                recipient: req.user._id,
                isRead: false,
            });

        return res.status(200).json({
            success: true,
            unreadCount,
        });

    } catch (error) {
        console.error(
            "Unread count error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};


// Mark a single notification as read
export const markAsRead = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid notification ID",
            });
        }

        let notification =
            await Notification.findOneAndUpdate(
                {
                    _id: id,
                    recipient: req.user._id,
                    isRead: false,
                },
                {
                    $set: {
                        isRead: true,
                        readAt: new Date(),
                    },
                },
                {
                    returnDocument: "after",
                    runValidators: true,
                }
            );

        // Return existing document if already read
        if (!notification) {
            notification = await Notification.findOne({
                _id: id,
                recipient: req.user._id,
            });
        }

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: "Notification not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Notification marked as read",
            notification,
        });

    } catch (error) {
        console.error(
            "Mark notification error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};


// Mark all notifications as read
export const markAllAsRead = async (req, res) => {
    try {
        const result = await Notification.updateMany(
            {
                recipient: req.user._id,
                isRead: false,
            },
            {
                $set: {
                    isRead: true,
                    readAt: new Date(),
                },
            }
        );

        return res.status(200).json({
            success: true,
            message: "All notifications marked as read",
            modifiedCount: result.modifiedCount,
        });

    } catch (error) {
        console.error(
            "Mark all notifications error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};


// Delete a notification
export const deleteNotification = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid notification ID",
            });
        }

        const notification =
            await Notification.findOneAndDelete({
                _id: id,
                recipient: req.user._id,
            });

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: "Notification not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Notification deleted successfully",
        });

    } catch (error) {
        console.error(
            "Delete notification error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};
