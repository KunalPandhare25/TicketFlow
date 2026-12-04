
import {
    Bell,
    Mail,
} from "lucide-react";

import {
    NOTIFICATION_FILTERS,
    NOTIFICATION_FILTER_OPTIONS,
} from "../../config/notificationConfig.js";

import {
    formatUnreadCount,
} from "../../utils/notificationUtils.js";

const NotificationFilters = ({
    filter,
    unreadCount = 0,
    onFilterChange,
    disabled = false,
}) => {
    const badgeCount =
        formatUnreadCount(unreadCount);

    return (
        <div
            role="group"
            aria-label="Filter notifications"
            className="flex flex-wrap items-center gap-2"
        >
            {NOTIFICATION_FILTER_OPTIONS.map((option) => {
                const isActive =
                    filter === option.value;

                const isUnreadFilter =
                    option.value ===
                    NOTIFICATION_FILTERS.UNREAD;

                const Icon = isUnreadFilter
                    ? Mail
                    : Bell;

                return (
                    <button
                        key={option.value}
                        type="button"
                        disabled={disabled}
                        aria-pressed={isActive}
                        onClick={() =>
                            onFilterChange(option.value)
                        }
                        className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-wait disabled:opacity-60 ${
                            isActive
                                ? "bg-primary text-white shadow-sm"
                                : "bg-slate-100 text-slate-600 hover:bg-violet-50 hover:text-primary dark:bg-white/5 dark:text-slate-400 dark:hover:bg-violet-500/10 dark:hover:text-violet-300"
                        }`}
                    >
                        <Icon
                            size={15}
                            strokeWidth={1.8}
                            aria-hidden="true"
                        />

                        {option.label}

                        {isUnreadFilter && badgeCount && (
                            <span
                                className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                                    isActive
                                        ? "bg-white/20 text-white"
                                        : "bg-violet-100 text-primary dark:bg-violet-500/15 dark:text-violet-300"
                                }`}
                            >
                                {badgeCount}
                            </span>
                        )}
                    </button>
                );
            })}
        </div>
    );
};

export default NotificationFilters;
