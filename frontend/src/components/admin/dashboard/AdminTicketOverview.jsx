
import {
    ChartPie,
    Flag,
} from "lucide-react";

import {
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Tooltip,
} from "recharts";

import {
    calculatePercentage,
} from "../../../utils/adminUtils.js";

const PRIORITY_ORDER = [
    "Critical",
    "High",
    "Medium",
    "Low",
];

// Reusable section heading
const ChartHeading = ({
    icon: Icon,
    title,
    description,
}) => (
    <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-primary dark:bg-violet-500/15 dark:text-violet-300">
            <Icon size={20} />
        </div>

        <div>
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                {title}
            </h3>

            <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                {description}
            </p>
        </div>
    </div>
);

// Empty chart state
const EmptyChart = ({ message }) => (
    <div className="flex min-h-60 flex-col items-center justify-center gap-3 text-center">
        <ChartPie
            size={32}
            className="text-slate-300 dark:text-slate-600"
        />

        <p className="text-sm text-slate-500 dark:text-slate-400">
            {message}
        </p>
    </div>
);

// Custom chart tooltip
const DistributionTooltip = ({
    active,
    payload,
}) => {
    if (!active || !payload?.length) {
        return null;
    }

    const item = payload[0];

    return (
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-lg dark:border-white/10 dark:bg-[#211932]">
            <p className="text-xs font-semibold text-slate-800 dark:text-white">
                {item.name}
            </p>

            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {item.value} tickets
            </p>
        </div>
    );
};

const AdminTicketOverview = ({
    statusDistribution = [],
    priorityDistribution = [],
    available = true,
}) => {
    const statusTotal = statusDistribution.reduce(
        (total, item) => total + item.value,
        0
    );

    const priorityTotal = priorityDistribution.reduce(
        (total, item) => total + item.value,
        0
    );

    const chartData = statusDistribution.filter(
        (item) => item.value > 0
    );

    const orderedPriorities = PRIORITY_ORDER.map(
        (priority) => {
            const existing = priorityDistribution.find(
                (item) => item.name === priority
            );

            return existing || {
                name: priority,
                value: 0,
                color: "#94A3B8",
            };
        }
    );

    return (
        <div className="grid min-w-0 grid-cols-1 gap-6 xl:grid-cols-2">

            {/* Ticket status distribution */}
            <section className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#211932] sm:p-6">

                <ChartHeading
                    icon={ChartPie}
                    title="Ticket status"
                    description="Distribution across the support lifecycle."
                />

                {!available ? (
                    <EmptyChart message="Status data unavailable." />
                ) : statusTotal === 0 ? (
                    <EmptyChart message="No ticket status data to display." />
                ) : (
                    <div className="mt-6">

                        {/* Donut chart */}
                        <div className="relative h-56 w-full">
                            <ResponsiveContainer
                                width="100%"
                                height="100%"
                            >
                                <PieChart>
                                    <Pie
                                        data={chartData}
                                        dataKey="value"
                                        nameKey="name"
                                        cx="50%"
                                        cy="50%"
                                        innerRadius="66%"
                                        outerRadius="90%"
                                        paddingAngle={
                                            chartData.length > 1
                                                ? 3
                                                : 0
                                        }
                                        stroke="none"
                                        isAnimationActive={false}
                                    >
                                        {chartData.map(
                                            (item) => (
                                                <Cell
                                                    key={item.name}
                                                    fill={item.color}
                                                />
                                            )
                                        )}
                                    </Pie>

                                    <Tooltip
                                        content={
                                            <DistributionTooltip />
                                        }
                                    />
                                </PieChart>
                            </ResponsiveContainer>

                            {/* Donut center */}
                            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                                <p className="font-display text-3xl font-bold text-slate-900 dark:text-white">
                                    {statusTotal.toLocaleString("en-IN")}
                                </p>

                                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                    Total tickets
                                </p>
                            </div>
                        </div>

                        {/* Status legend */}
                        <div className="mt-5 grid grid-cols-1 gap-3 min-[400px]:grid-cols-2">
                            {statusDistribution.map(
                                (item) => (
                                    <div
                                        key={item.name}
                                        className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-3 dark:bg-white/5"
                                    >
                                        <span
                                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                                            style={{
                                                backgroundColor: item.color,
                                            }}
                                        />

                                        <span className="min-w-0 flex-1 text-xs text-slate-600 dark:text-slate-300">
                                            {item.name}
                                        </span>

                                        <span className="text-sm font-semibold text-slate-900 dark:text-white">
                                            {item.value}
                                        </span>
                                    </div>
                                )
                            )}
                        </div>
                    </div>
                )}

            </section>

            {/* Ticket priority distribution */}
            <section className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#211932] sm:p-6">

                <ChartHeading
                    icon={Flag}
                    title="Priority distribution"
                    description="Support requests grouped by urgency."
                />

                {!available ? (
                    <EmptyChart message="Priority data unavailable." />
                ) : priorityTotal === 0 ? (
                    <EmptyChart message="No priority data to display." />
                ) : (
                    <div className="mt-8 space-y-7">

                        {orderedPriorities.map(
                            (item) => {
                                const percentage =
                                    calculatePercentage(
                                        item.value,
                                        priorityTotal
                                    );

                                return (
                                    <div key={item.name}>

                                        <div className="mb-3 flex items-center justify-between gap-3">
                                            <div className="flex items-center gap-2">
                                                <span
                                                    className="h-2.5 w-2.5 rounded-full"
                                                    style={{
                                                        backgroundColor: item.color,
                                                    }}
                                                />

                                                <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                                                    {item.name}
                                                </p>
                                            </div>

                                            <div className="flex items-center gap-3">
                                                <span className="text-sm font-semibold text-slate-900 dark:text-white">
                                                    {item.value}
                                                </span>

                                                <span className="min-w-9 text-right text-xs text-slate-500 dark:text-slate-400">
                                                    {percentage}%
                                                </span>
                                            </div>
                                        </div>

                                        <div
                                            role="progressbar"
                                            aria-label={`${item.name} priority share`}
                                            aria-valuemin={0}
                                            aria-valuemax={100}
                                            aria-valuenow={percentage}
                                            className="h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10"
                                        >
                                            <div
                                                className="h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none"
                                                style={{
                                                    width: `${percentage}%`,
                                                    backgroundColor: item.color,
                                                }}
                                            />
                                        </div>

                                    </div>
                                );
                            }
                        )}

                    </div>
                )}

            </section>

        </div>
    );
};

export default AdminTicketOverview;
