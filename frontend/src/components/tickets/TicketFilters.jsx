
import {
    Search,
    X,
    ChevronDown,
    SlidersHorizontal,
    RotateCcw,
    ArrowDownUp,
} from "lucide-react";

import {
    TICKET_STATUSES,
    TICKET_PRIORITIES,
    TICKET_CATEGORIES,
    TICKET_SORT_OPTIONS,
} from "../../config/ticketConfig.js";

// Reusable filter dropdown
const FilterSelect = ({
    id,
    label,
    value,
    options,
    onChange,
}) => {
    return (
        <div className="min-w-0">
            <label
                htmlFor={id}
                className="mb-2 block text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
                {label}
            </label>

            <div className="relative">
                <select
                    id={id}
                    value={value}
                    onChange={(event) =>
                        onChange(event.target.value)
                    }
                    className="min-h-11 w-full cursor-pointer appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-3 pr-9 text-sm text-slate-700 outline-none transition-colors hover:border-violet-300 focus:border-primary focus:ring-2 focus:ring-primary/10 dark:border-white/10 dark:bg-[#1b142b] dark:text-slate-200"
                >
                    {options.map((option) => (
                        <option
                            key={option.value}
                            value={option.value}
                        >
                            {option.label}
                        </option>
                    ))}
                </select>

                <ChevronDown
                    size={16}
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
            </div>
        </div>
    );
};

const TicketFilters = ({
    filters,
    onFilterChange,
    onResetFilters,
    hasActiveFilters = false,
    totalTickets = 0,
    filteredCount = 0,
}) => {
    // Filter options
    const statusOptions = [
        {
            label: "All statuses",
            value: "All",
        },
        ...TICKET_STATUSES.map((status) => ({
            label: status,
            value: status,
        })),
    ];

    const priorityOptions = [
        {
            label: "All priorities",
            value: "All",
        },
        ...TICKET_PRIORITIES.map((priority) => ({
            label: priority,
            value: priority,
        })),
    ];

    const categoryOptions = [
        {
            label: "All categories",
            value: "All",
        },
        ...TICKET_CATEGORIES.map((category) => ({
            label: category,
            value: category,
        })),
    ];

    return (
        <section
            aria-label="Ticket search and filters"
            className="border-t border-slate-100 px-5 py-5 dark:border-white/10 sm:px-6"
        >
            {/* Filter heading */}
            <div className="mb-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                    <SlidersHorizontal
                        size={17}
                        className="text-primary dark:text-violet-300"
                    />

                    <h3 className="text-sm font-semibold text-slate-800 dark:text-white">
                        Search and filters
                    </h3>
                </div>

                <button
                    type="button"
                    onClick={onResetFilters}
                    disabled={!hasActiveFilters}
                    className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-40 dark:text-violet-300 dark:hover:bg-white/5"
                >
                    <RotateCcw size={14} />
                    Reset filters
                </button>
            </div>

            {/* Search input */}
            <div className="relative">
                <Search
                    size={19}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                    type="text"
                    aria-label="Search tickets"
                    value={filters.search}
                    onChange={(event) =>
                        onFilterChange(
                            "search",
                            event.target.value
                        )
                    }
                    placeholder="Search by ticket ID, title or description..."
                    className="min-h-12 w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-11 text-sm text-slate-800 outline-none transition-colors placeholder:text-slate-400 focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/10 dark:border-white/10 dark:bg-[#1b142b] dark:text-white dark:focus:bg-[#1b142b]"
                />

                {filters.search && (
                    <button
                        type="button"
                        aria-label="Clear search"
                        onClick={() =>
                            onFilterChange("search", "")
                        }
                        className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-200 hover:text-slate-600 dark:hover:bg-white/10 dark:hover:text-white"
                    >
                        <X size={17} />
                    </button>
                )}
            </div>

            {/* Filter dropdowns */}
            <div className="mt-4 grid grid-cols-1 gap-3 min-[400px]:grid-cols-2 xl:grid-cols-4">
                <FilterSelect
                    id="ticket-status-filter"
                    label="Status"
                    value={filters.status}
                    options={statusOptions}
                    onChange={(value) =>
                        onFilterChange("status", value)
                    }
                />

                <FilterSelect
                    id="ticket-priority-filter"
                    label="Priority"
                    value={filters.priority}
                    options={priorityOptions}
                    onChange={(value) =>
                        onFilterChange("priority", value)
                    }
                />

                <FilterSelect
                    id="ticket-category-filter"
                    label="Category"
                    value={filters.category}
                    options={categoryOptions}
                    onChange={(value) =>
                        onFilterChange("category", value)
                    }
                />

                <FilterSelect
                    id="ticket-sort-filter"
                    label="Sort by"
                    value={filters.sort}
                    options={TICKET_SORT_OPTIONS}
                    onChange={(value) =>
                        onFilterChange("sort", value)
                    }
                />
            </div>

            {/* Active filter indicators */}
            {hasActiveFilters && (
                <div className="mt-4 flex flex-wrap items-center gap-2">
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                        Active filters:
                    </span>

                    {filters.search.trim() && (
                        <FilterChip
                            label={`Search: ${filters.search}`}
                            onRemove={() =>
                                onFilterChange("search", "")
                            }
                        />
                    )}

                    {filters.status !== "All" && (
                        <FilterChip
                            label={`Status: ${filters.status}`}
                            onRemove={() =>
                                onFilterChange("status", "All")
                            }
                        />
                    )}

                    {filters.priority !== "All" && (
                        <FilterChip
                            label={`Priority: ${filters.priority}`}
                            onRemove={() =>
                                onFilterChange("priority", "All")
                            }
                        />
                    )}

                    {filters.category !== "All" && (
                        <FilterChip
                            label={`Category: ${filters.category}`}
                            onRemove={() =>
                                onFilterChange("category", "All")
                            }
                        />
                    )}

                    {filters.sort !== "newest" && (
                        <FilterChip
                            label={
                                TICKET_SORT_OPTIONS.find(
                                    (option) =>
                                        option.value === filters.sort
                                )?.label || "Custom sorting"
                            }
                            onRemove={() =>
                                onFilterChange("sort", "newest")
                            }
                        />
                    )}
                </div>
            )}

            {/* Results information */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <p
                    aria-live="polite"
                    className="text-xs text-slate-500 dark:text-slate-400"
                >
                    <span className="font-semibold text-slate-800 dark:text-white">
                        {filteredCount}
                    </span>
                    {" "}of{" "}
                    {totalTickets} tickets found
                </p>

                <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <ArrowDownUp size={13} />

                    {
                        TICKET_SORT_OPTIONS.find(
                            (option) =>
                                option.value === filters.sort
                        )?.label || "Newest first"
                    }
                </div>
            </div>
        </section>
    );
};

// Removable filter chip
const FilterChip = ({ label, onRemove }) => {
    return (
        <div className="inline-flex max-w-full items-center gap-2 rounded-lg bg-violet-50 px-2.5 py-1.5 text-xs font-medium text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">
            <span
                title={label}
                className="max-w-48 truncate"
            >
                {label}
            </span>

            <button
                type="button"
                aria-label={`Remove ${label}`}
                onClick={onRemove}
                className="flex h-4 w-4 shrink-0 items-center justify-center rounded transition-colors hover:bg-violet-200 dark:hover:bg-violet-500/30"
            >
                <X size={12} />
            </button>
        </div>
    );
};

export default TicketFilters;
