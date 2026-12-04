
import {
    Bell,
    LoaderCircle,
    CircleAlert,
} from "lucide-react";

import useNotifications from "../../hooks/useNotifications.js";

import {
    formatUnreadCount,
} from "../../utils/notificationUtils.js";

const NotificationBell = ({
    onClick,
    isOpen = false,
    dropdownId,
}) => {
    const {
        unreadCount,
        loading,
        refreshing,
        error,
        refreshError,
        refreshNotifications,
    } = useNotifications();

    const badgeCount =
        formatUnreadCount(unreadCount);

    const hasError =
        Boolean(error || refreshError);

    const busy = loading || refreshing;

    const hasDropdown =
        typeof onClick === "function";

    // Handle notification bell interaction
    const handleClick = () => {
        if (hasDropdown) {
            onClick();
            return;
        }

        void refreshNotifications();
    };

    const notificationLabel = unreadCount === 1
        ? "1 unread notification"
        : `${unreadCount} unread notifications`;

    const buttonLabel = hasError
        ? "Notification retrieval failed"
        : notificationLabel;

    return (
        <button
            type="button"
            onClick={handleClick}
            disabled={busy && !hasDropdown}
            aria-label={`${
                hasDropdown
                    ? isOpen
                        ? "Close notifications"
                        : "Open notifications"
                    : "Refresh notifications"
            }. ${buttonLabel}`}
            aria-expanded={
                hasDropdown ? isOpen : undefined
            }
            aria-controls={
                hasDropdown && isOpen
                    ? dropdownId
                    : undefined
            }
            aria-busy={busy}
            title={buttonLabel}
            className={`relative inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-wait ${
                isOpen
                    ? "border-violet-200 bg-violet-50 text-primary dark:border-violet-500/30 dark:bg-violet-500/15 dark:text-violet-300"
                    : "border-slate-200 bg-white text-slate-600 hover:border-violet-200 hover:bg-violet-50 hover:text-primary dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:border-violet-500/30 dark:hover:bg-violet-500/10 dark:hover:text-violet-300"
            }`}
        >
            {busy && !hasDropdown ? (
                <LoaderCircle
                    size={21}
                    strokeWidth={1.8}
                    className="animate-spin"
                    aria-hidden="true"
                />
            ) : (
                <Bell
                    size={21}
                    strokeWidth={1.8}
                    aria-hidden="true"
                />
            )}

            {/* Unread badge */}
            {badgeCount && (
                <span
                    aria-hidden="true"
                    className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white dark:ring-[#211932]"
                >
                    {badgeCount}
                </span>
            )}

            {/* Error indicator */}
            {hasError && (
                <span className="absolute -bottom-1 -left-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-100 text-amber-600 ring-2 ring-white dark:bg-amber-500/20 dark:text-amber-300 dark:ring-[#211932]">
                    <CircleAlert
                        size={12}
                        aria-hidden="true"
                    />
                </span>
            )}
        </button>
    );
};

export default NotificationBell;
