
import {
    Ticket,
    Clock3,
    CircleCheck,
    TriangleAlert,
    Inbox,
    Flag,
    UserRoundX,
    ChartNoAxesColumn,
} from "lucide-react";

import StatCard from "../../dashboard/StatCard.jsx";

const AdminDashboardStats = ({
    summary,
}) => {
    const formatCount = (value) =>
        value == null
            ? "—"
            : value.toLocaleString("en-IN");

    const statistics = [
        {
            title: "Total tickets",
            value: formatCount(
                summary?.totalTickets
            ),
            description: "All support requests",
            icon: Ticket,
            color: "violet",
        },
        {
            title: "Active tickets",
            value: formatCount(
                summary?.activeTickets
            ),
            description: summary
                ? `${summary.openTickets} open · ${summary.inProgressTickets} in progress`
                : "Information unavailable",
            icon: Clock3,
            color: "blue",
        },
        {
            title: "Completed tickets",
            value: formatCount(
                summary?.completedTickets
            ),
            description: "Resolved and closed tickets",
            icon: CircleCheck,
            color: "emerald",
        },
        {
            title: "Overdue tickets",
            value: formatCount(
                summary?.overdueTickets
            ),
            description: "Active SLA deadline breaches",
            icon: TriangleAlert,
            color: "rose",
        },
        {
            title: "Open tickets",
            value: formatCount(
                summary?.openTickets
            ),
            description: "Waiting for support",
            icon: Inbox,
            color: "blue",
        },
        {
            title: "Escalated tickets",
            value: formatCount(
                summary?.escalatedTickets
            ),
            description: "Recorded SLA escalations",
            icon: Flag,
            color: "amber",
        },
        {
            title: "Unassigned tickets",
            value: formatCount(
                summary?.unassignedActiveTickets
            ),
            description: "Active tickets without an agent",
            icon: UserRoundX,
            color: "slate",
        },
        {
            title: "Completion rate",
            value: summary
                ? `${summary.completionRate}%`
                : "—",
            description: "Completed across all tickets",
            icon: ChartNoAxesColumn,
            color: "violet",
        },
    ];

    return (
        <section aria-label="Administrator dashboard statistics">

            <div className="mb-4">
                <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                    Support overview
                </h2>

                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Key metrics across your support workspace.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-4 min-[400px]:grid-cols-2 xl:grid-cols-4">
                {statistics.map((statistic) => (
                    <StatCard
                        key={statistic.title}
                        {...statistic}
                    />
                ))}
            </div>

        </section>
    );
};

export default AdminDashboardStats;
