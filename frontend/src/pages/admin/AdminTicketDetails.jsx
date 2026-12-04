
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
    UserRound,
    Mail,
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

import AdminTicketActions from "../../components/admin/tickets/AdminTicketActions.jsx";
import TicketFeedbackSection from "../../components/feedback/TicketFeedbackSection.jsx";

import {
    getTicketCreatorName,
} from "../../utils/adminUtils.js";

import {
    formatDateTime,
} from "../../utils/dateUtils.js";

const tabs = [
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

const AdminTicketDetails = () => {
    const { id } = useParams();

    const navigate = useNavigate();

    const [activeTab, setActiveTab] = useState("overview");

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

    const handleBack = () => {
        navigate("/admin/tickets");
    };

    // Initial loading state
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
                    Loading ticket details...
                </p>
            </div>
        );
    }

    // Initial error state
    if (error || !ticket) {
        return (
            <section className="flex min-h-80 flex-col items-center justify-center rounded-2xl border border-rose-200 bg-white p-6 text-center dark:border-rose-500/20 dark:bg-[#211932]">

                <CircleAlert
                    size={34}
                    className="text-rose-500"
                />

                <h2 className="mt-4 font-display text-xl font-semibold text-slate-900 dark:text-white">
                    Unable to load ticket
                </h2>

                <p className="mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
                    {error || "Ticket information is unavailable."}
                </p>

                <div className="mt-5 flex flex-wrap justify-center gap-3">

                    <button
                        type="button"
                        onClick={handleBack}
                        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 dark:border-white/10 dark:text-slate-300"
                    >
                        <ArrowLeft size={16} />
                        Back to all tickets
                    </button>

                    <button
                        type="button"
                        onClick={refreshDetails}
                        disabled={refreshing}
                        className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark disabled:opacity-50"
                    >
                        <RefreshCw
                            size={16}
                            className={
                                refreshing ? "animate-spin" : ""
                            }
                        />

                        Try again
                    </button>

                </div>
            </section>
        );
    }

    const creatorName = getTicketCreatorName(ticket);

    const creatorEmail =
        ticket.createdBy?.email || "Email unavailable";

    const creatorInitials = creatorName
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((word) => word.charAt(0))
        .join("")
        .toUpperCase();

    return (
        <div className="mx-auto min-w-0 max-w-[1600px] space-y-5 pb-4">

            {/* Page navigation */}
            <div className="flex flex-wrap items-center justify-between gap-3">

                <button
                    type="button"
                    onClick={handleBack}
                    className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition-colors hover:text-primary dark:text-slate-400 dark:hover:text-violet-300"
                >
                    <ArrowLeft size={17} />
                    All tickets
                </button>

                <button
                    type="button"
                    onClick={refreshDetails}
                    disabled={refreshing}
                    aria-busy={refreshing}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:border-violet-300 hover:text-primary disabled:opacity-50 dark:border-white/10 dark:bg-[#211932] dark:text-slate-300"
                >
                    <RefreshCw
                        size={15}
                        className={
                            refreshing ? "animate-spin" : ""
                        }
                    />

                    {refreshing ? "Refreshing..." : "Refresh"}
                </button>

            </div>

            {/* Refresh warning */}
            {refreshError && (
                <div
                    role="alert"
                    className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3 dark:border-amber-500/20 dark:bg-amber-500/10"
                >
                    <TriangleAlert
                        size={18}
                        className="shrink-0 text-amber-600 dark:text-amber-300"
                    />

                    <div>
                        <p className="text-xs font-semibold text-amber-700 dark:text-amber-300">
                            Unable to refresh ticket
                        </p>

                        <p className="mt-1 text-xs text-amber-600 dark:text-amber-400">
                            {refreshError}. Showing previously loaded data.
                        </p>
                    </div>
                </div>
            )}

            {/* Ticket identity */}
            <TicketHeader ticket={ticket} />


            {/* Ticket progress and SLA */}
            <div className="@container min-w-0">

                <div className="grid min-w-0 grid-cols-1 items-start gap-4 @min-[900px]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">

                    <TicketStatusTracker
                        status={ticket.status}
                        reopenCount={ticket.reopenCount || 0}
                    />

                    <SLACountdown ticket={ticket} />

                </div>

            </div>


            {/* Workspace navigation */}
            <nav
                aria-label="Ticket details sections"
                className="overflow-x-auto rounded-xl border border-slate-200 bg-white p-1.5 dark:border-white/10 dark:bg-[#211932]"
            >
                <div className="flex min-w-max items-center gap-1">

                    {tabs.map((tab) => {
                        const Icon = tab.icon;

                        const selected =
                            activeTab === tab.id;

                        return (
                            <button
                                key={tab.id}
                                type="button"
                                aria-pressed={selected}
                                onClick={() =>
                                    setActiveTab(tab.id)
                                }
                                className={`inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${selected
                                        ? "bg-primary text-white shadow-sm"
                                        : "text-slate-500 hover:bg-slate-50 hover:text-primary dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-violet-300"
                                    }`}
                            >
                                <Icon size={17} />

                                {tab.label}

                                {tab.id === "activity" &&
                                    Array.isArray(activities) &&
                                    activities.length > 0 && (
                                        <span
                                            className={`rounded-md px-1.5 py-0.5 text-[10px] ${selected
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

            {/* Overview workspace */}
            <section
                hidden={activeTab !== "overview"}
                aria-label="Ticket overview"
            >
                <div className="grid min-w-0 grid-cols-1 items-start gap-5">

                    <div className="min-w-0 space-y-5">

                        <TicketInformation ticket={ticket} />

                        {/* Compact requester card */}
                        <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-[#211932]">

                            <div className="mb-4 flex items-center gap-2">

                                <UserRound
                                    size={18}
                                    className="text-primary dark:text-violet-300"
                                />

                                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                                    Ticket requester
                                </h3>

                            </div>

                            <div className="flex min-w-0 items-center gap-3">

                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-100 font-display text-sm font-bold text-primary dark:bg-violet-500/15 dark:text-violet-300">
                                    {creatorInitials || "U"}
                                </div>

                                <div className="min-w-0 flex-1">

                                    <p className="wrap-break-word text-sm font-semibold text-slate-800 dark:text-white">
                                        {creatorName}
                                    </p>

                                    <div className="mt-1 flex min-w-0 items-center gap-2 text-xs text-slate-500 dark:text-slate-400">

                                        <Mail
                                            size={13}
                                            className="shrink-0"
                                        />

                                        <span className="min-w-0 wrap-break-word">
                                            {creatorEmail}
                                        </span>

                                    </div>
                                </div>

                            </div>

                        </section>

                    </div>

                    {/* Administrator actions */}
                    <div className="min-w-0">

                        <AdminTicketActions
                            key={`${ticket._id}:${ticket.reopenCount || 0}`}
                            ticket={ticket}
                            onUpdated={refreshDetails}
                            refreshing={refreshing}
                        />

                    </div>

                </div>
            </section>

            {/* Conversation workspace */}
            <section
                hidden={activeTab !== "comments"}
                aria-label="Ticket comments"
            >
                <TicketComments
                    key={`comments:${ticket._id}`}
                    ticket={ticket}
                    onCommentAdded={refreshDetails}
                />
            </section>

            {/* Activity workspace */}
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

            {/* Feedback workspace */}
            <section
                hidden={activeTab !== "feedback"}
                aria-label="Customer feedback"
            >
                <TicketFeedbackSection
                    key={ticket._id}
                    ticket={ticket}
                    onTicketUpdated={refreshDetails}
                />
            </section>

            {/* Synchronization information */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-1 py-2">

                <div className="flex items-center gap-2 text-[11px]">

                    <span
                        className={`h-1.5 w-1.5 rounded-full ${refreshError || activityError
                                ? "bg-amber-500"
                                : "bg-emerald-500"
                            }`}
                    />

                    <span className="text-slate-500 dark:text-slate-400">
                        {refreshError || activityError
                            ? "Ticket data needs attention"
                            : "Ticket information synchronized"}
                    </span>

                </div>

                <span className="text-[11px] text-slate-400">
                    {refreshing
                        ? "Synchronizing..."
                        : `Last updated: ${formatDateTime(lastUpdated)}`}
                </span>

            </div>

        </div>
    );
};

export default AdminTicketDetails;
