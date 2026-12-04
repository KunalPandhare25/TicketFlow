
import {
    Ticket,
    Inbox,
    Clock3,
    CircleCheck,
} from "lucide-react";

import StatCard from "./StatCard.jsx";

const DashboardStats = ({ stats }) => {
    const completionRate = Math.min(
        100,
        Math.max(0, stats.completionRate || 0)
    );

    // Statistics card configuration
    const cards = [
        {
            title: "Total tickets",
            value: stats.totalTickets,
            description: "All support requests",
            icon: Ticket,
            color: "violet",
        },
        {
            title: "Open tickets",
            value: stats.openTickets,
            description: "Awaiting support",
            icon: Inbox,
            color: "blue",
        },
        {
            title: "In progress",
            value: stats.inProgressTickets,
            description: "Currently being handled",
            icon: Clock3,
            color: "amber",
        },
        {
            title: "Completed",
            value: stats.completedTickets,
            description: "Resolved and closed",
            icon: CircleCheck,
            color: "emerald",
        },
    ];

    return (
        <section
            aria-labelledby="ticket-overview-heading"
            className="space-y-4"
        >

            {/* Section heading */}
            <div className="flex items-center justify-between gap-3">

                <h2
                    id="ticket-overview-heading"
                    className="font-display text-lg font-semibold text-slate-900 dark:text-white"
                >
                    Ticket overview
                </h2>

                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    All time
                </span>

            </div>

            {/* Statistics grid */}
            <div className="grid grid-cols-1 gap-4 min-[400px]:grid-cols-2 xl:grid-cols-4">

                {cards.map((card) => (
                    <StatCard
                        key={card.title}
                        {...card}
                    />
                ))}

            </div>

            {/* Completion rate */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#211932]">

                <div className="flex items-center justify-between gap-4">

                    <div>
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                            Completion rate
                        </h3>

                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            {stats.completedTickets} of{" "}
                            {stats.totalTickets} tickets completed
                        </p>
                    </div>

                    <p className="font-display text-2xl font-bold text-primary tabular-nums dark:text-violet-300">
                        {completionRate}%
                    </p>

                </div>

                <div
                    role="progressbar"
                    aria-label="Ticket completion rate"
                    aria-valuenow={completionRate}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    className="mt-4 h-2 overflow-hidden rounded-full bg-violet-100 dark:bg-violet-500/15"
                >
                    <div
                        className="h-full rounded-full bg-linear-to-r from-[#7545ee] to-[#8b5cf6] transition-all duration-500 motion-reduce:transition-none"
                        style={{
                            width: `${completionRate}%`,
                        }}
                    />
                </div>

            </div>

        </section>
    );
};

export default DashboardStats;
