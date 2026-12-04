
import { useState } from "react";

import {
    Send,
    LoaderCircle,
    CircleAlert,
    LockKeyhole,
} from "lucide-react";

const MIN_LENGTH = 2;
const MAX_LENGTH = 1000;

const CommentForm = ({
    canComment = true,
    disabled = false,
    submitting = false,
    submitError = "",
    onSubmit,
    onClearError,
}) => {
    const [message, setMessage] = useState("");
    const [touched, setTouched] = useState(false);

    const trimmedMessage = message.trim();

    const isValid =
        trimmedMessage.length >= MIN_LENGTH &&
        message.length <= MAX_LENGTH;

    const validationError =
        touched && !isValid
            ? "Comment must contain 2 to 1000 characters."
            : "";

    const error =
        validationError || submitError;

    // Update comment input
    const handleChange = (event) => {
        setMessage(event.target.value);

        if (submitError) {
            onClearError?.();
        }
    };

    // Submit comment
    const handleSubmit = async (event) => {
        event.preventDefault();

        setTouched(true);

        if (
            !isValid ||
            !canComment ||
            disabled ||
            submitting
        ) {
            return;
        }

        const result = await onSubmit(
            trimmedMessage
        );

        if (result?.success) {
            setMessage("");
            setTouched(false);
        }
    };

    // Disable comments for closed tickets
    if (!canComment) {
        return (
            <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/5">
                <LockKeyhole
                    size={20}
                    className="mt-0.5 shrink-0 text-slate-500 dark:text-slate-400"
                />

                <div>
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                        Commenting unavailable
                    </p>

                    <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                        New comments cannot be added
                        while this ticket is closed.
                        Existing conversation history
                        remains available.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <form
            onSubmit={handleSubmit}
            noValidate
            className="space-y-3"
        >
            <label
                htmlFor="ticket-comment"
                className="text-sm font-semibold text-slate-800 dark:text-white"
            >
                Add a comment
            </label>

            {/* Comment input */}
            <textarea
                id="ticket-comment"
                name="message"
                value={message}
                onChange={handleChange}
                onBlur={() => setTouched(true)}
                placeholder="Write your comment here..."
                rows={2}
                maxLength={MAX_LENGTH}
                required
                disabled={submitting || disabled}
                aria-invalid={Boolean(error)}
                aria-describedby={
                    error
                        ? "comment-counter comment-error"
                        : "comment-counter"
                }
                className={`w-full resize-y rounded-xl border bg-slate-50 px-4 py-3 text-sm leading-6 text-slate-800 outline-none transition-colors placeholder:text-slate-400 focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white/5 dark:text-white ${
                    error
                        ? "border-rose-400 focus:ring-rose-200 dark:focus:ring-rose-500/20"
                        : "border-slate-200 focus:border-primary focus:ring-violet-100 dark:border-white/10 dark:focus:border-violet-400 dark:focus:ring-violet-500/20"
                }`}
            />

            {/* Validation error */}
            {error && (
                <div
                    id="comment-error"
                    role="alert"
                    className="flex items-start gap-2 text-xs leading-5 text-rose-600 dark:text-rose-400"
                >
                    <CircleAlert
                        size={15}
                        className="mt-0.5 shrink-0"
                    />

                    {error}
                </div>
            )}

            {/* Form actions */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <p
                    id="comment-counter"
                    className={`text-xs ${
                        message.length >= MAX_LENGTH
                            ? "font-medium text-amber-600 dark:text-amber-300"
                            : "text-slate-500 dark:text-slate-400"
                    }`}
                >
                    {message.length}/{MAX_LENGTH} characters
                </p>

                <button
                    type="submit"
                    disabled={
                        !isValid ||
                        submitting ||
                        disabled
                    }
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {submitting ? (
                        <LoaderCircle
                            size={17}
                            className="animate-spin"
                        />
                    ) : (
                        <Send size={17} />
                    )}

                    {submitting
                        ? "Sending..."
                        : "Send comment"}
                </button>
            </div>
        </form>
    );
};

export default CommentForm;
