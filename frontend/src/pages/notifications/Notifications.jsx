
import {
    Bell,
    RefreshCw,
    CircleAlert,
    Radio,
} from "lucide-react";

import useNotifications from "../../hooks/useNotifications.js";
import useNotificationList from "../../hooks/useNotificationList.js";

import NotificationStats from "../../components/notifications/NotificationStats.jsx";
import NotificationFilters from "../../components/notifications/NotificationFilters.jsx";
import NotificationList from "../../components/notifications/NotificationList.jsx";
import MarkAllAsReadButton from "../../components/notifications/MarkAllAsReadButton.jsx";
import NotificationPagination from "../../components/notifications/NotificationPagination.jsx";

import {
    formatNotificationDateTime,
} from "../../utils/notificationUtils.js";

const Notifications = () => {
    const {
        totalNotifications,
        unreadCount,
        loading: summaryLoading,
        refreshing: summaryRefreshing,
        error: summaryError,
        refreshError: summaryRefreshError,
        actionError,
        isMutating,
        refreshNotifications,
    } = useNotifications();

    const {
        notifications,
        pagination,
        filter,
        loading,
        refreshing,
        error,
        refreshError,
        lastUpdated,
        changeFilter,
        changePage,
        changePageSize,
        refreshList,
    } = useNotificationList();

    const busy =
        loading ||
        refreshing ||
        summaryLoading ||
        summaryRefreshing;

    const statisticsError =
        summaryError || summaryRefreshError;

    const isSynchronizing =
        refreshing || summaryRefreshing;

    const hasSyncError = Boolean(
        error ||
        refreshError ||
        summaryError ||
        summaryRefreshError
    );

    const syncLabel = isMutating
        ? "Updating notifications"
        : busy
            ? "Synchronizing..."
            : hasSyncError
                ? "Synchronization unavailable"
                : "Auto-sync enabled";

    // Refresh notification information
    const handleRefresh = async () => {
        await Promise.allSettled([
            refreshNotifications(),
            refreshList(),
        ]);
    };

    return (
        <div className="@container mx-auto min-w-0 max-w-[1600px] space-y-4 pb-4">

            {/* Page introduction */}
            <section className="relative isolate overflow-hidden rounded-2xl border border-violet-100 bg-linear-to-r from-violet-50 to-white p-4 sm:p-5 dark:border-violet-500/15 dark:from-[#25183e] dark:to-[#211932]">

                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-12 -top-16 -z-10 h-44 w-44 rounded-full bg-violet-400/10 blur-2xl"
                />

                <div className="flex flex-wrap items-center justify-between gap-4">

                    <div className="flex min-w-0 items-center gap-3">

                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-[#8b5cf6] to-[#6d28d9] text-white shadow-md shadow-violet-500/20">

                            <Bell
                                size={22}
                                strokeWidth={1.8}
                                aria-hidden="true"
                            />

                        </div>

                        <div className="min-w-0">

                            <h2 className="font-display text-lg font-bold tracking-tight text-slate-900 sm:text-xl dark:text-white">
                                Stay connected
                            </h2>

                            <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                                Your ticket updates and support
                                activities in one place.
                            </p>

                        </div>

                    </div>

                    {/* Page actions */}
                    <div className="flex flex-wrap items-center gap-2">

                        <MarkAllAsReadButton />

                        <button
                            type="button"
                            onClick={handleRefresh}
                            disabled={busy || isMutating}
                            aria-label="Refresh notifications"
                            aria-busy={isSynchronizing}
                            className="inline-flex min-h-9 items-center justify-center gap-2 rounded-lg border border-violet-200 bg-white px-3 py-2 text-xs font-semibold text-primary transition-colors hover:bg-violet-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50 dark:border-violet-500/20 dark:bg-violet-500/10 dark:text-violet-300 dark:hover:bg-violet-500/20"
                        >

                            <RefreshCw
                                size={15}
                                className={
                                    isSynchronizing
                                        ? "animate-spin"
                                        : ""
                                }
                            />

                            Refresh

                        </button>

                    </div>

                </div>

            </section>

            {/* Notification statistics */}
            <NotificationStats
                totalNotifications={totalNotifications}
                unreadCount={unreadCount}
                loading={summaryLoading}
            />

            {/* Statistics error */}
            {statisticsError && (
                <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-700 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300"
                >

                    <CircleAlert
                        size={17}
                        className="mt-0.5 shrink-0"
                    />

                    <p>
                        Notification statistics could not
                        be refreshed. {statisticsError}
                    </p>

                </div>
            )}

            {/* Notification action error */}
            {actionError && (
                <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300"
                >

                    <CircleAlert
                        size={17}
                        className="mt-0.5 shrink-0"
                    />

                    <p>{actionError}</p>

                </div>
            )}

            {/* Notification centre */}
            <section
                aria-labelledby="notification-centre-heading"
                className="min-w-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-white/10 dark:bg-[#211932]"
            >

                {/* Section heading */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-4 sm:px-5 dark:border-white/10">

                    <div className="min-w-0">

                        <h2
                            id="notification-centre-heading"
                            className="font-display text-base font-semibold tracking-tight text-slate-900 dark:text-white"
                        >
                            Notification centre
                        </h2>

                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            Your latest updates and support activities
                        </p>

                    </div>

                    {/* Synchronization status */}
                    <div className="flex flex-wrap items-center gap-2">

                        <span
                            title="Notifications refresh automatically while the browser tab is active."
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                                hasSyncError
                                    ? "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300"
                                    : "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300"
                            }`}
                        >

                            <Radio
                                size={12}
                                className={
                                    isSynchronizing
                                        ? "animate-pulse"
                                        : ""
                                }
                                aria-hidden="true"
                            />

                            {syncLabel}

                        </span>

                    </div>

                </div>

                {/* Notification filters */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/50 px-4 py-3 sm:px-5 dark:border-white/10 dark:bg-white/2">

                    <NotificationFilters
                        filter={filter}
                        unreadCount={unreadCount}
                        onFilterChange={changeFilter}
                    />

                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">

                        {loading || error
                            ? "—"
                            : pagination.totalItems}

                        {" "}notifications

                    </span>

                </div>

                {/* Scrollable notification list */}
                <div
                    key={`${filter}:${pagination.currentPage}:${pagination.pageSize}`}
                    role="region"
                    aria-label="Notification inbox"
                    tabIndex={0}
                    className="min-h-[240px] max-h-[clamp(320px,52dvh,620px)] min-w-0 overflow-y-auto overscroll-contain p-3 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary sm:p-4"
                >

                    <NotificationList
                        notifications={notifications}
                        filter={filter}
                        loading={loading}
                        refreshing={refreshing}
                        error={error}
                        refreshError={refreshError}
                        onRetry={refreshList}
                    />

                </div>

                {/* Notification pagination */}
                {!loading && !error && (
                    <NotificationPagination
                        pagination={pagination}
                        onPageChange={changePage}
                        onPageSizeChange={changePageSize}
                        disabled={refreshing || isMutating}
                    />
                )}

            </section>

            {/* Synchronization information */}
            <footer className="flex flex-wrap items-center justify-between gap-2 px-1 py-1">

                <div className="flex items-center gap-2 text-[11px] font-medium">

                    <span
                        className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                            hasSyncError
                                ? "bg-amber-500"
                                : "bg-emerald-500"
                        }`}
                    />

                    <span
                        className={
                            hasSyncError
                                ? "text-amber-600 dark:text-amber-300"
                                : "text-emerald-600 dark:text-emerald-400"
                        }
                    >

                        {syncLabel}

                    </span>

                </div>

                {lastUpdated && (
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">

                        Last synced:{" "}
                        {formatNotificationDateTime(lastUpdated)}

                    </span>
                )}

            </footer>

        </div>
    );
};

export default Notifications;
