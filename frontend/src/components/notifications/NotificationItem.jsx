
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    Check,
    LoaderCircle,
    Trash2,
    ArrowUpRight,
} from "lucide-react";

import toast from "react-hot-toast";

import useAuth from "../../hooks/useAuth.js";
import useNotifications from "../../hooks/useNotifications.js";

import DeleteNotificationDialog from "./DeleteNotificationDialog.jsx";

import {
    getNotificationConfig,
    formatNotificationTime,
    formatNotificationDateTime,
    isNotificationUnread,
    getNotificationTicketPath,
} from "../../utils/notificationUtils.js";

const NotificationItem = ({
    notification,
    onNavigate,
}) => {
    const { user } = useAuth();
    const navigate = useNavigate();

    const {
        markNotificationAsRead,
        removeNotification,
        activeAction,
        isMutating,
        actionError,
        clearActionError,
    } = useNotifications();

    const [showDeleteDialog, setShowDeleteDialog] =
        useState(false);

    const config = getNotificationConfig(
        notification.type
    );

    const Icon = config.icon;

    const isUnread =
        isNotificationUnread(notification);

    const notificationId =
        notification._id || notification.id;

    const ticketPath = getNotificationTicketPath(
        notification,
        user?.role
    );

    const canViewTicket = Boolean(ticketPath);

    const isMarkingAsRead =
        activeAction?.type === "read" &&
        activeAction?.id === notificationId;

    const isDeleting =
        activeAction?.type === "delete" &&
        activeAction?.id === notificationId;

    // Mark notification as read
    const handleMarkAsRead = async () => {
        if (
            !notificationId ||
            !isUnread ||
            isMutating
        ) {
            return;
        }

        const success =
            await markNotificationAsRead(
                notificationId
            );

        if (success) {
            toast.success(
                "Notification marked as read."
            );
        } else {
            toast.error(
                "Unable to mark notification as read."
            );
        }
    };

    // Update read status when opening a ticket
    const markReadOnNavigation = async () => {
        const success =
            await markNotificationAsRead(
                notificationId
            );

        if (!success) {
            toast.error(
                "Ticket opened, but notification could not be marked as read."
            );
        }
    };

    // Open associated ticket
    const handleViewTicket = () => {
        if (!canViewTicket || isMutating) {
            return;
        }

        if (isUnread && notificationId) {
            void markReadOnNavigation();
        }

        if (typeof onNavigate === "function") {
            onNavigate();
        }

        navigate(ticketPath);
    };

    // Open delete confirmation
    const handleOpenDelete = () => {
        if (!notificationId || isMutating) {
            return;
        }

        clearActionError();
        setShowDeleteDialog(true);
    };

    // Close delete confirmation
    const handleCloseDelete = () => {
        if (isDeleting) return;

        setShowDeleteDialog(false);
        clearActionError();
    };

    // Delete notification
    const handleDelete = async () => {
        if (!notificationId || isMutating) {
            return;
        }

        const success =
            await removeNotification(
                notificationId
            );

        if (success) {
            setShowDeleteDialog(false);

            toast.success(
                "Notification deleted successfully."
            );
        } else {
            toast.error(
                "Unable to delete notification."
            );
        }
    };

    const actionButtonStyle =
        "inline-flex min-h-8 min-w-8 shrink-0 items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-50";

    return (
        <>
            <article
                className={`@container min-w-0 rounded-xl border px-3 py-3 transition-colors ${
                    isUnread
                        ? "border-violet-100 bg-violet-50/70 dark:border-violet-500/10 dark:bg-violet-500/10"
                        : "border-transparent hover:border-slate-100 hover:bg-slate-50 dark:hover:border-white/5 dark:hover:bg-white/3"
                }`}
            >
                <div className="flex min-w-0 items-start gap-3 @min-[560px]:items-center">

                    {/* Notification icon */}
                    <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${config.backgroundClass}`}
                    >
                        <Icon
                            size={18}
                            strokeWidth={1.8}
                            className={config.iconClass}
                            aria-hidden="true"
                        />
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col gap-2 @min-[560px]:flex-row @min-[560px]:items-center @min-[560px]:gap-4">

                        {/* Notification information */}
                        <div className="min-w-0 flex-1">

                            <div className="flex min-w-0 items-center gap-2">

                                <h4
                                    className={`min-w-0 wrap-break-word text-sm leading-relaxed ${
                                        isUnread
                                            ? "font-semibold text-slate-900 dark:text-white"
                                            : "font-medium text-slate-700 dark:text-slate-200"
                                    }`}
                                >
                                    {notification.title ||
                                        config.label}
                                </h4>

                                {isUnread && (
                                    <span
                                        className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary dark:bg-violet-400"
                                        aria-label="Unread notification"
                                        title="Unread notification"
                                    />
                                )}

                            </div>

                            <p className="mt-0.5 line-clamp-2 wrap-break-word text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                                {notification.message ||
                                    notification.description ||
                                    "You have a new notification."}
                            </p>

                            {/* Notification timestamp */}
                            <time
                                title={formatNotificationDateTime(
                                    notification.createdAt
                                )}
                                className="mt-1.5 block text-[11px] text-slate-400 dark:text-slate-400"
                            >
                                {formatNotificationTime(
                                    notification.createdAt
                                )}
                            </time>

                        </div>

                        {/* Notification actions */}
                        <div className="flex shrink-0 flex-wrap items-center gap-1.5 @min-[560px]:justify-end">

                            {/* View associated ticket */}
                            {canViewTicket && (
                                <button
                                    type="button"
                                    onClick={handleViewTicket}
                                    disabled={isMutating}
                                    aria-label="View ticket"
                                    title="View ticket"
                                    className={`${actionButtonStyle} bg-violet-100 text-primary hover:bg-violet-200 focus-visible:ring-primary dark:bg-violet-500/15 dark:text-violet-300 dark:hover:bg-violet-500/25`}
                                >
                                    <ArrowUpRight
                                        size={15}
                                        strokeWidth={1.8}
                                        aria-hidden="true"
                                    />

                                    <span className="@min-[560px]:hidden">
                                        View ticket
                                    </span>
                                </button>
                            )}

                            {/* Mark as read */}
                            {isUnread && notificationId && (
                                <button
                                    type="button"
                                    onClick={handleMarkAsRead}
                                    disabled={isMutating}
                                    aria-busy={isMarkingAsRead}
                                    aria-label="Mark notification as read"
                                    title="Mark as read"
                                    className={`${actionButtonStyle} text-primary hover:bg-violet-100 focus-visible:ring-primary dark:text-violet-300 dark:hover:bg-violet-500/15`}
                                >
                                    {isMarkingAsRead ? (
                                        <LoaderCircle
                                            size={15}
                                            className="animate-spin"
                                            aria-hidden="true"
                                        />
                                    ) : (
                                        <Check
                                            size={15}
                                            strokeWidth={2}
                                            aria-hidden="true"
                                        />
                                    )}

                                    <span className="@min-[560px]:hidden">
                                        {isMarkingAsRead
                                            ? "Marking..."
                                            : "Mark as read"}
                                    </span>
                                </button>
                            )}

                            {/* Delete notification */}
                            {notificationId && (
                                <button
                                    type="button"
                                    onClick={handleOpenDelete}
                                    disabled={isMutating}
                                    aria-busy={isDeleting}
                                    aria-label={`Delete ${
                                        notification.title ||
                                        "notification"
                                    }`}
                                    title="Delete notification"
                                    className={`${actionButtonStyle} text-rose-600 hover:bg-rose-50 focus-visible:ring-rose-500 dark:text-rose-400 dark:hover:bg-rose-500/10`}
                                >
                                    {isDeleting ? (
                                        <LoaderCircle
                                            size={15}
                                            className="animate-spin"
                                            aria-hidden="true"
                                        />
                                    ) : (
                                        <Trash2
                                            size={15}
                                            strokeWidth={1.8}
                                            aria-hidden="true"
                                        />
                                    )}

                                    <span className="@min-[560px]:hidden">
                                        {isDeleting
                                            ? "Deleting..."
                                            : "Delete"}
                                    </span>
                                </button>
                            )}

                        </div>

                    </div>

                </div>
            </article>

            {/* Delete confirmation dialog */}
            {showDeleteDialog && (
                <DeleteNotificationDialog
                    open={showDeleteDialog}
                    notification={notification}
                    loading={isDeleting}
                    error={actionError}
                    onConfirm={handleDelete}
                    onClose={handleCloseDelete}
                />
            )}
        </>
    );
};

export default NotificationItem;
