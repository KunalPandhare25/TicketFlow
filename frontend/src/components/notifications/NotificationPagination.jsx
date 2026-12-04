
import {
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
} from "lucide-react";

import {
    NOTIFICATION_PAGE_SIZE_OPTIONS,
} from "../../config/notificationConfig.js";

// Generate visible pagination numbers
const getVisiblePages = (
    currentPage,
    totalPages
) => {
    if (totalPages <= 7) {
        return Array.from(
            { length: totalPages },
            (_, index) => index + 1
        );
    }

    if (currentPage <= 4) {
        return [
            1, 2, 3, 4, 5,
            "end-ellipsis",
            totalPages,
        ];
    }

    if (currentPage >= totalPages - 3) {
        return [
            1,
            "start-ellipsis",
            totalPages - 4,
            totalPages - 3,
            totalPages - 2,
            totalPages - 1,
            totalPages,
        ];
    }

    return [
        1,
        "start-ellipsis",
        currentPage - 1,
        currentPage,
        currentPage + 1,
        "end-ellipsis",
        totalPages,
    ];
};

const navigationButtonClass =
    "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:border-violet-200 hover:bg-violet-50 hover:text-primary focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:text-slate-300 dark:hover:bg-violet-500/10 dark:hover:text-violet-300";

const NotificationPagination = ({
    pagination,
    onPageChange,
    onPageSizeChange,
    disabled = false,
}) => {
    if (!pagination) return null;

    const {
        currentPage,
        totalPages,
        totalItems,
        pageSize,
        startItem,
        endItem,
        hasPreviousPage,
        hasNextPage,
    } = pagination;

    const visiblePages = getVisiblePages(
        currentPage,
        totalPages
    );

    return (
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 px-5 py-4 sm:px-6 dark:border-white/10">

            {/* Record information */}
            <div className="space-y-2">

                <p
                    aria-live="polite"
                    className="text-xs font-medium text-slate-600 dark:text-slate-300"
                >
                    {totalItems > 0
                        ? `Showing ${startItem}–${endItem} of ${totalItems} notifications`
                        : "No notifications to display"}
                </p>

                {/* Page size selector */}
                <label className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">

                    Notifications per page

                    <select
                        value={pageSize}
                        disabled={disabled}
                        onChange={(event) =>
                            onPageSizeChange(
                                Number(event.target.value)
                            )
                        }
                        className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-600 outline-none focus:border-primary disabled:opacity-50 dark:border-white/10 dark:bg-[#211932] dark:text-slate-300"
                    >
                        {NOTIFICATION_PAGE_SIZE_OPTIONS.map(
                            (size) => (
                                <option
                                    key={size}
                                    value={size}
                                >
                                    {size}
                                </option>
                            )
                        )}
                    </select>

                </label>

            </div>

            {/* Pagination navigation */}
            <nav
                aria-label="Notification pagination"
                className="flex flex-wrap items-center gap-1.5"
            >

                {/* First page */}
                <button
                    type="button"
                    aria-label="First page"
                    title="First page"
                    disabled={
                        disabled || !hasPreviousPage
                    }
                    onClick={() => onPageChange(1)}
                    className={`${navigationButtonClass} hidden sm:flex`}
                >
                    <ChevronsLeft size={17} />
                </button>

                {/* Previous page */}
                <button
                    type="button"
                    aria-label="Previous page"
                    title="Previous page"
                    disabled={
                        disabled || !hasPreviousPage
                    }
                    onClick={() =>
                        onPageChange(currentPage - 1)
                    }
                    className={navigationButtonClass}
                >
                    <ChevronLeft size={18} />
                </button>

                {/* Desktop page numbers */}
                <div className="hidden items-center gap-1.5 sm:flex">

                    {visiblePages.map((page) => {
                        if (typeof page !== "number") {
                            return (
                                <span
                                    key={page}
                                    className="px-1 text-xs text-slate-400"
                                    aria-hidden="true"
                                >
                                    ...
                                </span>
                            );
                        }

                        const isActive =
                            page === currentPage;

                        return (
                            <button
                                key={page}
                                type="button"
                                aria-label={`Page ${page}`}
                                aria-current={
                                    isActive
                                        ? "page"
                                        : undefined
                                }
                                disabled={
                                    disabled || isActive
                                }
                                onClick={() =>
                                    onPageChange(page)
                                }
                                className={`flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-primary ${
                                    isActive
                                        ? "bg-primary text-white shadow-sm"
                                        : "border border-slate-200 text-slate-600 hover:border-violet-200 hover:bg-violet-50 hover:text-primary disabled:opacity-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-violet-500/10 dark:hover:text-violet-300"
                                }`}
                            >
                                {page}
                            </button>
                        );
                    })}

                </div>

                {/* Mobile page indicator */}
                <span className="rounded-lg bg-violet-50 px-3 py-2 text-xs font-semibold text-primary sm:hidden dark:bg-violet-500/10 dark:text-violet-300">
                    {currentPage}
                    {" / "}
                    {totalPages}
                </span>

                {/* Next page */}
                <button
                    type="button"
                    aria-label="Next page"
                    title="Next page"
                    disabled={
                        disabled || !hasNextPage
                    }
                    onClick={() =>
                        onPageChange(currentPage + 1)
                    }
                    className={navigationButtonClass}
                >
                    <ChevronRight size={18} />
                </button>

                {/* Last page */}
                <button
                    type="button"
                    aria-label="Last page"
                    title="Last page"
                    disabled={
                        disabled || !hasNextPage
                    }
                    onClick={() =>
                        onPageChange(totalPages)
                    }
                    className={`${navigationButtonClass} hidden sm:flex`}
                >
                    <ChevronsRight size={17} />
                </button>

            </nav>

        </div>
    );
};

export default NotificationPagination;
