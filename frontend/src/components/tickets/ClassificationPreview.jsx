
import {
    Sparkles,
    LoaderCircle,
    CircleAlert,
    CircleCheck,
    WandSparkles,
    Timer,
    RefreshCw,
} from "lucide-react";

import useTicketClassification from "../../hooks/useTicketClassification.js";

import {
    SLA_HOURS,
} from "../../config/ticketConfig.js";

import PriorityBadge from "./PriorityBadge.jsx";

const ClassificationPreview = ({
    values,
    onChange,
    disabled = false,
}) => {
    const {
        classification,
        loading,
        error,
        canClassify,
        retryClassification,
    } = useTicketClassification({
        title: values.title,
        description: values.description,
        enabled: !disabled,
    });

    const isCategoryAuto =
        values.category === "Auto";

    const isPriorityAuto =
        values.priority === "Auto";

    const effectivePriority = isPriorityAuto
        ? classification?.priority
        : values.priority;

    const slaHours =
        SLA_HOURS[effectivePriority];

    const canApply =
        Boolean(classification) &&
        (isCategoryAuto || isPriorityAuto) &&
        !disabled;

    // Apply suggestions without overriding manual values
    const applySuggestions = () => {
        if (!canApply) {
            return;
        }

        if (isCategoryAuto) {
            onChange(
                "category",
                classification.category
            );
        }

        if (isPriorityAuto) {
            onChange(
                "priority",
                classification.priority
            );
        }
    };

    return (
        <div className="space-y-4">

            {/* Classification panel */}
            <section
                aria-labelledby="classification-heading"
                className="rounded-2xl border border-violet-200/70 bg-violet-50/70 p-4 sm:p-5 dark:border-violet-500/20 dark:bg-violet-500/10"
            >
                <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-primary dark:bg-violet-500/20 dark:text-violet-300">
                        <Sparkles size={21} />
                    </div>

                    <div className="min-w-0 flex-1">
                        <h3
                            id="classification-heading"
                            className="text-sm font-semibold text-violet-900 dark:text-violet-200"
                        >
                            Smart classification
                        </h3>

                        <p className="mt-1 text-xs leading-5 text-violet-700/80 dark:text-violet-300/80">
                            Intelligent category and priority
                            suggestions based on your ticket.
                        </p>
                    </div>

                    {classification && !loading && (
                        <CircleCheck
                            size={19}
                            className="shrink-0 text-emerald-500"
                        />
                    )}
                </div>

                {/* Initial state */}
                {!canClassify && !disabled && (
                    <div className="mt-4 rounded-xl border border-violet-200/60 bg-white/60 p-3 dark:border-white/10 dark:bg-white/5">
                        <p className="text-xs leading-6 text-slate-600 dark:text-slate-300">
                            Enter a title of at least 5
                            characters and a description of
                            at least 10 characters to
                            receive suggestions.
                        </p>
                    </div>
                )}

                {/* Loading state */}
                {loading && (
                    <div
                        role="status"
                        className="mt-4 flex items-center gap-3 rounded-xl border border-violet-200/60 bg-white/60 p-4 dark:border-white/10 dark:bg-white/5"
                    >
                        <LoaderCircle
                            size={19}
                            className="shrink-0 animate-spin text-primary dark:text-violet-300"
                        />

                        <div>
                            <p className="text-sm font-medium text-violet-800 dark:text-violet-200">
                                Analyzing your ticket...
                            </p>

                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                Finding the appropriate
                                category and priority.
                            </p>
                        </div>
                    </div>
                )}

                {/* Classification error */}
                {error && (
                    <div
                        role="alert"
                        className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-500/20 dark:bg-amber-500/10"
                    >
                        <div className="flex items-start gap-2">
                            <CircleAlert
                                size={18}
                                className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-300"
                            />

                            <div className="min-w-0 flex-1">
                                <p className="text-sm font-medium text-amber-800 dark:text-amber-300">
                                    Suggestions unavailable
                                </p>

                                <p className="mt-1 wrap-break-word text-xs leading-5 text-amber-700 dark:text-amber-200">
                                    {error}
                                </p>

                                <p className="mt-2 text-xs leading-5 text-amber-700 dark:text-amber-200">
                                    You can still submit
                                    your ticket or choose
                                    the values manually.
                                </p>

                                <button
                                    type="button"
                                    onClick={retryClassification}
                                    disabled={disabled}
                                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300"
                                >
                                    <RefreshCw size={14} />
                                    Try again
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Classification results */}
                {classification && !loading && (
                    <div className="mt-5 space-y-4">

                        <div className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-2">

                            <div className="rounded-xl border border-violet-200/60 bg-white p-4 dark:border-white/10 dark:bg-[#211932]">
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    Suggested category
                                </p>

                                <p className="mt-2 text-sm font-semibold text-primary dark:text-violet-300">
                                    {classification.category}
                                </p>

                                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                                    {isCategoryAuto
                                        ? "Automatic selection"
                                        : `Selected: ${values.category}`}
                                </p>
                            </div>

                            <div className="rounded-xl border border-violet-200/60 bg-white p-4 dark:border-white/10 dark:bg-[#211932]">
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    Suggested priority
                                </p>

                                <div className="mt-2">
                                    <PriorityBadge
                                        priority={
                                            classification.priority
                                        }
                                    />
                                </div>

                                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                                    {isPriorityAuto
                                        ? "Automatic selection"
                                        : `Selected: ${values.priority}`}
                                </p>
                            </div>

                        </div>

                        <p className="text-xs leading-5 text-violet-700 dark:text-violet-300">
                            Your manually selected values
                            will always take precedence
                            over automatic suggestions.
                        </p>

                        <button
                            type="button"
                            onClick={applySuggestions}
                            disabled={!canApply}
                            className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-violet-200 bg-white px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-violet-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-violet-500/20 dark:bg-[#211932] dark:text-violet-300 dark:hover:bg-violet-500/15"
                        >
                            <WandSparkles size={16} />

                            {isCategoryAuto || isPriorityAuto
                                ? "Apply suggestions"
                                : "Manual selections active"}
                        </button>

                    </div>
                )}

            </section>

            {/* Estimated SLA */}
            {slaHours && (
                <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-primary dark:bg-violet-500/15 dark:text-violet-300">
                        <Timer size={21} />
                    </div>

                    <div>
                        <p className="text-sm font-semibold text-slate-800 dark:text-white">
                            Estimated SLA target
                        </p>

                        <p className="mt-1 text-xs leading-6 text-slate-500 dark:text-slate-400">
                            {slaHours}{" "}
                            {slaHours === 1 ? "hour" : "hours"}{" "}
                            from ticket creation.
                        </p>

                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            Based on {effectivePriority} priority.
                        </p>
                    </div>
                </div>
            )}

        </div>
    );
};

export default ClassificationPreview;
