
import useNotifications from "../../hooks/useNotifications.js";
import useNotificationList from "../../hooks/useNotificationList.js";

const NotificationTest = () => {
    const {
        recentNotifications,
        unreadCount,
        loading,
        refreshing,
        error,
        refreshError,
        revision,
        refreshNotifications,
    } = useNotifications();

    const notificationList =
        useNotificationList();

    return (
        <div className="space-y-4 rounded-xl border border-violet-200 bg-violet-50 p-5 text-sm text-slate-800 dark:border-violet-500/20 dark:bg-[#211932] dark:text-white">
            <h2 className="text-lg font-semibold">
                Notification Context Test
            </h2>

            <div className="space-y-1">
                <p>
                    Unread count: {unreadCount}
                </p>

                <p>
                    Recent notifications:{" "}
                    {recentNotifications.length}
                </p>

                <p>
                    Loading: {String(loading)}
                </p>

                <p>
                    Refreshing: {String(refreshing)}
                </p>

                <p>
                    Revision: {revision}
                </p>

                <p>
                    Error:{" "}
                    {error || refreshError || "None"}
                </p>
            </div>

            <button
                type="button"
                onClick={refreshNotifications}
                disabled={loading || refreshing}
                className="rounded-lg bg-primary px-4 py-2 font-medium text-white disabled:opacity-50"
            >
                Refresh context
            </button>

            <div className="space-y-2 border-t border-violet-200 pt-4 dark:border-white/10">
                <h3 className="font-semibold">
                    Notification List Test
                </h3>

                <p>
                    Filter: {notificationList.filter}
                </p>

                <p>
                    Returned records:{" "}
                    {notificationList.notifications.length}
                </p>

                <p>
                    Page: {notificationList.pagination.currentPage}
                    {" / "}
                    {notificationList.pagination.totalPages}
                </p>

                <p>
                    Total matching records:{" "}
                    {notificationList.pagination.totalItems}
                </p>

                <p>
                    Error:{" "}
                    {notificationList.error ||
                        notificationList.refreshError ||
                        "None"}
                </p>

                <div className="flex flex-wrap gap-2">
                    <button
                        type="button"
                        onClick={() =>
                            notificationList.changeFilter("all")
                        }
                        className="rounded-lg border px-3 py-2"
                    >
                        All
                    </button>

                    <button
                        type="button"
                        onClick={() =>
                            notificationList.changeFilter("unread")
                        }
                        className="rounded-lg border px-3 py-2"
                    >
                        Unread
                    </button>

                    <button
                        type="button"
                        onClick={() =>
                            notificationList.changePage(
                                notificationList.page + 1
                            )
                        }
                        disabled={
                            !notificationList.pagination.hasNextPage
                        }
                        className="rounded-lg border px-3 py-2 disabled:opacity-40"
                    >
                        Next page
                    </button>
                </div>
            </div>
        </div>
    );
};

export default NotificationTest;
