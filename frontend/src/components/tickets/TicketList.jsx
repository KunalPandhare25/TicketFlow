
import {
    Inbox,
    SearchX,
    Plus,
    SlidersHorizontal,
} from "lucide-react";

import TicketCard from "./TicketCard.jsx";
import TicketTable from "./TicketTable.jsx";

const TicketList = ({
    tickets = [],
    hasActiveFilters = false,
    onResetFilters,
    onCreate,
    onView,
    onEdit,
    onDelete,
    deletingId,
}) => {
    const actionButtonStyle =
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50";

    // Empty ticket list
    if (tickets.length === 0) {
        const EmptyIcon = hasActiveFilters
            ? SearchX
            : Inbox;

        return (
            <div className="flex min-h-80 flex-col items-center justify-center px-5 py-10 text-center">
                <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-100 text-primary dark:bg-violet-500/15 dark:text-violet-300">
                    <EmptyIcon
                        size={30}
                        strokeWidth={1.6}
                    />
                </div>

                <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                    {hasActiveFilters
                        ? "No matching tickets"
                        : "No tickets yet"}
                </h3>

                <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500 dark:text-slate-400">
                    {hasActiveFilters
                        ? "Try changing your search or filters to find the tickets you are looking for."
                        : "Create your first support request and track its progress from this workspace."}
                </p>

                <div className="mt-6">
                    {hasActiveFilters ? (
                        <button
                            type="button"
                            onClick={onResetFilters}
                            disabled={!onResetFilters}
                            className={actionButtonStyle}
                        >
                            <SlidersHorizontal size={17} />
                            Reset filters
                        </button>
                    ) : (
                        <button
                            type="button"
                            onClick={onCreate}
                            disabled={!onCreate}
                            className={actionButtonStyle}
                        >
                            <Plus size={18} />
                            Create ticket
                        </button>
                    )}
                </div>
            </div>
        );
    }

    return (
        <>
            {/* Desktop table */}
            <div className="hidden xl:block">
                <TicketTable
                    tickets={tickets}
                    onView={onView}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    deletingId={deletingId}
                />
            </div>

            {/* Mobile and tablet cards */}
            <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 xl:hidden">
                {tickets.map((ticket) => (
                    <TicketCard
                        key={ticket._id}
                        ticket={ticket}
                        onView={onView}
                        onEdit={onEdit}
                        onDelete={onDelete}
                        deletingId={deletingId}
                    />
                ))}
            </div>
        </>
    );
};

export default TicketList;
