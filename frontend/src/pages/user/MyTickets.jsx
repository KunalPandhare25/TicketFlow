import { useNavigate } from "react-router-dom";
import {
    Ticket,
    Inbox,
    Clock3,
    CircleCheck,
    Plus,
    RefreshCw,
    LoaderCircle,
    CircleAlert,
    Trash2,
    TriangleAlert,
} from "lucide-react";

import useTickets from "../../hooks/useTickets.js";

import StatCard from "../../components/dashboard/StatCard.jsx";
import TicketList from "../../components/tickets/TicketList.jsx";
import TicketFilters from "../../components/tickets/TicketFilters.jsx";
import Pagination from "../../components/common/Pagination.jsx";
import { useState } from "react";
import toast from "react-hot-toast";

import ConfirmDialog from "../../components/common/ConfirmDialog.jsx";

import StatusBadge from "../../components/tickets/StatusBadge.jsx";
import PriorityBadge from "../../components/tickets/PriorityBadge.jsx";

import { canDeleteTicket } from "../../utils/ticketUtils.js";


const MyTickets = () => {
    const navigate = useNavigate();

    const [selectedTicket, setSelectedTicket] = useState(null);
    const [deleteError, setDeleteError] = useState("");

    // Keep existing useTickets hook below
    const {
        stats,
        sortedTickets,
        paginatedTickets,
        pagination,
        filters,
        loading,
        refreshing,
        error,
        lastUpdated,
        deletingId,
        hasActiveFilters,
        updateFilter,
        resetFilters,
        changePage,
        changePageSize,
        refreshTickets,
        removeTicket,
    } = useTickets();


    // Check whether deletion is active
    const isDeleting = Boolean(
        selectedTicket &&
        deletingId === selectedTicket._id
    );

    // Open deletion confirmation
    const handleDeleteClick = (ticket) => {
        if (deletingId || refreshing) {
            return;
        }

        if (!canDeleteTicket(ticket)) {
            toast.error("Only open tickets can be deleted.");
            return;
        }

        setDeleteError("");
        setSelectedTicket(ticket);
    };

    // Close deletion confirmation
    const handleCloseDelete = () => {
        if (isDeleting) {
            return;
        }

        setSelectedTicket(null);
        setDeleteError("");
    };

    // Confirm ticket deletion
    const handleConfirmDelete = async () => {
        if (!selectedTicket || deletingId) {
            return;
        }

        setDeleteError("");

        const result = await removeTicket(
            selectedTicket._id
        );

        if (result.success) {
            toast.success(
                result.message ||
                "Ticket deleted successfully."
            );

            setSelectedTicket(null);
            setDeleteError("");

            return;
        }

        setDeleteError(
            result.message ||
            "Unable to delete ticket."
        );
    };

    // Open ticket details
    const handleViewTicket = (ticket) => {
        if (!ticket?._id) {
            toast.error("Ticket information is unavailable.");
            return;
        }

        navigate(`/tickets/${ticket._id}`);
    };


    // Ticket statistics
    const cards = [
        {
            title: "Total tickets",
            value: stats.total,
            description: "All support requests",
            icon: Ticket,
            color: "violet",
        },
        {
            title: "Open tickets",
            value: stats.open,
            description: "Awaiting support",
            icon: Inbox,
            color: "blue",
        },
        {
            title: "In progress",
            value: stats.inProgress,
            description: "Currently being handled",
            icon: Clock3,
            color: "amber",
        },
        {
            title: "Completed",
            value: stats.completed,
            description: "Resolved and closed",
            icon: CircleCheck,
            color: "emerald",
        },
    ];

    // Initial loading state
    if (loading) {
        return (
            <div
                role="status"
                className="flex min-h-80 flex-col items-center justify-center gap-3"
            >
                <LoaderCircle
                    size={32}
                    className="animate-spin text-primary"
                />

                <p className="text-sm text-slate-500 dark:text-slate-400">
                    Loading your tickets...
                </p>
            </div>
        );
    }

    // Initial error state
    if (error && !lastUpdated) {
        return (
            <div
                role="alert"
                className="rounded-2xl border border-rose-200 bg-rose-50 p-6 dark:border-rose-500/20 dark:bg-rose-500/10"
            >
                <CircleAlert
                    size={28}
                    className="mb-3 text-rose-500"
                />

                <h2 className="font-semibold text-rose-700 dark:text-rose-300">
                    Unable to load tickets
                </h2>

                <p className="mt-2 text-sm text-rose-600 dark:text-rose-400">
                    {error}
                </p>

                <button
                    type="button"
                    onClick={refreshTickets}
                    disabled={refreshing || Boolean(deletingId)}
                    className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                >
                    {refreshing && (
                        <LoaderCircle
                            size={16}
                            className="animate-spin"
                        />
                    )}

                    {refreshing ? "Retrying..." : "Try again"}
                </button>
            </div>
        );
    }

    return (
        <div className="min-w-0 space-y-6">

            {/* Page introduction */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                        Your support requests
                    </h2>

                    <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                        Manage and track your tickets from
                        creation to resolution.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => navigate("/tickets/create")}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-dark"
                >
                    <Plus size={19} />
                    New ticket
                </button>
            </div>

            {/* Ticket statistics */}
            <section
                aria-label="Ticket statistics"
                className="grid grid-cols-1 gap-4 min-[400px]:grid-cols-2 xl:grid-cols-4"
            >
                {cards.map((card) => (
                    <StatCard
                        key={card.title}
                        {...card}
                    />
                ))}
            </section>

            {/* Refresh error */}
            {error && (
                <div
                    role="alert"
                    className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300"
                >
                    <CircleAlert
                        size={19}
                        className="mt-0.5 shrink-0"
                    />

                    <div>
                        <p className="font-semibold">
                            Unable to refresh tickets
                        </p>

                        <p className="mt-1">
                            Showing last available data. {error}
                        </p>
                    </div>
                </div>
            )}

            {/* Ticket list */}
            <section
                aria-labelledby="all-tickets-heading"
                className="min-w-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-white/10 dark:bg-[#211932]"
            >
                <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
                    <div>
                        <h2
                            id="all-tickets-heading"
                            className="font-display text-lg font-semibold text-slate-900 dark:text-white"
                        >
                            All support requests
                        </h2>

                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            {sortedTickets.length}{" "}
                            {sortedTickets.length === 1
                                ? "ticket"
                                : "tickets"} available
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={refreshTickets}
                        disabled={refreshing || Boolean(deletingId)}
                        aria-busy={refreshing}
                        className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:border-violet-300 hover:text-primary disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:text-violet-200"
                    >
                        <RefreshCw
                            size={16}
                            className={
                                refreshing ? "animate-spin" : ""
                            }
                        />

                        {refreshing ? "Refreshing..." : "Refresh"}
                    </button>
                </div>

                {/* Search and filters */}
                <TicketFilters
                    filters={filters}
                    onFilterChange={updateFilter}
                    onResetFilters={resetFilters}
                    hasActiveFilters={hasActiveFilters}
                    totalTickets={stats.total}
                    filteredCount={sortedTickets.length}
                />

                {/* Ticket list */}
                <TicketList
                    tickets={paginatedTickets}
                    hasActiveFilters={hasActiveFilters}
                    onResetFilters={resetFilters}
                    onCreate={() => navigate("/tickets/create")}
                    onView={handleViewTicket}
                    onEdit={(ticket) =>
                        navigate(`/tickets/${ticket._id}/edit`)
                    }
                    onDelete={
                        refreshing || deletingId
                            ? undefined
                            : handleDeleteClick
                    }
                    deletingId={deletingId}
                />

                {/* Ticket list footer */}
                {/* Pagination */}
                <Pagination
                    pagination={pagination}
                    onPageChange={changePage}
                    onPageSizeChange={changePageSize}
                />

                {/* Last updated */}
                <div className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500 dark:border-white/10 dark:text-slate-400 sm:px-6">
                    Last updated:{" "}
                    {lastUpdated
                        ? lastUpdated.toLocaleTimeString(
                            "en-IN",
                            {
                                hour: "numeric",
                                minute: "2-digit",
                                hour12: true,
                            }
                        )
                        : "Not available"}
                </div>
            </section>


            {/* Delete ticket confirmation */}
            <ConfirmDialog
                open={Boolean(selectedTicket)}
                title="Delete ticket?"
                description="Are you sure you want to delete this support request? This action cannot be undone."
                confirmText="Delete ticket"
                cancelText="Cancel"
                variant="danger"
                loading={isDeleting}
                error={deleteError}
                onConfirm={handleConfirmDelete}
                onClose={handleCloseDelete}
            >
                {selectedTicket && (
                    <div className="space-y-4">

                        {/* Selected ticket information */}
                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/5">
                            <div className="flex items-start gap-3">

                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300">
                                    <Trash2 size={19} />
                                </div>

                                <div className="min-w-0 flex-1">
                                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                        {selectedTicket.ticketId}
                                    </p>

                                    <p className="mt-1 wrap-break-word text-sm font-semibold leading-6 text-slate-900 dark:text-white">
                                        {selectedTicket.title}
                                    </p>

                                    <div className="mt-3 flex flex-wrap gap-2">
                                        <StatusBadge
                                            status={selectedTicket.status}
                                        />

                                        <PriorityBadge
                                            priority={selectedTicket.priority}
                                        />
                                    </div>
                                </div>

                            </div>
                        </div>

                        {/* Permanent deletion warning */}
                        <div className="flex items-start gap-2 rounded-xl bg-rose-50 p-3 dark:bg-rose-500/10">
                            <TriangleAlert
                                size={16}
                                className="mt-0.5 shrink-0 text-rose-600 dark:text-rose-400"
                            />

                            <p className="text-xs leading-5 text-rose-700 dark:text-rose-300">
                                This ticket will be permanently deleted
                                and removed from your ticket list.
                            </p>
                        </div>

                    </div>
                )}
            </ConfirmDialog>


        </div>
    );
};

export default MyTickets;
