
import { useState } from "react";

import {
    useParams,
    useNavigate,
} from "react-router-dom";

import {
    ArrowLeft,
    RefreshCw,
    LoaderCircle,
    CircleAlert,
    TriangleAlert,
    LayoutGrid,
    MessageSquare,
    Activity,
    Star,
} from "lucide-react";

import useTicketDetails from "../../hooks/useTicketDetails.js";

import TicketHeader from "../../components/tickets/TicketHeader.jsx";
import TicketInformation from "../../components/tickets/TicketInformation.jsx";
import TicketStatusTracker from "../../components/tickets/TicketStatusTracker.jsx";
import SLACountdown from "../../components/tickets/SLACountdown.jsx";
import TicketComments from "../../components/tickets/TicketComments.jsx";
import ActivityTimeline from "../../components/tickets/ActivityTimeline.jsx";
import AssignedAgent from "../../components/tickets/AssignedAgent.jsx";
import TicketFeedbackSection from "../../components/feedback/TicketFeedbackSection.jsx";

import { formatDateTime } from "../../utils/dateUtils.js";

import {
    POLLING_INTERVALS,
} from "../../config/pollingConfig.js";

// Ticket navigation tabs
const TICKET_TABS = [
    {
        id: "overview",
        label: "Overview",
        icon: LayoutGrid,
    },
    {
        id: "comments",
        label: "Comments",
        icon: MessageSquare,
    },
    {
        id: "activity",
        label: "Activity",
        icon: Activity,
    },
    {
        id: "feedback",
        label: "Feedback",
        icon: Star,
    },
];

const TicketDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [activeTab, setActiveTab] =
        useState("overview");

    const {
        ticket,
        activities,
        loading,
        refreshing,
        error,
        refreshError,
        activityError,
        lastUpdated,
        refreshDetails,
    } = useTicketDetails(id);

    // Return to ticket list
    const handleBack = () => {
        navigate("/tickets");
    };

    // Open ticket editing page
    const handleEdit = (selectedTicket) => {
        navigate(`/tickets/${selectedTicket._id}/edit`);
    };

    // Open the conversation tab
    const handleContact = () => {
        setActiveTab("comments");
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

                <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                    Loading ticket details...
                </p>

                <p className="text-xs text-slate-500 dark:text-slate-400">
                    Retrieving your support request.
                </p>
            </div>
        );
    }

    // Loading error
    if (error || !ticket) {
        return (
            <div
                role="alert"
                className="rounded-2xl border border-rose-200 bg-rose-50 p-5 dark:border-rose-500/20 dark:bg-rose-500/10"
            >
                <CircleAlert
                    size={28}
                    className="mb-3 text-rose-500"
                />

                <h2 className="font-display text-lg font-semibold text-rose-700 dark:text-rose-300">
                    Unable to load ticket
                </h2>

                <p className="mt-2 text-sm leading-relaxed text-rose-600 dark:text-rose-400">
                    {error ||
                        "Ticket information is unavailable."}
                </p>

                <div className="mt-4 flex flex-wrap gap-3">

                    <button
                        type="button"
                        onClick={refreshDetails}
                        disabled={refreshing}
                        className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark disabled:opacity-50"
                    >
                        <RefreshCw
                            size={16}
                            className={
                                refreshing
                                    ? "animate-spin"
                                    : ""
                            }
                        />

                        Try again
                    </button>

                    <button
                        type="button"
                        onClick={handleBack}
                        className="inline-flex items-center gap-2 rounded-xl border border-rose-200 px-4 py-2.5 text-sm font-medium text-rose-700 dark:border-rose-500/20 dark:text-rose-300"
                    >
                        <ArrowLeft size={16} />

                        Back to my tickets
                    </button>

                </div>
            </div>
        );
    }

    const hasSyncError =
        Boolean(refreshError || activityError);

    return (
        <div className="@container mx-auto min-w-0 max-w-[1600px] space-y-4 pb-4">

            {/* Page navigation */}
            <div className="flex flex-wrap items-center justify-between gap-3">

                <button
                    type="button"
                    onClick={handleBack}
                    className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition-colors hover:text-primary dark:text-slate-400 dark:hover:text-violet-300"
                >
                    <ArrowLeft size={17} />

                    Back to my tickets
                </button>

                <button
                    type="button"
                    onClick={refreshDetails}
                    disabled={refreshing}
                    aria-busy={refreshing}
                    className="inline-flex min-h-9 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:border-violet-300 hover:text-primary disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:bg-[#211932] dark:text-slate-300"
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

            </div>

            {/* Refresh warning */}
            {refreshError && (
                <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 dark:border-amber-500/20 dark:bg-amber-500/10"
                >
                    <TriangleAlert
                        size={17}
                        className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-300"
                    />

                    <div>
                        <p className="text-xs font-semibold text-amber-700 dark:text-amber-300">
                            Unable to refresh ticket
                        </p>

                        <p className="mt-1 text-xs leading-relaxed text-amber-600 dark:text-amber-400">
                            Showing last available information.{" "}
                            {refreshError}
                        </p>
                    </div>
                </div>
            )}

            {/* Ticket header */}
            <TicketHeader
                ticket={ticket}
                onEdit={handleEdit}
            />


            {/* Progress, assigned agent and SLA */}
            <div className="grid min-w-0 grid-cols-1 items-start gap-4 @min-[900px]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">

                <div className="min-w-0 space-y-4">

                    <TicketStatusTracker
                        status={ticket.status}
                        reopenCount={ticket.reopenCount || 0}
                    />

                    <AssignedAgent
                        ticket={ticket}
                        onContact={handleContact}
                    />

                </div>

                <SLACountdown ticket={ticket} />

            </div>


            {/* Ticket navigation */}
            <nav
                aria-label="Ticket sections"
                className="overflow-x-auto rounded-xl border border-slate-200/80 bg-white p-1.5 shadow-sm dark:border-white/10 dark:bg-[#211932]"
            >
                <div className="flex min-w-max items-center gap-1.5">

                    {TICKET_TABS.map((tab) => {
                        const Icon = tab.icon;

                        const isActive =
                            activeTab === tab.id;

                        return (
                            <button
                                key={tab.id}
                                type="button"
                                aria-pressed={isActive}
                                onClick={() =>
                                    setActiveTab(tab.id)
                                }
                                className={`inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-medium whitespace-nowrap transition-colors sm:px-4 sm:text-sm ${isActive
                                    ? "bg-primary text-white shadow-sm"
                                    : "text-slate-500 hover:bg-slate-100 hover:text-primary dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-violet-300"
                                    }`}
                            >
                                <Icon
                                    size={16}
                                    strokeWidth={1.8}
                                />

                                {tab.label}

                                {tab.id === "activity" &&
                                    activities.length > 0 && (
                                        <span
                                            className={`rounded-md px-1.5 py-0.5 text-[10px] ${isActive
                                                ? "bg-white/20 text-white"
                                                : "bg-slate-100 text-slate-500 dark:bg-white/10 dark:text-slate-400"
                                                }`}
                                        >
                                            {activities.length}
                                        </span>
                                    )}

                            </button>
                        );
                    })}

                </div>
            </nav>


            {/* Overview section */}
            <section
                hidden={activeTab !== "overview"}
                aria-label="Ticket overview"
            >
                <TicketInformation ticket={ticket} />
            </section>


            {/* Conversation section */}
            <section
                hidden={activeTab !== "comments"}
                aria-label="Ticket conversation"
            >
                <TicketComments
                    key={`comments:${ticket._id}`}
                    ticket={ticket}
                    onCommentAdded={refreshDetails}
                />
            </section>

            {/* Activity section */}
            <section
                hidden={activeTab !== "activity"}
                aria-label="Ticket activity"
            >
                <ActivityTimeline
                    key={`activity:${ticket._id}`}
                    activities={activities}
                    refreshing={refreshing}
                    error={activityError}
                    onRefresh={refreshDetails}
                />
            </section>

            {/* Feedback section */}
            <section
                hidden={activeTab !== "feedback"}
                aria-label="Ticket feedback"
            >
                <TicketFeedbackSection
                    key={`feedback:${ticket._id}`}
                    ticket={ticket}
                    onTicketUpdated={refreshDetails}
                />
            </section>

            {/* Synchronization information */}
            <footer className="flex flex-wrap items-center justify-between gap-2 px-1 py-2">

                <div className="flex items-center gap-2 text-[11px] font-medium">

                    <span
                        className={`h-1.5 w-1.5 shrink-0 rounded-full ${hasSyncError
                            ? "bg-amber-500"
                            : "bg-emerald-500"
                            }`}
                    />

                    <span
                        className={
                            hasSyncError
                                ? "text-amber-600 dark:text-amber-300"
                                : "text-emerald-600 dark:text-emerald-400"
                        }
                    >
                        {hasSyncError
                            ? "Synchronization needs attention"
                            : "Auto refresh enabled"}
                    </span>

                </div>

                <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">

                    <span>
                        Checks every{" "}
                        {POLLING_INTERVALS.TICKET_DETAILS / 1000}
                        {" "}seconds
                    </span>

                    <span className="inline-flex items-center gap-1.5">

                        <RefreshCw
                            size={12}
                            className={
                                refreshing
                                    ? "animate-spin"
                                    : ""
                            }
                        />

                        {refreshing
                            ? "Synchronizing..."
                            : `Last synced: ${formatDateTime(lastUpdated)}`}

                    </span>

                </div>

            </footer>

        </div>
    );
};

export default TicketDetails;
