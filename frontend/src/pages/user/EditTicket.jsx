
import {
    useNavigate,
    useParams,
} from "react-router-dom";

import {
    ArrowLeft,
    Ticket,
    LoaderCircle,
    CircleAlert,
    LockKeyhole,
    CalendarDays,
} from "lucide-react";

import toast from "react-hot-toast";

import useEditTicket from "../../hooks/useEditTicket.js";

import TicketForm from "../../components/tickets/TicketForm.jsx";
import StatusBadge from "../../components/tickets/StatusBadge.jsx";
import PriorityBadge from "../../components/tickets/PriorityBadge.jsx";

import {
    formatDashboardDate,
} from "../../utils/dashboardUtils.js";

const EditTicket = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const {
        ticket,
        values,
        errors,
        loading,
        error,
        editable,
        submitting,
        submitError,
        isDirty,
        updateField,
        handleBlur,
        resetForm,
        submitChanges,
        retryLoad,
    } = useEditTicket(id);

    // Save changes
    const handleSubmit = async (event) => {
        event.preventDefault();

        const result = await submitChanges();

        if (result.cancelled) {
            return;
        }

        if (result.success) {
            toast.success(
                result.message ||
                "Ticket updated successfully."
            );

            navigate("/tickets", {
                replace: true,
            });

            return;
        }

        toast.error(
            result.message ||
            "Unable to update ticket."
        );
    };

    // Cancel editing
    const handleCancel = () => {
        if (submitting) {
            return;
        }

        if (isDirty) {
            const confirmed = window.confirm(
                "You have unsaved changes. Discard them?"
            );

            if (!confirmed) {
                return;
            }
        }

        navigate("/tickets");
    };

    // Restore original values
    const handleReset = () => {
        if (!isDirty || submitting) {
            return;
        }

        const confirmed = window.confirm(
            "Restore the original ticket information?"
        );

        if (confirmed) {
            resetForm();
        }
    };

    // Loading state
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
                    Loading ticket information...
                </p>
            </div>
        );
    }

    // Loading error
    if (error || !ticket) {
        return (
            <div
                role="alert"
                className="rounded-2xl border border-rose-200 bg-rose-50 p-6 dark:border-rose-500/20 dark:bg-rose-500/10"
            >
                <CircleAlert
                    size={30}
                    className="mb-4 text-rose-500"
                />

                <h2 className="font-display text-lg font-semibold text-rose-700 dark:text-rose-300">
                    Unable to load ticket
                </h2>

                <p className="mt-2 text-sm text-rose-600 dark:text-rose-400">
                    {error || "Ticket not found."}
                </p>

                <div className="mt-5 flex flex-wrap gap-3">
                    <button
                        type="button"
                        onClick={retryLoad}
                        className="rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white"
                    >
                        Try again
                    </button>

                    <button
                        type="button"
                        onClick={() => navigate("/tickets")}
                        className="rounded-xl border border-rose-200 px-4 py-2.5 text-sm font-medium text-rose-700 dark:border-rose-500/20 dark:text-rose-300"
                    >
                        Back to my tickets
                    </button>
                </div>
            </div>
        );
    }

    // Editing restriction
    if (!editable) {
        return (
            <div className="flex min-h-96 flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-6 text-center dark:border-white/10 dark:bg-[#211932]">
                <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300">
                    <LockKeyhole size={30} />
                </div>

                <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                    This ticket cannot be edited
                </h2>

                <p className="mt-2 max-w-md text-sm leading-6 text-slate-500 dark:text-slate-400">
                    Only tickets with Open status can be
                    edited. This ticket is currently{" "}
                    {ticket.status}.
                </p>

                <div className="mt-4">
                    <StatusBadge status={ticket.status} />
                </div>

                <button
                    type="button"
                    onClick={() => navigate("/tickets")}
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white"
                >
                    <ArrowLeft size={17} />
                    Back to my tickets
                </button>
            </div>
        );
    }

    return (
        <div className="min-w-0 space-y-6">

            {/* Page introduction */}
            <div>
                <button
                    type="button"
                    onClick={handleCancel}
                    disabled={submitting}
                    className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition-colors hover:text-primary disabled:opacity-50 dark:text-slate-400 dark:hover:text-violet-300"
                >
                    <ArrowLeft size={17} />
                    Back to my tickets
                </button>

                <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                    Edit ticket
                </h2>

                <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                    Update your existing support request
                    information.
                </p>
            </div>

            {/* Ticket summary */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#211932]">
                <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-primary dark:bg-violet-500/15 dark:text-violet-300">
                        <Ticket size={23} />
                    </div>

                    <div className="min-w-0">
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Ticket reference
                        </p>

                        <h3 className="mt-1 font-display text-base font-semibold text-slate-900 dark:text-white">
                            {ticket.ticketId}
                        </h3>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge
                        status={ticket.status}
                    />

                    <PriorityBadge
                        priority={ticket.priority}
                    />
                </div>
            </div>

            {/* Editing workspace */}
            <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">

                <TicketForm
                    values={values}
                    errors={errors}
                    submitting={submitting}
                    submitError={submitError}
                    isDirty={isDirty}
                    onChange={updateField}
                    onBlur={handleBlur}
                    onSubmit={handleSubmit}
                    onCancel={handleCancel}
                    onReset={handleReset}
                    mode="edit"
                />

                {/* Ticket metadata */}
                <aside className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#211932]">
                    <div className="flex items-center gap-2">
                        <CalendarDays
                            size={19}
                            className="text-primary dark:text-violet-300"
                        />

                        <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                            Ticket details
                        </h3>
                    </div>

                    <div className="mt-5 space-y-4">
                        <div>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Created on
                            </p>

                            <p className="mt-1 text-sm font-medium text-slate-800 dark:text-white">
                                {formatDashboardDate(
                                    ticket.createdAt
                                )}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Last updated
                            </p>

                            <p className="mt-1 text-sm font-medium text-slate-800 dark:text-white">
                                {formatDashboardDate(
                                    ticket.updatedAt
                                )}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Current status
                            </p>

                            <div className="mt-2">
                                <StatusBadge
                                    status={ticket.status}
                                />
                            </div>
                        </div>

                        <div>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Current priority
                            </p>

                            <div className="mt-2">
                                <PriorityBadge
                                    priority={ticket.priority}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="mt-6 border-t border-slate-100 pt-4 dark:border-white/10">
                        <div className="flex items-start gap-2">
                            <LockKeyhole
                                size={16}
                                className="mt-0.5 shrink-0 text-slate-400"
                            />

                            <p className="text-xs leading-5 text-slate-500 dark:text-slate-400">
                                Status, priority and SLA
                                settings cannot be modified
                                from this form.
                            </p>
                        </div>
                    </div>
                </aside>

            </div>

        </div>
    );
};

export default EditTicket;
