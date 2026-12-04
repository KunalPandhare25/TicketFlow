
import useNotifications from "../../hooks/useNotifications.js";

import {
    formatUnreadCount,
} from "../../utils/notificationUtils.js";

const NotificationNavBadge = ({
    active = false,
    compact = false,
}) => {
    const {
        unreadCount,
    } = useNotifications();

    const badgeCount =
        formatUnreadCount(unreadCount);

    if (!badgeCount) {
        return null;
    }

    return (
        <span
            aria-label={`${unreadCount} unread notifications`}
            title={`${unreadCount} unread notifications`}
            className={`inline-flex shrink-0 items-center justify-center rounded-full font-bold leading-none ${
                compact
                    ? "h-4 min-w-4 px-1 text-[9px]"
                    : "h-5 min-w-5 px-1.5 text-[10px]"
            } ${
                active && !compact
                    ? "bg-white/20 text-white"
                    : "bg-rose-500 text-white"
            }`}
        >
            {badgeCount}
        </span>
    );
};

export default NotificationNavBadge;
