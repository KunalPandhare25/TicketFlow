
import { useState } from "react";

import {
    Star,
    Send,
    LoaderCircle,
} from "lucide-react";

import StarRating from "./StarRating.jsx";

import {
    DEFAULT_FEEDBACK_FORM,
    FEEDBACK_MESSAGE_MAX_LENGTH,
} from "../../config/feedbackConfig.js";

import {
    validateFeedback,
    getRatingConfig,
} from "../../utils/feedbackUtils.js";

const FeedbackForm = ({
    loading = false,
    error = "",
    disabled = false,
    onSubmit,
}) => {
    const [form, setForm] = useState({
        ...DEFAULT_FEEDBACK_FORM,
    });

    const [errors, setErrors] = useState({});

    const busy = loading || disabled;

    const ratingConfig = getRatingConfig(form.rating);

    const handleChange = (field, value) => {
        setForm((previous) => ({
            ...previous,
            [field]: value,
        }));

        setErrors((previous) => ({
            ...previous,
            [field]: "",
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (busy) return;

        const validationErrors = validateFeedback(form);

        setErrors(validationErrors);

        if (Object.keys(validationErrors).length > 0) {
            return;
        }

        const success = await onSubmit({
            rating: Number(form.rating),
            message: form.message.trim(),
        });

        if (success) {
            setForm({ ...DEFAULT_FEEDBACK_FORM });
            setErrors({});
        }
    };

    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-white/10 dark:bg-[#211932]">

            {/* Feedback heading */}
            <div className="mb-6 flex items-start gap-3">

                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300">
                    <Star size={23} />
                </div>

                <div>
                    <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                        Rate your experience
                    </h3>

                    <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                        Your feedback helps us improve our support services.
                    </p>
                </div>

            </div>

            <form
                onSubmit={handleSubmit}
                className="space-y-5"
            >
                {/* Rating selection */}
                <div className="flex flex-col items-center gap-3 rounded-2xl border border-amber-100 bg-amber-50/50 p-5 dark:border-amber-500/15 dark:bg-amber-500/5">

                    <p className="text-center text-sm font-medium text-slate-600 dark:text-slate-300">
                        How satisfied are you with our support?
                    </p>

                    <StarRating
                        value={form.rating}
                        onChange={(value) =>
                            handleChange("rating", value)
                        }
                        disabled={busy}
                        size={32}
                    />

                    <p
                        aria-live="polite"
                        className="text-sm font-semibold"
                        style={{
                            color: ratingConfig.color,
                        }}
                    >
                        {form.rating
                            ? ratingConfig.label
                            : "Select your rating"}
                    </p>

                    {errors.rating && (
                        <p
                            role="alert"
                            className="text-xs text-rose-500"
                        >
                            {errors.rating}
                        </p>
                    )}

                </div>

                {/* Feedback message */}
                <div>
                    <label
                        htmlFor="feedback-message"
                        className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300"
                    >
                        Your feedback
                        <span className="ml-1 text-xs font-normal text-slate-400">
                            (optional)
                        </span>
                    </label>

                    <textarea
                        id="feedback-message"
                        rows={4}
                        value={form.message}
                        disabled={busy}
                        maxLength={FEEDBACK_MESSAGE_MAX_LENGTH}
                        aria-invalid={Boolean(errors.message)}
                        onChange={(event) =>
                            handleChange(
                                "message",
                                event.target.value
                            )
                        }
                        placeholder="Tell us what went well or what we could improve..."
                        className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700 outline-none focus:border-primary focus:ring-2 focus:ring-violet-500/10 disabled:opacity-50 dark:border-white/10 dark:bg-[#151020] dark:text-slate-300"
                    />

                    <p className="mt-1 text-right text-[11px] text-slate-400">
                        {form.message.length}/{FEEDBACK_MESSAGE_MAX_LENGTH}
                    </p>

                    {errors.message && (
                        <p
                            role="alert"
                            className="mt-2 text-xs text-rose-500"
                        >
                            {errors.message}
                        </p>
                    )}
                </div>

                {error && (
                    <p
                        role="alert"
                        className="rounded-xl bg-rose-50 p-3 text-xs text-rose-600 dark:bg-rose-500/10 dark:text-rose-300"
                    >
                        {error}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={busy || form.rating === 0}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {loading ? (
                        <LoaderCircle
                            size={17}
                            className="animate-spin"
                        />
                    ) : (
                        <Send size={17} />
                    )}

                    {loading
                        ? "Submitting feedback..."
                        : "Submit feedback"}
                </button>

                <p className="text-center text-[11px] text-slate-400">
                    Feedback can be submitted once per resolution cycle.
                </p>

            </form>
        </section>
    );
};

export default FeedbackForm;
