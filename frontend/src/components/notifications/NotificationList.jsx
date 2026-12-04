
import { useMemo } from "react";

import {
    LoaderCircle,
    CircleAlert,
    CalendarDays,
} from "lucide-react";

import NotificationItem from "./NotificationItem.jsx";
import NotificationEmptyState from "./NotificationEmptyState.jsx";

import {
    groupNotificationsByDate,
} from "../../utils/notificationUtils.js";

import {
    NOTIFICATION_FILTERS,
} from "../../config/notificationConfig.js";

const NotificationList = ({
    notifications = [],
    filter = NOTIFICATION_FILTERS.ALL,
    loading = false,
    refreshing = false,
    error = "",
    refreshError = "",
    onRetry,
}) => {
    // Group notifications by date
    const groups = useMemo(
        () => groupNotificationsByDate(notifications),
        [notifications]
    );

    // Initial loading state
    if (loading) {
        return (
            <div
                role="status"
                className="flex min-h-56 flex-col items-center justify-center gap-3 px-4 py-10"
            >
                <LoaderCircle
                    size={26}
                    className="animate-spin text-primary dark:text-violet-400"
                />

                <p className="text-xs text-slate-500 dark:text-slate-400">
                    Loading notifications...
                </p>
            </div>
        );
    }

    // Initial retrieval error
    if (error) {
        return (
            <div className="flex min-h-56 flex-col items-center justify-center px-4 py-8 text-center">

                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300">
                    <CircleAlert size={23} />
                </div>

                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Unable to load notifications
                </h3>

                <p
                    role="alert"
                    className="mt-2 max-w-sm text-xs leading-relaxed text-slate-500 dark:text-slate-400"
                >
                    {error}
                </p>

                {onRetry && (
                    <button
                        type="button"
                        onClick={onRetry}
                        disabled={refreshing}
                        className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {refreshing && (
                            <LoaderCircle
                                size={14}
                                className="animate-spin"
                            />
                        )}

                        {refreshing
                            ? "Retrying..."
                            : "Try again"}
                    </button>
                )}

            </div>
        );
    }

    return (
        <div
            aria-busy={refreshing}
            className="min-w-0 space-y-4"
        >
            {/* Refresh warning */}
            {refreshError && (
                <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-700 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300"
                >
                    <CircleAlert
                        size={16}
                        className="mt-0.5 shrink-0"
                    />

                    <div className="min-w-0">
                        <p className="font-semibold">
                            Unable to refresh notifications
                        </p>

                        <p className="mt-1 wrap-break-word">
                            {refreshError}
                            {" "}
                            Showing previously loaded data.
                        </p>
                    </div>
                </div>
            )}

            {/* Empty state */}
            {notifications.length === 0 ? (
                <NotificationEmptyState
                    title={
                        filter === NOTIFICATION_FILTERS.UNREAD
                            ? "No unread notifications"
                            : "No notifications yet"
                    }
                    description={
                        filter === NOTIFICATION_FILTERS.UNREAD
                            ? "You're all caught up with your latest updates."
                            : "New notifications will appear here when there is activity on your support tickets."
                    }
                />
            ) : (
                groups.map((group) => (
                    <section
                        key={group.label}
                        className="min-w-0 space-y-1.5"
                    >
                        {/* Date group heading */}
                        <div className="flex items-center gap-2.5 px-1 py-2">

                            <CalendarDays
                                size={13}
                                className="shrink-0 text-slate-400 dark:text-slate-500"
                            />

                            <h3 className="shrink-0 text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                {group.label}
                            </h3>

                            <div className="h-px flex-1 bg-slate-200/70 dark:bg-white/10" />

                        </div>

                        {/* Group notifications */}
                        <div className="min-w-0 space-y-1.5">

                            {group.notifications.map(
                                (notification, index) => (
                                    <NotificationItem
                                        key={
                                            notification._id ||
                                            notification.id ||
                                            `${group.label}-${index}`
                                        }
                                        notification={notification}
                                    />
                                )
                            )}

                        </div>

                    </section>
                ))
            )}
        </div>
    );
};

export default NotificationList;
