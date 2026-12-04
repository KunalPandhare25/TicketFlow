
import {
    Link,
    useNavigate,
} from "react-router-dom";

import {
    Ticket,
    ListFilter,
    RefreshCw,
    ArrowLeft,
    TriangleAlert,
    Layers3,
} from "lucide-react";

import useAdminTickets from "../../hooks/useAdminTickets.js";

import AdminTicketFilters from "../../components/admin/tickets/AdminTicketFilters.jsx";
import AdminTicketList from "../../components/admin/tickets/AdminTicketList.jsx";

import StatCard from "../../components/dashboard/StatCard.jsx";
import Pagination from "../../components/common/Pagination.jsx";

import {
    formatDateTime,
} from "../../utils/dateUtils.js";

const AdminTickets = () => {
    const navigate = useNavigate();

    const {
        tickets,
        pagination,
        filters,
        search,
        isSearchPending,
        loading,
        refreshing,
        error,
        refreshError,
        lastUpdated,
        hasActiveFilters,
        setSearch,
        applySearch,
        clearSearch,
        updateFilter,
        resetFilters,
        changePage,
        changePageSize,
        refreshTickets,
    } = useAdminTickets();

    const busy =
        loading ||
        refreshing ||
        isSearchPending;

    const dataAvailable =
        !loading && !error;


    // Open administrator ticket details
    const handleViewTicket = (ticket) => {
        if (!ticket?._id) {
            return;
        }

        navigate(`/admin/tickets/${ticket._id}`);
    };

    return (
        <div className="min-w-0 space-y-6">

            {/* Back navigation */}
            <Link
                to="/admin/dashboard"
                className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition-colors hover:text-primary dark:text-slate-400 dark:hover:text-violet-300"
            >
                <ArrowLeft size={17} />
                Back to dashboard
            </Link>

            {/* Page heading */}
            <section className="relative overflow-hidden rounded-3xl bg-[#110d24] p-6 text-white sm:p-8">

                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full bg-violet-600/20 blur-3xl"
                />

                <div className="relative flex flex-wrap items-center justify-between gap-5">

                    <div className="min-w-0">
                        <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] font-semibold tracking-wider text-violet-200">
                            <Layers3 size={14} />
                            TICKET MANAGEMENT
                        </div>

                        <h2 className="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                            All tickets
                        </h2>

                        <p className="mt-3 max-w-lg text-sm leading-7 text-slate-300">
                            Monitor support requests, review
                            ticket information and manage
                            support operations across your
                            workspace.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={refreshTickets}
                        disabled={busy}
                        className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <RefreshCw
                            size={17}
                            className={
                                refreshing
                                    ? "animate-spin"
                                    : ""
                            }
                        />

                        {refreshing
                            ? "Refreshing..."
                            : "Refresh tickets"}
                    </button>

                </div>

            </section>

            {/* Ticket summary */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <StatCard
                    title="Matching tickets"
                    value={
                        dataAvailable
                            ? pagination.totalItems
                            : "—"
                    }
                    description={
                        hasActiveFilters
                            ? "Matching the selected filters"
                            : "All available support requests"
                    }
                    icon={Ticket}
                    color="violet"
                />

                <StatCard
                    title="Records on this page"
                    value={
                        dataAvailable
                            ? tickets.length
                            : "—"
                    }
                    description={
                        dataAvailable
                            ? `Page ${pagination.currentPage} of ${pagination.totalPages}`
                            : "Retrieving ticket records"
                    }
                    icon={ListFilter}
                    color="blue"
                />
            </div>

            {/* Ticket filters */}

            {/* Ticket filters */}
            <AdminTicketFilters
                filters={filters}
                search={search}
                onSearchChange={setSearch}
                onSearchSubmit={applySearch}
                onClearSearch={clearSearch}
                onFilterChange={updateFilter}
                onReset={resetFilters}
                hasActiveFilters={hasActiveFilters}
                totalItems={pagination.totalItems}
                loading={loading}
                error={error}
                isSearchPending={isSearchPending}
            />


            {/* Refresh warning */}
            {refreshError && (
                <div
                    role="alert"
                    className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-500/20 dark:bg-amber-500/10"
                >
                    <TriangleAlert
                        size={20}
                        className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-300"
                    />

                    <div>
                        <p className="text-sm font-semibold text-amber-700 dark:text-amber-300">
                            Unable to refresh tickets
                        </p>

                        <p className="mt-1 text-xs leading-6 text-amber-600 dark:text-amber-400">
                            {refreshError}. Showing the
                            last available ticket records.
                        </p>
                    </div>
                </div>
            )}

            {/* Ticket list */}
            <AdminTicketList
                tickets={tickets}
                pagination={pagination}
                loading={loading}
                refreshing={refreshing}
                error={error}
                hasActiveFilters={hasActiveFilters}
                onResetFilters={resetFilters}
                onRefresh={refreshTickets}
                onView={handleViewTicket}
            />

            {/* Server-side pagination */}
            {!loading && !error && (
                <Pagination
                    pagination={pagination}
                    onPageChange={changePage}
                    onPageSizeChange={changePageSize}
                    disabled={busy}
                />
            )}

            {/* Last retrieval information */}

            {/* Ticket synchronization */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white px-4 py-3 dark:border-white/10 dark:bg-[#211932]">

                <div className="flex items-center gap-2 text-xs font-medium">

                    <span
                        className={`h-2 w-2 shrink-0 rounded-full ${error || refreshError
                            ? "bg-amber-500"
                            : refreshing
                                ? "animate-pulse bg-violet-500"
                                : isSearchPending || loading
                                    ? "bg-slate-400"
                                    : lastUpdated
                                        ? "bg-emerald-500"
                                        : "bg-slate-400"
                            }`}
                    />

                    <span className="text-slate-600 dark:text-slate-300">
                        {error || refreshError
                            ? "Ticket data needs attention"
                            : isSearchPending
                                ? "Waiting to apply search..."
                                : loading
                                    ? "Retrieving tickets..."
                                    : refreshing
                                        ? "Synchronizing tickets..."
                                        : "Auto-refresh enabled"}
                    </span>

                    {!isSearchPending && !loading && (
                        <span className="text-slate-400">
                            · Every 30 seconds
                        </span>
                    )}

                </div>

                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">

                    <RefreshCw
                        size={14}
                        className={
                            refreshing
                                ? "animate-spin"
                                : ""
                        }
                    />

                    <span>
                        Last retrieval:{" "}
                        {formatDateTime(lastUpdated)}
                    </span>

                </div>

            </div>

        </div>
    );
};

export default AdminTickets;
