
import { UserRound } from "lucide-react";

import AnalyticsCard from "./AnalyticsCard.jsx";

import {
    formatAnalyticsNumber,
    formatPercentage,
    toAnalyticsNumber,
} from "../../utils/analyticsUtils.js";

const AgentPerformance = ({
    agents,
    loading = false,
    error = "",
    onRetry,
}) => {
    const records = Array.isArray(agents)
        ? [...agents].sort(
            (a, b) =>
                toAnalyticsNumber(b.totalAssigned) -
                toAnalyticsNumber(a.totalAssigned)
        )
        : [];

    return (
        <AnalyticsCard
            title="Agent performance"
            description="Track assigned workload and ticket completion."
            loading={loading}
            error={error}
            empty={records.length === 0}
            onRetry={onRetry}
        >
            {Array.isArray(agents) ? (
                <div className="overflow-x-auto">
                    <table className="w-full min-w-180 text-left">

                        <thead>
                            <tr className="border-b border-slate-100 text-xs text-slate-500 dark:border-white/10 dark:text-slate-400">
                                <th scope="col" className="px-3 py-4 font-semibold">
                                    Agent
                                </th>

                                <th scope="col" className="px-3 py-4 font-semibold">
                                    Assigned
                                </th>

                                <th scope="col" className="px-3 py-4 font-semibold">
                                    Active
                                </th>

                                <th scope="col" className="px-3 py-4 font-semibold">
                                    Completed
                                </th>

                                <th scope="col" className="px-3 py-4 font-semibold">
                                    Escalated
                                </th>

                                <th scope="col" className="px-3 py-4 font-semibold">
                                    Completion rate
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            {records.map((agent) => {
                                const completionRate = Math.min(
                                    100,
                                    Math.max(
                                        0,
                                        toAnalyticsNumber(
                                            agent.completionRate
                                        )
                                    )
                                );

                                return (
                                    <tr
                                        key={agent.agentId}
                                        className="border-b border-slate-100 last:border-0 hover:bg-slate-50 dark:border-white/5 dark:hover:bg-white/5"
                                    >
                                        {/* Agent information */}
                                        <td className="px-3 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-primary dark:bg-violet-500/15 dark:text-violet-300">
                                                    <UserRound size={17} />
                                                </div>

                                                <span className="text-sm font-semibold text-slate-900 dark:text-white">
                                                    {agent.name || "Support agent"}
                                                </span>
                                            </div>
                                        </td>

                                        <td className="px-3 py-4 text-sm text-slate-600 dark:text-slate-300">
                                            {formatAnalyticsNumber(
                                                agent.totalAssigned
                                            )}
                                        </td>

                                        <td className="px-3 py-4 text-sm font-medium text-blue-600 dark:text-blue-300">
                                            {formatAnalyticsNumber(
                                                agent.activeTickets
                                            )}
                                        </td>

                                        <td className="px-3 py-4 text-sm font-medium text-emerald-600 dark:text-emerald-300">
                                            {formatAnalyticsNumber(
                                                agent.completedTickets
                                            )}
                                        </td>

                                        <td className="px-3 py-4 text-sm font-medium text-rose-600 dark:text-rose-300">
                                            {formatAnalyticsNumber(
                                                agent.escalatedTickets
                                            )}
                                        </td>

                                        {/* Completion rate */}
                                        <td className="px-3 py-4">
                                            <div className="flex min-w-32 items-center gap-3">
                                                <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
                                                    <div
                                                        className="h-full rounded-full bg-primary"
                                                        style={{
                                                            width: `${completionRate}%`,
                                                        }}
                                                    />
                                                </div>

                                                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                                                    {formatPercentage(
                                                        agent.completionRate
                                                    )}
                                                </span>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>

                    </table>
                </div>
            ) : null}
        </AnalyticsCard>
    );
};

export default AgentPerformance;
