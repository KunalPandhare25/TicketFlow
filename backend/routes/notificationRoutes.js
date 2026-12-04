
import express from "express";

import {
    protect,
} from "../middleware/authMiddleware.js";

import {
    authorizeRoles,
} from "../middleware/roleMiddleware.js";

import {
    getNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
} from "../controllers/notificationController.js";

const router = express.Router();

// Protect all notification endpoints
router.use(protect);
router.use(authorizeRoles("user", "admin"));

// Get notifications
router.get("/", getNotifications);

// Get unread count
router.get("/unread-count", getUnreadCount);

// Mark all notifications as read
router.patch("/read-all", markAllAsRead);

// Mark one notification as read
router.patch("/:id/read", markAsRead);

// Delete notification
router.delete("/:id", deleteNotification);

export default router;
