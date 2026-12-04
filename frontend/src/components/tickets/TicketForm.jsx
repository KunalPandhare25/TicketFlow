
import {
    Ticket,
    ChevronDown,
    CircleAlert,
    LoaderCircle,
    Send,
    RotateCcw,
    Info,
    Layers,
    Flag,
    PencilLine,
} from "lucide-react";

import {
    TICKET_CATEGORIES,
    TICKET_PRIORITIES,
    TICKET_LIMITS,
} from "../../config/ticketConfig.js";

import ClassificationPreview from "./ClassificationPreview.jsx";

// Display field validation error
const FieldError = ({ message, id }) => {
    if (!message) return null;

    return (
        <p
            id={id}
            className="mt-1.5 flex items-start gap-1.5 text-xs text-rose-600 dark:text-rose-400"
        >
            <CircleAlert
                size={13}
                className="mt-0.5 shrink-0"
            />

            {message}
        </p>
    );
};

// Display character count and field hint
const FieldHint = ({
    id,
    minimum,
    length,
    maximum,
}) => (
    <div
        id={id}
        className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400"
    >
        <span>
            Minimum {minimum} characters
        </span>

        <span
            className={`tabular-nums ${
                length >= maximum
                    ? "font-medium text-amber-600 dark:text-amber-300"
                    : ""
            }`}
        >
            {length}/{maximum}
        </span>
    </div>
);

// Shared dropdown field
const SelectField = ({
    id,
    label,
    icon: Icon,
    value,
    options,
    disabled,
    error,
    allowAuto,
    onChange,
    onBlur,
    className,
}) => (
    <div className="min-w-0">

        <label
            htmlFor={id}
            className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200"
        >
            <Icon
                size={15}
                className="text-primary dark:text-violet-300"
            />

            {label}
        </label>

        <div className="relative">

            <select
                id={id}
                value={value}
                disabled={disabled}
                onChange={(event) =>
                    onChange(event.target.value)
                }
                onBlur={onBlur}
                aria-invalid={Boolean(error)}
                aria-describedby={
                    error ? `${id}-error` : undefined
                }
                className={`${className} cursor-pointer appearance-none pr-10 dark:scheme-dark`}
            >
                {allowAuto && (
                    <option value="Auto">
                        Auto detect
                    </option>
                )}

                {options.map((option) => (
                    <option
                        key={option}
                        value={option}
                    >
                        {option}
                    </option>
                ))}

            </select>

            <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />

        </div>

        <FieldError
            id={`${id}-error`}
            message={error}
        />

    </div>
);

