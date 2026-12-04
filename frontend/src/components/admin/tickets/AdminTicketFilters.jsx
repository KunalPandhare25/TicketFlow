
import {
    Search,
    SlidersHorizontal,
    RotateCcw,
    X,
    LoaderCircle,
} from "lucide-react";

import {
    ADMIN_STATUS_OPTIONS,
    ADMIN_PRIORITY_OPTIONS,
    ADMIN_CATEGORY_OPTIONS,
} from "../../../config/adminConfig.js";

const FilterSelect = ({
    label,
    value,
    options,
    allLabel,
    onChange,
}) => (
    <label className="block min-w-0">
        <span className="mb-2 block text-xs font-semibold text-slate-600 dark:text-slate-300">
            {label}
        </span>

        <select
            value={value}
            onChange={(event) =>
                onChange(event.target.value)
            }
            className="min-h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-violet-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:focus:ring-violet-500/15"
        >
            {options.map((option) => (
                <option
                    key={option}
                    value={option}
                >
                    {option === "All"
                        ? allLabel
                        : option}
                </option>
            ))}
        </select>
    </label>
);

const AdminTicketFilters = ({
    filters,
    search,
    onSearchChange,
    onSearchSubmit,
    onClearSearch,
    onFilterChange,
    onReset,
    hasActiveFilters = false,
    totalItems = 0,
    loading = false,
    error = "",
    isSearchPending = false,
}) => {
    // Prepare active filter indicators
    const activeFilters = [
        {
            key: "search",
            label: "Search",
            value: filters.search,
        },
        {
            key: "status",
            label: "Status",
            value: filters.status,
        },
        {
            key: "priority",
            label: "Priority",
            value: filters.priority,
        },
        {
            key: "category",
            label: "Category",
            value: filters.category,
        },
    ].filter(
        (filter) =>
            filter.value &&
            (
                filter.key === "search" ||
                filter.value !== "All"
            )
    );
    return (
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#211932] sm:p-6">

            {/* Filter heading */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-primary dark:bg-violet-500/15 dark:text-violet-300">
                        <SlidersHorizontal size={20} />
                    </div>

                    <div>
                        <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                            Search and filters
                        </h3>

                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            Find specific support requests.
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={onReset}
                    disabled={
                        !hasActiveFilters && !search
                    }
                    className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-primary transition-colors hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-40 dark:text-violet-300 dark:hover:bg-white/5"
                >
                    <RotateCcw size={15} />
                    Reset filters
                </button>
            </div>


            {/* Search input */}
            <form
                onSubmit={(event) => {
                    event.preventDefault();
                    onSearchSubmit();
                }}
                className="mt-6 flex flex-col gap-3 sm:flex-row"
            >
                <div className="relative min-w-0 flex-1">
                    {isSearchPending ? (
                        <LoaderCircle
                            size={19}
                            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 animate-spin text-primary"
                        />
                    ) : (
                        <Search
                            size={19}
                            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                        />
                    )}

                    <input
                        type="text"
                        value={search}
                        onChange={(event) =>
                            onSearchChange(event.target.value)
                        }
                        placeholder="Search ticket title or reference..."
                        aria-label="Search support tickets"
                        autoComplete="off"
                        className="min-h-12 w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-12 pr-12 text-sm text-slate-800 outline-none transition-colors placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-violet-100 dark:border-white/10 dark:bg-white/5 dark:text-white dark:focus:ring-violet-500/15"
                    />

                    {search && (
                        <button
                            type="button"
                            onClick={onClearSearch}
                            aria-label="Clear search"
                            className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
                        >
                            <X size={17} />
                        </button>
                    )}
                </div>

                <button
                    type="submit"
                    disabled={!isSearchPending}
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <Search size={17} />
                    Search
                </button>
            </form>


            {/* Ticket filters */}
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <FilterSelect
                    label="Status"
                    value={filters.status}
                    options={ADMIN_STATUS_OPTIONS}
                    allLabel="All statuses"
                    onChange={(value) =>
                        onFilterChange("status", value)
                    }
                />

                <FilterSelect
                    label="Priority"
                    value={filters.priority}
                    options={ADMIN_PRIORITY_OPTIONS}
                    allLabel="All priorities"
                    onChange={(value) =>
                        onFilterChange("priority", value)
                    }
                />

                <FilterSelect
                    label="Category"
                    value={filters.category}
                    options={ADMIN_CATEGORY_OPTIONS}
                    allLabel="All categories"
                    onChange={(value) =>
                        onFilterChange("category", value)
                    }
                />
            </div>


            {/* Active filter indicators */}
            {activeFilters.length > 0 && (
                <div className="mt-5 flex flex-wrap items-center gap-2">

                    <span className="mr-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                        Active filters:
                    </span>

                    {activeFilters.map((filter) => (
                        <span
                            key={filter.key}
                            className="inline-flex max-w-full items-center gap-2 rounded-lg border border-violet-100 bg-violet-50 px-3 py-1.5 text-xs font-medium text-primary dark:border-violet-500/15 dark:bg-violet-500/10 dark:text-violet-300"
                        >
                            <span className="wrap-break-word">
                                {filter.label}: {filter.value}
                            </span>

                            <button
                                type="button"
                                aria-label={`Remove ${filter.label} filter`}
                                onClick={() => {
                                    if (filter.key === "search") {
                                        onClearSearch();
                                    } else {
                                        onFilterChange(
                                            filter.key,
                                            "All"
                                        );
                                    }
                                }}
                                className="shrink-0 rounded p-0.5 transition-colors hover:bg-violet-200 dark:hover:bg-violet-500/20"
                            >
                                <X size={13} />
                            </button>
                        </span>
                    ))}

                </div>
            )}

            {/* Filter result summary */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-white/10">

                <p
                    aria-live="polite"
                    className="text-xs text-slate-500 dark:text-slate-400"
                >
                    {error
                        ? "Ticket results unavailable"
                        : isSearchPending
                            ? "Waiting to apply search..."
                            : loading
                                ? "Retrieving matching tickets..."
                                : `${totalItems} matching tickets`}
                </p>

                {hasActiveFilters && (
                    <span className="text-xs font-medium text-primary dark:text-violet-300">
                        Filters applied
                    </span>
                )}

            </div>


        </section>
    );
};

export default AdminTicketFilters;
