
import { useNavigate } from "react-router-dom";

import {
    ArrowLeft,
    Lightbulb,
    ShieldCheck,
    Flag,
    MessageSquare,
    FileText,
    Ticket,
    Send,
    Headset,
    CircleCheck,
    ArrowDown,
} from "lucide-react";

import toast from "react-hot-toast";

import useTicketForm from "../../hooks/useTicketForm.js";

import TicketForm from "../../components/tickets/TicketForm.jsx";

const SUPPORT_TIPS = [
    {
        icon: FileText,
        title: "Use a clear title",
        description:
            "Summarize your issue in a short, specific sentence.",
    },
    {
        icon: MessageSquare,
        title: "Provide useful details",
        description:
            "Include relevant steps, error messages and expected results.",
    },
    {
        icon: Flag,
        title: "Choose the right priority",
        description:
            "Select urgency based on the impact of your issue.",
    },
];

const SUPPORT_STEPS = [
    {
        icon: Send,
        title: "Submit your request",
        description: "Create a support ticket.",
    },
    {
        icon: Headset,
        title: "Support reviews it",
        description: "Our team reviews your issue.",
    },
    {
        icon: CircleCheck,
        title: "Track your progress",
        description: "Follow updates in My Tickets.",
    },
];

const CreateTicket = () => {
    const navigate = useNavigate();

    const {
        values,
        errors,
        submitting,
        submitError,
        isDirty,
        updateField,
        handleBlur,
        resetForm,
        submitTicket,
    } = useTicketForm();

    // Handle ticket creation
    const handleSubmit = async (event) => {
        event.preventDefault();

        const result = await submitTicket();

        if (result.success) {
            toast.success(
                result.ticket.ticketId
                    ? `Ticket ${result.ticket.ticketId} created successfully`
                    : "Ticket created successfully"
            );

            navigate("/tickets", {
                replace: true,
            });

            return;
        }

        if (result.validationFailed) {
            toast.error("Please correct the form errors.");
            return;
        }

        toast.error(result.message);
    };

    // Handle form cancellation
    const handleCancel = () => {
        if (submitting) return;

        if (isDirty) {
            const confirmed = window.confirm(
                "You have unsaved changes. Discard them?"
            );

            if (!confirmed) return;
        }

        navigate("/tickets");
    };

    // Handle form reset
    const handleReset = () => {
        if (!isDirty || submitting) return;

        const confirmed = window.confirm(
            "Clear all ticket information?"
        );

        if (confirmed) {
            resetForm();
        }
    };

    return (
        <div className="@container mx-auto min-w-0 max-w-[1500px] space-y-4 pb-4">

            {/* Page navigation */}
            <button
                type="button"
                onClick={handleCancel}
                disabled={submitting}
                className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition-colors hover:text-primary disabled:opacity-50 dark:text-slate-400 dark:hover:text-violet-300"
            >
                <ArrowLeft size={17} />

                Back to my tickets
            </button>

            {/* Page introduction */}
            <section className="relative isolate overflow-hidden rounded-2xl border border-violet-200/60 bg-linear-to-r from-violet-50 to-white p-5 sm:p-6 dark:border-violet-500/15 dark:from-[#2b1d46] dark:to-[#211932]">

                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-16 -top-24 -z-10 h-64 w-64 rounded-full bg-violet-500/10 blur-3xl dark:bg-violet-500/15"
                />

                <div className="flex min-w-0 items-center gap-4">

                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-[#8b5cf6] to-[#6d28d9] text-white shadow-lg shadow-violet-500/20">
                        <Ticket size={25} strokeWidth={1.8} />
                    </div>

                    <div className="min-w-0">

                        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-primary dark:text-violet-300">
                            Support workspace
                        </p>

                        <h2 className="mt-1 font-display text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
                            How can we help you?
                        </h2>

                        <p className="mt-1 text-xs leading-relaxed text-slate-500 sm:text-sm dark:text-slate-400">
                            Submit a support request and track its progress.
                        </p>

                    </div>

                </div>

            </section>

            {/* Ticket creation workspace */}
            <div className="grid min-w-0 grid-cols-1 items-start gap-4 @min-[960px]:grid-cols-[minmax(0,1fr)_310px]">

                {/* Ticket creation form */}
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
                    mode="create"
                />

                {/* Support sidebar */}
                <aside className="min-w-0 space-y-4">

                    {/* Support tips */}
                    <section
                        aria-labelledby="ticket-tips-heading"
                        className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#211932]"
                    >
                        <div className="flex items-center gap-3">

                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-primary dark:bg-violet-500/15 dark:text-violet-300">
                                <Lightbulb size={19} />
                            </div>

                            <div>
                                <h3
                                    id="ticket-tips-heading"
                                    className="font-display text-sm font-semibold text-slate-900 dark:text-white"
                                >
                                    Support guide
                                </h3>

                                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                                    Get better support, faster.
                                </p>
                            </div>

                        </div>

                        <div className="mt-4 space-y-2.5">

                            {SUPPORT_TIPS.map((tip) => {
                                const Icon = tip.icon;

                                return (
                                    <div
                                        key={tip.title}
                                        className="flex min-w-0 items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3 dark:border-white/5 dark:bg-white/3"
                                    >
                                        <Icon
                                            size={17}
                                            className="mt-0.5 shrink-0 text-primary dark:text-violet-300"
                                        />

                                        <div className="min-w-0">

                                            <p className="text-xs font-semibold text-slate-800 dark:text-white">
                                                {tip.title}
                                            </p>

                                            <p className="mt-1 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                                                {tip.description}
                                            </p>

                                        </div>
                                    </div>
                                );
                            })}

                        </div>

                    </section>

                    {/* Information safety */}
                    <section className="rounded-2xl border border-emerald-200/70 bg-emerald-50/70 p-4 dark:border-emerald-500/15 dark:bg-emerald-500/5">

                        <div className="flex items-start gap-3">

                            <ShieldCheck
                                size={21}
                                className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-300"
                            />

                            <div>

                                <h3 className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                                    Keep information safe
                                </h3>

                                <p className="mt-1 text-[11px] leading-relaxed text-emerald-700 dark:text-emerald-400">
                                    Never include passwords, access tokens
                                    or payment card details in your ticket.
                                </p>

                            </div>

                        </div>

                    </section>

                    {/* Support process */}
                    <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#211932]">

                        <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                            What happens next?
                        </h3>

                        <div className="mt-4">

                            {SUPPORT_STEPS.map((step, index) => {
                                const Icon = step.icon;

                                return (
                                    <div key={step.title}>

                                        <div className="flex min-w-0 items-center gap-3">

                                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-primary dark:bg-violet-500/10 dark:text-violet-300">

                                                <Icon size={17} />

                                            </div>

                                            <div className="min-w-0">

                                                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                                                    {step.title}
                                                </p>

                                                <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                                                    {step.description}
                                                </p>

                                            </div>

                                        </div>

                                        {index < SUPPORT_STEPS.length - 1 && (
                                            <div className="flex h-5 w-9 items-center justify-center">
                                                <ArrowDown
                                                    size={13}
                                                    className="text-slate-300 dark:text-slate-600"
                                                />
                                            </div>
                                        )}

                                    </div>
                                );
                            })}

                        </div>

                    </section>

                </aside>

            </div>

        </div>
    );
};

export default CreateTicket;
