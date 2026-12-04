
import {
    useMemo,
    useState,
} from "react";

import {
    History,
    CirclePlus,
    Pencil,
    Trash2,
    RefreshCw,
    Flag,
    UserCheck,
    CircleCheck,
    LockKeyhole,
    RotateCcw,
    TriangleAlert,
    MessageSquare,
    Star,
    UserRound,
    Bot,
    ArrowRight,
    ArrowDownUp,
    CalendarDays,
    LoaderCircle,
    CircleAlert,
} from "lucide-react";

import useAuth from "../../hooks/useAuth.js";

import StatusBadge from "./StatusBadge.jsx";
import PriorityBadge from "./PriorityBadge.jsx";

import { formatDateTime } from "../../utils/dateUtils.js";

import {
    getActivityConfig,
    getActivityActor,
    getActivityDescription,
    getActivityDetails,
    sortActivities,
    groupActivitiesByDate,
} from "../../utils/activityUtils.js";

const ACTIVITY_ICONS = {
    TICKET_CREATED: CirclePlus,
    TICKET_UPDATED: Pencil,
    TICKET_DELETED: Trash2,
    STATUS_CHANGED: RefreshCw,
    PRIORITY_CHANGED: Flag,
    TICKET_ASSIGNED: UserCheck,
    TICKET_RESOLVED: CircleCheck,
    TICKET_CLOSED: LockKeyhole,
    TICKET_REOPENED: RotateCcw,
    TICKET_ESCALATED: TriangleAlert,
    COMMENT_ADDED: MessageSquare,
    FEEDBACK_SUBMITTED: Star,
};

const ACTIVITY_COLORS = {
    violet: "bg-violet-100 text-primary dark:bg-violet-500/15 dark:text-violet-300",
    blue: "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-300",
    amber: "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300",
    emerald: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300",
    rose: "bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300",
    slate: "bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-slate-400",
};

// Display additional activity information
const ActivityMetadata = ({ activity }) => {
    const details = getActivityDetails(
        activity
    );

    if (!details) {
        return null;
    }

    if (details.type === "status") {
        return (
            <div className="mt-3 flex flex-wrap items-center gap-2">
                <StatusBadge
                    status={details.previous}
                />

                <ArrowRight
                    size={15}
                    className="text-slate-400"
                />

                <StatusBadge
                    status={details.current}
                />
            </div>
        );
    }

    if (details.type === "priority") {
        return (
            <div className="mt-3 flex flex-wrap items-center gap-2">
                <PriorityBadge
                    priority={details.previous}
                />

                <ArrowRight
                    size={15}
                    className="text-slate-400"
                />

                <PriorityBadge
                    priority={details.current}
                />
            </div>
        );
    }

    return (
        <div className="mt-3 inline-flex flex-wrap items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-white/10 dark:bg-white/5">

            <span className="text-slate-500 dark:text-slate-400">
                {details.label}:
            </span>

            <span className="wrap-break-word font-medium text-slate-700 dark:text-slate-200">
                {details.value}
            </span>

        </div>
    );
};

