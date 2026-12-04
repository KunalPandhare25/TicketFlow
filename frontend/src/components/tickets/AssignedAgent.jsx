
import {
    Headset,
    UserRound,
    CircleCheck,
    ShieldCheck,
    MessageSquare,
    ArrowRight,
    LockKeyhole,
} from "lucide-react";

// Get agent initials
const getInitials = (name) => {
    if (typeof name !== "string") {
        return "";
    }

    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) =>
            part.charAt(0).toUpperCase()
        )
        .join("");
};

const AssignedAgent = ({
    ticket,
    onContact,
}) => {
    if (!ticket) {
        return null;
    }

    const agent = ticket.assignedTo;

    const isAssigned = Boolean(agent);
    const isClosed = ticket.status === "Closed";

    const agentName =
        agent?.name || "Support agent";

    const initials =
        getInitials(agent?.name);

    return (
        <section
            aria-labelledby="assigned-agent-heading"
            className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5 dark:border-white/10 dark:bg-[#211932]"
        >
            {/* Section heading */}
            <div className="flex items-center gap-3">

                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-primary dark:bg-violet-500/15 dark:text-violet-300">
                    <Headset size={19} strokeWidth={1.8} />
                </div>

                <div className="min-w-0">

                    <h3
                        id="assigned-agent-heading"
                        className="font-display text-base font-semibold text-slate-900 dark:text-white"
                    >
                        Assigned agent
                    </h3>

                    <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        Your support contact
                    </p>

                </div>

            </div>

            {/* Agent information */}
            <div className="mt-4 border-t border-slate-100 pt-4 dark:border-white/10">

                {isAssigned ? (
                    <div className="flex min-w-0 items-center gap-3">

                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-[#7545ee] to-[#6d28d9] font-display text-sm font-bold text-white shadow-sm">

                            {initials || (
                                <UserRound size={21} />
                            )}

                        </div>

                        <div className="min-w-0 flex-1">

                            <h4 className="wrap-break-word text-sm font-semibold text-slate-900 dark:text-white">
                                {agentName}
                            </h4>

                            <div className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">

                                <ShieldCheck
                                    size={13}
                                    className="shrink-0"
                                />

                                Support team

                            </div>

                        </div>

                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">

                            <CircleCheck size={12} />

                            Assigned

                        </span>

                    </div>
                ) : (
                    <div className="flex min-w-0 items-center gap-3">

                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-400 dark:bg-white/5 dark:text-slate-400">

                            <UserRound size={21} />

                        </div>

                        <div className="min-w-0">

                            <h4 className="text-sm font-semibold text-slate-800 dark:text-white">
                                Not assigned yet
                            </h4>

                            <p className="mt-1 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                                Waiting for support agent assignment.
                            </p>

                        </div>

                    </div>
                )}

            </div>

            {/* Conversation action */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-violet-50 px-3 py-3 dark:bg-violet-500/10">

                <div className="flex min-w-0 items-center gap-2">

                    {isClosed ? (
                        <LockKeyhole
                            size={15}
                            className="shrink-0 text-primary dark:text-violet-300"
                        />
                    ) : (
                        <MessageSquare
                            size={15}
                            className="shrink-0 text-primary dark:text-violet-300"
                        />
                    )}

                    <span className="text-xs font-medium text-violet-700 dark:text-violet-300">

                        {isClosed
                            ? "Conversation history"
                            : "Need assistance?"}

                    </span>

                </div>

                {onContact && (
                    <button
                        type="button"
                        onClick={onContact}
                        className="inline-flex min-h-8 items-center justify-center gap-2 rounded-lg bg-primary px-3 py-2 text-[11px] font-semibold text-white transition-colors hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                    >
                        {isClosed || !isAssigned
                            ? "View conversation"
                            : "Contact support"}

                        <ArrowRight size={13} />

                    </button>
                )}

            </div>

        </section>
    );
};

export default AssignedAgent;
