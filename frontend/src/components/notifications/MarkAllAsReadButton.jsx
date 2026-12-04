
import {
    CheckCheck,
    LoaderCircle,
} from "lucide-react";

import toast from "react-hot-toast";

import useNotifications from "../../hooks/useNotifications.js";

const MarkAllAsReadButton = ({
    compact = false,
}) => {
    const {
        unreadCount,
        loading,
        refreshing,
        activeAction,
        isMutating,
        markAllNotificationsAsRead,
    } = useNotifications();

    const isMarkingAll =
        activeAction?.type === "readAll";

    const disabled =
        loading ||
        refreshing ||
        isMutating ||
        unreadCount === 0;

    // Mark all account notifications as read
    const handleMarkAllAsRead = async () => {
        if (disabled) return;

        const success =
            await markAllNotificationsAsRead();

        if (success) {
            toast.success(
                "All notifications marked as read."
            );
        } else {
            toast.error(
                "Unable to mark all notifications as read."
            );
        }
    };

    return (
        <button
            type="button"
            onClick={handleMarkAllAsRead}
            disabled={disabled}
            aria-busy={isMarkingAll}
            title="Mark all notifications as read"
            className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-40 ${
                compact
                    ? "px-2.5 py-2 text-[11px] text-primary hover:bg-violet-50 dark:text-violet-300 dark:hover:bg-violet-500/10"
                    : "border border-violet-200 bg-violet-50 px-4 py-2.5 text-xs text-primary hover:bg-violet-100 dark:border-violet-500/20 dark:bg-violet-500/10 dark:text-violet-300 dark:hover:bg-violet-500/20"
            }`}
        >
            {isMarkingAll ? (
                <LoaderCircle
                    size={16}
                    className="animate-spin"
                    aria-hidden="true"
                />
            ) : (
                <CheckCheck
                    size={16}
                    strokeWidth={1.8}
                    aria-hidden="true"
                />
            )}

            {isMarkingAll
                ? "Marking all as read..."
                : "Mark all as read"}
        </button>
    );
};

export default MarkAllAsReadButton;