// Display a single timeline activity
const ActivityItem = ({
    activity,
    currentUser,
    isLast,
}) => {
    const config = getActivityConfig(
        activity.action
    );

    const actor = getActivityActor(
        activity,
        currentUser
    );

    const Icon =
        ACTIVITY_ICONS[activity.action] ||
        History;

    const iconStyle =
        ACTIVITY_COLORS[config.color] ||
        ACTIVITY_COLORS.slate;

    const ActorIcon =
        actor.role === "system"
            ? Bot
            : UserRound;

    return (
        <li className="relative">

            {/* Timeline connector */}
            {!isLast && (
                <div
                    aria-hidden="true"
                    className="absolute bottom-0 left-5 top-10 w-px bg-slate-200 dark:bg-white/10"
                />
            )}

            <article
                className={`relative flex min-w-0 items-start gap-4 ${isLast ? "pb-0" : "pb-6"
                    }`}
            >
                {/* Activity icon */}
                <div
                    className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconStyle}`}
                >
                    <Icon
                        size={19}
                        strokeWidth={2}
                    />
                </div>

                {/* Activity content */}
                <div className="min-w-0 flex-1 pt-0.5">

                    <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
                        <h4 className="text-sm font-semibold text-slate-800 dark:text-white">
                            {config.title}
                        </h4>

                        <span className="text-[11px] leading-5 text-slate-500 dark:text-slate-400">
                            {formatDateTime(
                                activity.createdAt
                            )}
                        </span>
                    </div>

                    <p className="mt-2 whitespace-pre-wrap wrap-break-word text-sm leading-6 text-slate-600 dark:text-slate-300">
                        {getActivityDescription(
                            activity
                        )}
                    </p>

                    <ActivityMetadata
                        activity={activity}
                    />

                    {/* Activity author */}
                    <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <ActorIcon
                            size={14}
                            className="shrink-0"
                        />

                        <span>
                            {actor.name}
                        </span>

                        {actor.role === "admin" && (
                            <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-medium text-primary dark:bg-violet-500/15 dark:text-violet-300">
                                Admin
                            </span>
                        )}

                        {actor.role === "system" && (
                            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-white/5 dark:text-slate-400">
                                Automated
                            </span>
                        )}
                    </div>

                </div>
            </article>
        </li>
    );
};

const ActivityTimeline = ({
    activities = [],
    refreshing = false,
    error = "",
    onRefresh,
}) => {
    const { user } = useAuth();

    const [sortOrder, setSortOrder] =
        useState("newest");

    // Remove duplicate activity records
    const uniqueActivities = useMemo(() => {
        if (!Array.isArray(activities)) {
            return [];
        }

        const activityMap = new Map();

        activities.forEach((activity) => {
            if (activity?._id) {
                activityMap.set(
                    String(activity._id),
                    activity
                );
            }
        });

        return Array.from(activityMap.values());
    }, [activities]);

    // Sort and group unique activities
    const activityGroups = useMemo(() => {
        const sortedActivities = sortActivities(
            uniqueActivities,
            sortOrder
        );

        return groupActivitiesByDate(
            sortedActivities
        );
    }, [uniqueActivities, sortOrder]);

    const totalActivities = uniqueActivities.length;

    return (
        <section
            aria-labelledby="activity-timeline-heading"
            className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#211932] sm:p-6"
        >
            {/* Section heading */}
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex min-w-0 items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-primary dark:bg-violet-500/15 dark:text-violet-300">
                        <History size={23} />
                    </div>

                    <div>
                        <h3
                            id="activity-timeline-heading"
                            className="font-display text-lg font-semibold text-slate-900 dark:text-white"
                        >
                            Activity timeline
                        </h3>

                        <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                            Track changes and events
                            associated with this ticket.
                        </p>

                        <p className="mt-1 text-xs font-medium text-primary dark:text-violet-300">
                            {totalActivities} recorded{" "}
                            {totalActivities === 1
                                ? "activity"
                                : "activities"}
                        </p>
                    </div>
                </div>

                {onRefresh && (
                    <button
                        type="button"
                        onClick={onRefresh}
                        disabled={refreshing}
                        aria-label="Refresh activity timeline"
                        className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:border-violet-300 hover:text-primary disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:text-slate-300"
                    >
                        <RefreshCw
                            size={15}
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
                )}
            </div>

            {/* Timeline content */}
            <div className="mt-6 border-t border-slate-100 pt-5 dark:border-white/10">

                {/* Sorting controls */}
                {totalActivities > 0 && (
                    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">

                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                            Recorded history
                        </span>

                        <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 dark:border-white/10">
                            <ArrowDownUp
                                size={14}
                                className="text-slate-400"
                            />

                            <select
                                value={sortOrder}
                                onChange={(event) =>
                                    setSortOrder(
                                        event.target.value
                                    )
                                }
                                aria-label="Sort activities"
                                className="bg-transparent text-xs font-medium text-slate-600 outline-none dark:text-slate-300"
                            >
                                <option value="newest">
                                    Newest first
                                </option>

                                <option value="oldest">
                                    Oldest first
                                </option>
                            </select>
                        </div>

                    </div>
                )}

                {/* Activity retrieval error */}
                {error && (
                    <div
                        role="alert"
                        className="mb-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-500/20 dark:bg-amber-500/10"
                    >
                        <CircleAlert
                            size={19}
                            className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-300"
                        />

                        <div>
                            <p className="text-sm font-semibold text-amber-700 dark:text-amber-300">
                                Unable to load activity history
                            </p>

                            <p className="mt-1 text-xs leading-5 text-amber-600 dark:text-amber-400">
                                {error}
                            </p>

                            {totalActivities > 0 && (
                                <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">
                                    Showing the last
                                    available activity
                                    information.
                                </p>
                            )}

                            {onRefresh && (
                                <button
                                    type="button"
                                    onClick={onRefresh}
                                    disabled={refreshing}
                                    className="mt-3 text-xs font-semibold text-amber-700 underline underline-offset-2 disabled:opacity-50 dark:text-amber-300"
                                >
                                    Try again
                                </button>
                            )}
                        </div>
                    </div>
                )}

                {/* Empty or loading state */}
                {totalActivities === 0 ? (
                    refreshing ? (
                        <div
                            role="status"
                            className="flex min-h-40 flex-col items-center justify-center gap-3"
                        >
                            <LoaderCircle
                                size={28}
                                className="animate-spin text-primary"
                            />

                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                Loading activities...
                            </p>
                        </div>
                    ) : !error ? (
                        <div className="flex min-h-44 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 p-6 text-center dark:border-white/10">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-100 text-primary dark:bg-violet-500/15 dark:text-violet-300">
                                <History size={24} />
                            </div>

                            <p className="mt-4 text-sm font-semibold text-slate-800 dark:text-white">
                                No activities recorded
                            </p>

                            <p className="mt-2 max-w-xs text-xs leading-5 text-slate-500 dark:text-slate-400">
                                Ticket events will appear
                                here when activities are
                                recorded by the system.
                            </p>
                        </div>
                    ) : null
                ) : (
                    <div className="space-y-7">

                        {activityGroups.map((group) => (
                            <div key={group.date}>

                                {/* Activity date */}
                                <div className="mb-5 flex items-center gap-2">
                                    <CalendarDays
                                        size={15}
                                        className="text-slate-400"
                                    />

                                    <p className="shrink-0 text-xs font-semibold text-slate-500 dark:text-slate-400">
                                        {group.date}
                                    </p>

                                    <div className="h-px flex-1 bg-slate-100 dark:bg-white/10" />
                                </div>

                                {/* Timeline entries */}
                                <ol
                                    aria-label={`Activities on ${group.date}`}
                                >
                                    {group.activities.map(
                                        (activity, index) => (
                                            <ActivityItem
                                                key={activity._id}
                                                activity={activity}
                                                currentUser={user}
                                                isLast={
                                                    index ===
                                                    group.activities.length - 1
                                                }
                                            />
                                        )
                                    )}
                                </ol>

                            </div>
                        ))}

                    </div>
                )}
            </div>
        </section>
    );
};

export default ActivityTimeline;
