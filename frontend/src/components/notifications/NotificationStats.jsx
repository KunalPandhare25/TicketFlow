
import {
    Bell,
    Mail,
    CheckCheck,
} from "lucide-react";

const NotificationStats = ({
    totalNotifications,
    unreadCount = 0,
    loading = false,
}) => {
    const hasStatistics =
        Number.isSafeInteger(totalNotifications) &&
        Number.isSafeInteger(unreadCount) &&
        unreadCount >= 0 &&
        totalNotifications >= unreadCount;

    const readCount = hasStatistics
        ? totalNotifications - unreadCount
        : null;

    const stats = [
        {
            label: "Total notifications",
            value: totalNotifications,
            icon: Bell,
            color: "text-primary dark:text-violet-300",
            background:
                "bg-violet-100 dark:bg-violet-500/15",
        },
        {
            label: "Unread notifications",
            value: unreadCount,
            icon: Mail,
            color: "text-blue-600 dark:text-blue-300",
            background:
                "bg-blue-100 dark:bg-blue-500/15",
        },
        {
            label: "Read notifications",
            value: readCount,
            icon: CheckCheck,
            color: "text-emerald-600 dark:text-emerald-300",
            background:
                "bg-emerald-100 dark:bg-emerald-500/15",
        },
    ];

    return (
        <div
            aria-busy={loading}
            aria-label="Notification statistics"
            className="@container min-w-0"
        >
            <div className="grid min-w-0 grid-cols-1 gap-3 @min-[620px]:grid-cols-3">

                {stats.map((stat) => {
                    const Icon = stat.icon;

                    return (
                        <article
                            key={stat.label}
                            className="flex min-w-0 items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition-colors hover:border-violet-200 dark:border-white/10 dark:bg-[#211932] dark:hover:border-violet-500/20"
                        >
                            {/* Statistic icon */}
                            <div
                                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${stat.background}`}
                            >
                                <Icon
                                    size={21}
                                    strokeWidth={1.8}
                                    className={stat.color}
                                    aria-hidden="true"
                                />
                            </div>

                            {/* Statistic information */}
                            <div className="min-w-0 flex-1">

                                <p className="text-xs font-medium leading-relaxed text-slate-500 dark:text-slate-400">
                                    {stat.label}
                                </p>

                                {loading ? (
                                    <div className="mt-2 h-7 w-14 animate-pulse rounded-md bg-slate-100 motion-reduce:animate-none dark:bg-white/10" />
                                ) : (
                                    <p className="mt-1 font-display text-2xl font-bold tracking-tight tabular-nums text-slate-900 dark:text-white">
                                        {hasStatistics
                                            ? stat.value.toLocaleString("en-IN")
                                            : "—"}
                                    </p>
                                )}

                            </div>

                        </article>
                    );
                })}

            </div>
        </div>
    );
};

export default NotificationStats;
