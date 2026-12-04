
import {
    useEffect,
    useRef,
} from "react";

import {
    MessagesSquare,
    MessageSquare,
    RefreshCw,
    LoaderCircle,
    CircleAlert,
    TriangleAlert,
    Headset,
    UserRound,
} from "lucide-react";

import toast from "react-hot-toast";

import useAuth from "../../hooks/useAuth.js";
import useTicketComments from "../../hooks/useTicketComments.js";

import CommentForm from "./CommentForm.jsx";

import { formatDateTime } from "../../utils/dateUtils.js";
import { canCommentOnTicket } from "../../utils/ticketUtils.js";

// Get initials from author name
const getInitials = (name) => {
    return (
        name
            ?.trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((part) =>
                part.charAt(0).toUpperCase()
            )
            .join("") || ""
    );
};

// Display individual chat message
const CommentItem = ({ comment, currentUser }) => {
    const author = comment.author;

    const authorId =
        typeof author === "string"
            ? author
            : author?._id || author?.id;

    const isOwnComment =
        Boolean(authorId && currentUser?.id) &&
        String(authorId) === String(currentUser.id);

    const isAdmin =
        author?.role === "admin" ||
        (isOwnComment &&
            currentUser?.role === "admin");

    const authorName = isOwnComment
        ? "You"
        : author?.name ||
          (isAdmin ? "Support agent" : "User");

    const initials = getInitials(
        author?.name ||
        (isOwnComment ? currentUser?.name : "")
    );

    return (
        <article
            className={`flex min-w-0 items-start gap-2.5 ${
                isOwnComment
                    ? "flex-row-reverse"
                    : "flex-row"
            }`}
        >
            {/* Author avatar */}
            <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                    isAdmin
                        ? "bg-[#110d24] text-white dark:bg-violet-500/20 dark:text-violet-200"
                        : "bg-violet-100 text-primary dark:bg-violet-500/15 dark:text-violet-300"
                }`}
            >
                {isAdmin ? (
                    <Headset size={17} />
                ) : initials ? (
                    initials
                ) : (
                    <UserRound size={17} />
                )}
            </div>

            {/* Message content */}
            <div
                className={`flex min-w-0 max-w-[80%] flex-col ${
                    isOwnComment
                        ? "items-end"
                        : "items-start"
                }`}
            >
                <div
                    className={`flex flex-wrap items-center gap-x-2 gap-y-1 ${
                        isOwnComment
                            ? "justify-end"
                            : "justify-start"
                    }`}
                >
                    <p className="text-xs font-semibold text-slate-800 dark:text-white">
                        {authorName}
                    </p>

                    {isAdmin && (
                        <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[9px] font-semibold text-primary dark:bg-violet-500/15 dark:text-violet-300">
                            Support team
                        </span>
                    )}
                </div>

                {/* Message bubble */}
                <div
                    className={`mt-1.5 min-w-0 max-w-full rounded-2xl px-3.5 py-2.5 ${
                        isOwnComment
                            ? "rounded-tr-sm bg-primary text-white"
                            : "rounded-tl-sm border border-slate-200/80 bg-slate-100 text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
                    }`}
                >
                    <p className="whitespace-pre-wrap wrap-break-word text-sm leading-6">
                        {comment.message}
                    </p>
                </div>

                {/* Message timestamp */}
                <span className="mt-1 text-[10px] text-slate-400 dark:text-slate-500">
                    {formatDateTime(comment.createdAt)}
                </span>

            </div>
        </article>
    );
};

const TicketComments = ({
    ticket,
    onCommentAdded,
}) => {
    const { user } = useAuth();

    const {
        comments,
        loading,
        refreshing,
        submitting,
        error,
        refreshError,
        submitError,
        refreshComments,
        submitComment,
        clearSubmitError,
    } = useTicketComments(ticket?._id);

    const conversationRef = useRef(null);
    const followLatestRef = useRef(true);

    const latestCommentId =
        comments[comments.length - 1]?._id;

    // Track whether the user is reading older messages
    const handleConversationScroll = () => {
        const container = conversationRef.current;

        if (!container || container.clientHeight === 0) {
            return;
        }

        const distanceFromBottom =
            container.scrollHeight -
            container.scrollTop -
            container.clientHeight;

        followLatestRef.current =
            distanceFromBottom < 60;
    };

    // Scroll to latest message when appropriate
    useEffect(() => {
        const container = conversationRef.current;

        if (!container) {
            return;
        }

        const scrollToLatest = () => {
            if (
                followLatestRef.current &&
                container.clientHeight > 0
            ) {
                container.scrollTop =
                    container.scrollHeight;
            }
        };

        scrollToLatest();

        // Handle hidden conversation tabs becoming visible
        const observer = new ResizeObserver(
            scrollToLatest
        );

        observer.observe(container);

        return () => {
            observer.disconnect();
        };
    }, [
        ticket?._id,
        comments.length,
        latestCommentId,
        loading,
        error,
    ]);

    if (!ticket) {
        return null;
    }

    const canComment =
        canCommentOnTicket(ticket);

    // Submit comment
    const handleSubmit = async (message) => {
        if (!canComment) {
            return {
                success: false,
                message: "Commenting is unavailable.",
            };
        }

        followLatestRef.current = true;

        const result = await submitComment(message);

        if (result.success) {
            toast.success(result.message);

            if (onCommentAdded) {
                Promise.resolve()
                    .then(() => onCommentAdded())
                    .catch((error) => {
                        console.error(
                            "Unable to refresh ticket activity:",
                            error
                        );
                    });
            }
        }

        return result;
    };

    return (
        <section
            id="ticket-conversation"
            aria-labelledby="ticket-conversation-heading"
            className="min-w-0 scroll-mt-6 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5 dark:border-white/10 dark:bg-[#211932]"
        >
            {/* Conversation heading */}
            <div className="flex flex-wrap items-center justify-between gap-3">

                <div className="flex min-w-0 items-center gap-3">

                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-primary dark:bg-violet-500/15 dark:text-violet-300">
                        <MessagesSquare size={21} />
                    </div>

                    <div className="min-w-0">

                        <h3
                            id="ticket-conversation-heading"
                            className="font-display text-base font-semibold text-slate-900 dark:text-white"
                        >
                            Conversation
                        </h3>

                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            Communicate with the support team.
                        </p>

                        {!loading && !error && (
                            <p className="mt-1 text-[11px] font-medium text-primary dark:text-violet-300">
                                {comments.length}{" "}
                                {comments.length === 1
                                    ? "message"
                                    : "messages"}
                            </p>
                        )}

                    </div>

                </div>

                <button
                    type="button"
                    onClick={refreshComments}
                    disabled={
                        loading ||
                        refreshing ||
                        submitting
                    }
                    aria-label="Refresh comments"
                    title="Refresh comments"
                    className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:border-violet-300 hover:text-primary disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:text-slate-300"
                >
                    <RefreshCw
                        size={14}
                        className={
                            refreshing
                                ? "animate-spin"
                                : ""
                        }
                    />

                    {refreshing
                        ? "Refreshing..."
                        : "Refresh"}
                </button>

            </div>

            {/* Conversation content */}
            <div className="mt-4 border-t border-slate-100 pt-4 dark:border-white/10">

                {loading ? (
                    <div
                        role="status"
                        className="flex min-h-40 flex-col items-center justify-center gap-3"
                    >
                        <LoaderCircle
                            size={25}
                            className="animate-spin text-primary"
                        />

                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Loading conversation...
                        </p>
                    </div>
                ) : error ? (
                    <div
                        role="alert"
                        className="rounded-xl border border-rose-200 bg-rose-50 p-4 dark:border-rose-500/20 dark:bg-rose-500/10"
                    >
                        <CircleAlert
                            size={21}
                            className="text-rose-500"
                        />

                        <p className="mt-2 text-sm font-semibold text-rose-700 dark:text-rose-300">
                            Unable to load comments
                        </p>

                        <p className="mt-1 text-xs leading-5 text-rose-600 dark:text-rose-400">
                            {error}
                        </p>

                        <button
                            type="button"
                            onClick={refreshComments}
                            disabled={refreshing}
                            className="mt-3 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-white hover:bg-primary-dark disabled:opacity-50"
                        >
                            Try again
                        </button>
                    </div>
                ) : (
                    <>
                        {/* Refresh warning */}
                        {refreshError && (
                            <div
                                role="alert"
                                className="mb-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-700 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300"
                            >
                                <TriangleAlert
                                    size={16}
                                    className="mt-0.5 shrink-0"
                                />

                                <p>
                                    Unable to refresh comments.
                                    Showing the last available
                                    conversation.{" "}
                                    {refreshError}
                                </p>
                            </div>
                        )}

                        {/* Empty conversation */}
                        {comments.length === 0 ? (
                            <div className="flex min-h-40 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 p-5 text-center dark:border-white/10">

                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-primary dark:bg-violet-500/15 dark:text-violet-300">
                                    <MessageSquare size={20} />
                                </div>

                                <p className="mt-3 text-sm font-semibold text-slate-800 dark:text-white">
                                    No comments yet
                                </p>

                                <p className="mt-1 max-w-xs text-xs leading-5 text-slate-500 dark:text-slate-400">
                                    {canComment
                                        ? "Start the conversation by adding a comment below."
                                        : "No comments were added to this ticket."}
                                </p>

                            </div>
                        ) : (
                            /* Scrollable chat history */
                            <div
                                ref={conversationRef}
                                onScroll={handleConversationScroll}
                                tabIndex={0}
                                role="region"
                                aria-label="Conversation messages"
                                className="max-h-[380px] min-h-[120px] space-y-4 overflow-y-auto overscroll-contain rounded-lg bg-slate-50/70 p-3 sm:p-4 dark:bg-black/10"
                            >
                                {comments.map((comment) => (
                                    <CommentItem
                                        key={comment._id}
                                        comment={comment}
                                        currentUser={user}
                                    />
                                ))}
                            </div>
                        )}
                    </>
                )}

            </div>

            {/* Comment submission form */}
            <div className="mt-4 border-t border-slate-100 pt-4 dark:border-white/10">

                <CommentForm
                    key={`${user?.id}:${ticket._id}`}
                    canComment={canComment}
                    disabled={
                        loading ||
                        refreshing ||
                        Boolean(error)
                    }
                    submitting={submitting}
                    submitError={submitError}
                    onSubmit={handleSubmit}
                    onClearError={clearSubmitError}
                />

            </div>

        </section>
    );
};

export default TicketComments;