const TicketForm = ({
    values,
    errors = {},
    submitting = false,
    submitError = "",
    isDirty = false,
    onChange,
    onBlur,
    onSubmit,
    onCancel,
    onReset,
    mode = "create",
}) => {
    const isEditMode = mode === "edit";

    const inputStyle =
        "w-full min-h-11 rounded-xl border bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-800 outline-none transition-colors placeholder:text-slate-400 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#1b142b] dark:text-white dark:placeholder:text-slate-500";

    const getInputStyle = (field) => {
        const borderStyle = errors[field]
            ? "border-rose-400 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/10"
            : "border-slate-200 hover:border-slate-300 focus:border-primary focus:ring-2 focus:ring-primary/10 dark:border-white/10 dark:hover:border-white/20 dark:focus:border-violet-500";

        return `${inputStyle} ${borderStyle}`;
    };

    const labelStyle =
        "mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200";

    return (
        <form
            noValidate
            onSubmit={onSubmit}
            className="@container min-w-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-white/10 dark:bg-[#211932]"
        >

            {/* Form heading */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-4 sm:px-5 dark:border-white/10">

                <div className="flex min-w-0 items-center gap-3">

                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-primary dark:bg-violet-500/15 dark:text-violet-300">

                        {isEditMode ? (
                            <PencilLine size={20} />
                        ) : (
                            <Ticket size={21} />
                        )}

                    </div>

                    <div className="min-w-0">

                        <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">

                            {isEditMode
                                ? "Edit ticket information"
                                : "Request details"}

                        </h2>

                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">

                            {isEditMode
                                ? "Update your support request."
                                : "Tell us more about your issue."}

                        </p>

                    </div>

                </div>

                <span className="text-[11px] text-slate-500 dark:text-slate-400">

                    <span className="font-semibold text-rose-500">
                        *
                    </span>{" "}
                    Required fields

                </span>

            </div>

            {/* Form content */}
            <div className="space-y-5 p-4 sm:p-5">

                {/* Submission error */}
                {submitError && (
                    <div
                        role="alert"
                        className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 dark:border-rose-500/20 dark:bg-rose-500/10"
                    >
                        <CircleAlert
                            size={17}
                            className="mt-0.5 shrink-0 text-rose-600 dark:text-rose-300"
                        />

                        <div className="min-w-0">

                            <p className="text-xs font-semibold text-rose-700 dark:text-rose-300">
                                Unable to submit ticket
                            </p>

                            <p className="mt-1 wrap-break-word text-xs leading-relaxed text-rose-600 dark:text-rose-400">
                                {submitError}
                            </p>

                        </div>

                    </div>
                )}

                {/* Ticket title */}
                <div>

                    <label
                        htmlFor="ticket-title"
                        className={labelStyle}
                    >
                        Ticket title

                        <span className="ml-1 text-rose-500">
                            *
                        </span>
                    </label>

                    <input
                        id="ticket-title"
                        type="text"
                        required
                        value={values.title}
                        disabled={submitting}
                        maxLength={TICKET_LIMITS.TITLE_MAX}
                        onChange={(event) =>
                            onChange(
                                "title",
                                event.target.value
                            )
                        }
                        onBlur={() => onBlur("title")}
                        aria-invalid={Boolean(errors.title)}
                        aria-describedby={
                            errors.title
                                ? "ticket-title-hint ticket-title-error"
                                : "ticket-title-hint"
                        }
                        placeholder="e.g. Unable to access my account"
                        className={getInputStyle("title")}
                    />

                    <FieldHint
                        id="ticket-title-hint"
                        minimum={5}
                        length={values.title.length}
                        maximum={TICKET_LIMITS.TITLE_MAX}
                    />

                    <FieldError
                        id="ticket-title-error"
                        message={errors.title}
                    />

                </div>

                {/* Ticket description */}
                <div>

                    <label
                        htmlFor="ticket-description"
                        className={labelStyle}
                    >
                        Description

                        <span className="ml-1 text-rose-500">
                            *
                        </span>
                    </label>

                    <textarea
                        id="ticket-description"
                        required
                        rows={4}
                        value={values.description}
                        disabled={submitting}
                        maxLength={
                            TICKET_LIMITS.DESCRIPTION_MAX
                        }
                        onChange={(event) =>
                            onChange(
                                "description",
                                event.target.value
                            )
                        }
                        onBlur={() => onBlur("description")}
                        aria-invalid={
                            Boolean(errors.description)
                        }
                        aria-describedby={
                            errors.description
                                ? "ticket-description-hint ticket-description-error"
                                : "ticket-description-hint"
                        }
                        placeholder="Describe what happened, what you expected to happen and any relevant error messages..."
                        className={`${getInputStyle("description")} min-h-28 max-h-64 resize-y leading-6`}
                    />

                    <FieldHint
                        id="ticket-description-hint"
                        minimum={10}
                        length={values.description.length}
                        maximum={
                            TICKET_LIMITS.DESCRIPTION_MAX
                        }
                    />

                    <FieldError
                        id="ticket-description-error"
                        message={errors.description}
                    />

                </div>

                {/* Category and priority */}
                <div className="grid min-w-0 grid-cols-1 gap-4 @min-[440px]:grid-cols-2">

                    <SelectField
                        id="ticket-category"
                        label="Category"
                        icon={Layers}
                        value={values.category}
                        options={TICKET_CATEGORIES}
                        disabled={submitting}
                        error={errors.category}
                        allowAuto={!isEditMode}
                        onChange={(value) =>
                            onChange("category", value)
                        }
                        onBlur={() => onBlur("category")}
                        className={getInputStyle("category")}
                    />

                    <SelectField
                        id="ticket-priority"
                        label="Priority"
                        icon={Flag}
                        value={values.priority}
                        options={TICKET_PRIORITIES}
                        disabled={submitting || isEditMode}
                        error={errors.priority}
                        allowAuto={!isEditMode}
                        onChange={(value) =>
                            onChange("priority", value)
                        }
                        onBlur={() => onBlur("priority")}
                        className={getInputStyle("priority")}
                    />

                </div>

                {/* Smart classification preview */}
                {!isEditMode && (
                    <div className="min-w-0">

                        <ClassificationPreview
                            values={values}
                            onChange={onChange}
                            disabled={submitting}
                        />

                    </div>
                )}

                {/* Editing information */}
                {isEditMode && (
                    <div className="flex items-start gap-2.5 rounded-xl border border-violet-200/70 bg-violet-50 p-3 dark:border-violet-500/20 dark:bg-violet-500/10">

                        <Info
                            size={17}
                            className="mt-0.5 shrink-0 text-primary dark:text-violet-300"
                        />

                        <div className="min-w-0">

                            <h3 className="text-xs font-semibold text-violet-800 dark:text-violet-200">
                                Ticket editing information
                            </h3>

                            <p className="mt-1 text-[11px] leading-relaxed text-violet-700 dark:text-violet-300">
                                You can update the title, description
                                and category while your ticket is open.
                                Priority, status and SLA deadlines
                                are managed by the support team.
                            </p>

                        </div>

                    </div>
                )}

            </div>

            {/* Form actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/50 px-4 py-4 sm:px-5 dark:border-white/10 dark:bg-white/2">

                <button
                    type="button"
                    onClick={onReset}
                    disabled={!isDirty || submitting}
                    className="inline-flex min-h-10 items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-400 dark:hover:bg-white/5"
                >
                    <RotateCcw size={15} />

                    Reset
                </button>

                <div className="flex min-w-0 flex-wrap items-center gap-2.5">

                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={submitting}
                        className="inline-flex min-h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-50 dark:border-white/10 dark:bg-transparent dark:text-slate-300 dark:hover:bg-white/5"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={
                            submitting ||
                            (isEditMode && !isDirty)
                        }
                        aria-busy={submitting}
                        className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#7545ee] to-[#6d28d9] px-4 py-2 text-sm font-semibold text-white shadow-md shadow-violet-500/15 transition-all hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {submitting ? (
                            <LoaderCircle
                                size={16}
                                className="animate-spin"
                            />
                        ) : isEditMode ? (
                            <CircleCheckIcon />
                        ) : (
                            <Send size={16} />
                        )}

                        {submitting
                            ? isEditMode
                                ? "Saving..."
                                : "Submitting..."
                            : isEditMode
                                ? "Save changes"
                                : "Submit ticket"}

                    </button>

                </div>

            </div>

        </form>
    );
};

// Save changes icon
const CircleCheckIcon = () => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
    >
        <circle cx="12" cy="12" r="10" />
        <path d="m9 12 2 2 4-4" />
    </svg>
);

export default TicketForm;
