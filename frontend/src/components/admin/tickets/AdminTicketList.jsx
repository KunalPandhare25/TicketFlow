
import {
    Ticket,
    SearchX,
    LoaderCircle,
    CircleAlert,
    RefreshCw,
} from "lucide-react";

import AdminTicketTable from "./AdminTicketTable.jsx";
import AdminTicketCard from "./AdminTicketCard.jsx";

const AdminTicketList = ({
    tickets = [],
    pagination,
    loading = false,
    refreshing = false,
    error = "",
    hasActiveFilters = false,
    onResetFilters,
    onRefresh,
    onView,
}) => {
    return (
        <section
            aria-busy={loading || refreshing}
            className="min-w-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-white/10 dark:bg-[#211932]"
        >

            {/* List heading */}
            <div className="flex flex-wrap items-start justify-between gap-3 p-5 sm:p-6">
                <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-primary dark:bg-violet-500/15 dark:text-violet-300">
                        <Ticket size={23} />
                    </div>

                    <div>
                        <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                            Support tickets
                        </h3>

                        <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                            Review support requests from all users.
                        </p>
                    </div>
                </div>

                {!loading && !error && (
                    <span className="rounded-full bg-violet-50 px-3 py-1.5 text-xs font-medium text-primary dark:bg-violet-500/10 dark:text-violet-300">
                        {pagination?.totalItems ?? 0} matching
                    </span>
                )}
            </div>

            {/* Loading state */}
            {loading ? (
                <div
                    role="status"
                    className="flex min-h-72 flex-col items-center justify-center gap-4 p-6"
                >
                    <LoaderCircle
                        size={34}
                        className="animate-spin text-primary"
                    />

                    <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                        Loading support tickets...
                    </p>

                    <p className="text-xs text-slate-400">
                        Retrieving records from the server.
                    </p>
                </div>
            ) : error ? (
                /* Error state */
                <div
                    role="alert"
                    className="flex min-h-72 flex-col items-center justify-center p-6 text-center"
                >
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-500 dark:bg-rose-500/10">
                        <CircleAlert size={28} />
                    </div>

                    <h4 className="mt-4 font-semibold text-slate-900 dark:text-white">
                        Unable to load tickets
                    </h4>

                    <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500 dark:text-slate-400">
                        {error}
                    </p>

                    <button
                        type="button"
                        onClick={onRefresh}
                        disabled={
                            refreshing || !onRefresh
                        }
                        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                    >
                        <RefreshCw
                            size={16}
                            className={
                                refreshing
                                    ? "animate-spin"
                                    : ""
                            }
                        />
                        Try again
                    </button>
                </div>
            ) : tickets.length === 0 ? (
                /* Empty state */
                <div className="flex min-h-72 flex-col items-center justify-center border-t border-slate-100 p-6 text-center dark:border-white/10">

                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-100 text-primary dark:bg-violet-500/15 dark:text-violet-300">
                        {hasActiveFilters ? (
                            <SearchX size={30} />
                        ) : (
                            <Ticket size={30} />
                        )}
                    </div>

                    <h4 className="mt-5 font-display text-lg font-semibold text-slate-900 dark:text-white">
                        {hasActiveFilters
                            ? "No matching tickets"
                            : "No support tickets yet"}
                    </h4>

                    <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500 dark:text-slate-400">
                        {hasActiveFilters
                            ? "Try changing your search or removing some filters."
                            : "Support requests submitted by users will appear here."}
                    </p>

                    {hasActiveFilters && (
                        <button
                            type="button"
                            onClick={onResetFilters}
                            className="mt-5 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark"
                        >
                            Reset filters
                        </button>
                    )}

                </div>
            ) : (
                <>
                    {/* Desktop table */}
                    <div className="hidden xl:block">
                        <AdminTicketTable
                            tickets={tickets}
                            onView={onView}
                        />
                    </div>

                    {/* Mobile and tablet cards */}
                    <div className="grid grid-cols-1 gap-4 border-t border-slate-100 p-4 dark:border-white/10 lg:grid-cols-2 xl:hidden">
                        {tickets.map((ticket) => (
                            <AdminTicketCard
                                key={ticket._id}
                                ticket={ticket}
                                onView={onView}
                            />
                        ))}
                    </div>

                    {/* Refresh indicator */}
                    {refreshing && (
                        <div
                            role="status"
                            className="flex items-center justify-center gap-2 border-t border-slate-100 p-3 text-xs text-slate-500 dark:border-white/10 dark:text-slate-400"
                        >
                            <RefreshCw
                                size={14}
                                className="animate-spin"
                            />
                            Updating ticket records...
                        </div>
                    )}
                </>
            )}

        </section>
    );
};

export default AdminTicketList;
