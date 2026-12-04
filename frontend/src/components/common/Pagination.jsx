
import {
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    ChevronDown,
} from "lucide-react";

import {
    PAGE_SIZE_OPTIONS,
} from "../../config/ticketConfig.js";

// Generate visible page numbers
const getVisiblePages = (currentPage, totalPages) => {
    if (totalPages <= 5) {
        return Array.from(
            { length: totalPages },
            (_, index) => index + 1
        );
    }

    if (currentPage <= 3) {
        return [
            1,
            2,
            3,
            4,
            "end-ellipsis",
            totalPages,
        ];
    }

    if (currentPage >= totalPages - 2) {
        return [
            1,
            "start-ellipsis",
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

const Pagination = ({
    pagination,
    onPageChange,
    onPageSizeChange,
    disabled = false,
}) => {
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

    const buttonStyle =
        "inline-flex h-9 min-w-9 items-center justify-center rounded-lg border border-slate-200 bg-white px-2 text-sm font-medium text-slate-600 transition-colors hover:border-violet-300 hover:bg-violet-50 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:bg-[#211932] dark:text-slate-300 dark:hover:bg-white/10";

    return (
        <div className="space-y-4 border-t border-slate-100 px-5 py-4 dark:border-white/10 sm:px-6">
            {/* Results information */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <p
                    aria-live="polite"
                    className="text-xs text-slate-500 dark:text-slate-400"
                >
                    Showing{" "}
                    <span className="font-semibold text-slate-800 dark:text-white">
                        {startItem}–{endItem}
                    </span>
                    {" "}of{" "}
                    <span className="font-semibold text-slate-800 dark:text-white">
                        {totalItems}
                    </span>
                    {" "}tickets
                </p>

                {/* Page size selector */}
                <div className="flex items-center gap-2">
                    <label
                        htmlFor="ticket-page-size"
                        className="text-xs text-slate-500 dark:text-slate-400"
                    >
                        Rows per page
                    </label>

                    <div className="relative">
                        <select
                            id="ticket-page-size"
                            value={pageSize}
                            disabled={disabled}
                            onChange={(event) =>
                                onPageSizeChange(
                                    Number(event.target.value)
                                )
                            }
                            className="h-9 cursor-pointer appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-8 text-xs font-medium text-slate-700 outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:bg-[#1b142b] dark:text-slate-200"
                        >
                            {PAGE_SIZE_OPTIONS.map((size) => (
                                <option
                                    key={size}
                                    value={size}
                                >
                                    {size}
                                </option>
                            ))}
                        </select>

                        <ChevronDown
                            size={14}
                            aria-hidden="true"
                            className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-slate-400"
                        />
                    </div>
                </div>
            </div>

            {/* Page navigation */}
            {totalItems > 0 && totalPages > 1 && (
                <nav
                    aria-label="Ticket pagination"
                    className="flex flex-wrap items-center justify-center gap-3 sm:justify-between"
                >
                    <p className="hidden text-xs text-slate-500 dark:text-slate-400 sm:block">
                        Page {currentPage} of {totalPages}
                    </p>

                    <div className="flex items-center justify-center gap-1.5">
                        {/* First page */}
                        <button
                            type="button"
                            title="First page"
                            aria-label="First page"
                            onClick={() => onPageChange(1)}
                            disabled={
                                disabled || !hasPreviousPage
                            }
                            className={`${buttonStyle} hidden lg:inline-flex`}
                        >
                            <ChevronsLeft size={16} />
                        </button>

                        {/* Previous page */}
                        <button
                            type="button"
                            title="Previous page"
                            aria-label="Previous page"
                            onClick={() =>
                                onPageChange(currentPage - 1)
                            }
                            disabled={
                                disabled || !hasPreviousPage
                            }
                            className={buttonStyle}
                        >
                            <ChevronLeft size={17} />
                        </button>

                        {/* Desktop page numbers */}
                        <div className="hidden items-center gap-1.5 sm:flex">
                            {visiblePages.map((item) => {
                                if (typeof item === "string") {
                                    return (
                                        <span
                                            key={item}
                                            aria-hidden="true"
                                            className="px-1 text-sm text-slate-400"
                                        >
                                            ...
                                        </span>
                                    );
                                }

                                const isActive =
                                    item === currentPage;

                                return (
                                    <button
                                        key={item}
                                        type="button"
                                        aria-label={`Page ${item}`}
                                        aria-current={
                                            isActive
                                                ? "page"
                                                : undefined
                                        }
                                        onClick={() =>
                                            onPageChange(item)
                                        }
                                        disabled={disabled}
                                        className={
                                            isActive
                                                ? "inline-flex h-9 min-w-9 items-center justify-center rounded-lg border border-primary bg-primary px-2 text-sm font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-40"
                                                : buttonStyle
                                        }
                                    >
                                        {item}
                                    </button>
                                );
                            })}
                        </div>

                        {/* Mobile page indicator */}
                        <span className="px-3 text-xs font-medium text-slate-600 dark:text-slate-300 sm:hidden">
                            {currentPage} / {totalPages}
                        </span>

                        {/* Next page */}
                        <button
                            type="button"
                            title="Next page"
                            aria-label="Next page"
                            onClick={() =>
                                onPageChange(currentPage + 1)
                            }
                            disabled={
                                disabled || !hasNextPage
                            }
                            className={buttonStyle}
                        >
                            <ChevronRight size={17} />
                        </button>

                        {/* Last page */}
                        <button
                            type="button"
                            title="Last page"
                            aria-label="Last page"
                            onClick={() =>
                                onPageChange(totalPages)
                            }
                            disabled={
                                disabled || !hasNextPage
                            }
                            className={`${buttonStyle} hidden lg:inline-flex`}
                        >
                            <ChevronsRight size={16} />
                        </button>
                    </div>
                </nav>
            )}
        </div>
    );
};

export default Pagination;
