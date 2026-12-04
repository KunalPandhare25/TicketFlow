
import {
    PieChart,
    Pie,
    Cell,
    ResponsiveContainer,
    Tooltip,
} from "recharts";

import { ChartPie } from "lucide-react";

// Custom chart tooltip
const StatusTooltip = ({ active, payload, total }) => {
    if (!active || !payload?.length) {
        return null;
    }

    const item = payload[0].payload;

    const percentage =
        total > 0
            ? Math.round((item.value / total) * 100)
            : 0;

    return (
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-lg dark:border-white/10 dark:bg-[#110d24]">
            <div className="flex items-center gap-2">
                <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: item.color }}
                />

                <p className="text-sm font-semibold text-slate-800 dark:text-white">
                    {item.name}
                </p>
            </div>

            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                {item.value} tickets ({percentage}%)
            </p>
        </div>
    );
};

const TicketStatusChart = ({ data = [] }) => {
    // Calculate total tickets
    const total = data.reduce(
        (sum, item) => sum + item.value,
        0
    );

    // Exclude zero-value chart segments
    const chartData = data.filter(
        (item) => item.value > 0
    );

    return (
        <section
            aria-labelledby="ticket-distribution-heading"
            className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6 dark:border-white/10 dark:bg-[#211932]"
        >
            {/* Section heading */}
            <div className="flex items-start justify-between gap-3">
                <div>
                    <h2
                        id="ticket-distribution-heading"
                        className="font-display text-lg font-semibold text-slate-900 dark:text-white"
                    >
                        Ticket distribution
                    </h2>

                    <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                        Breakdown of your support requests
                    </p>
                </div>

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-primary dark:bg-violet-500/15 dark:text-violet-300">
                    <ChartPie size={20} />
                </div>
            </div>

            {/* Doughnut chart */}
            <div className="relative mx-auto mt-5 h-60 w-full max-w-80">

                {total > 0 ? (
                    <ResponsiveContainer
                        width="100%"
                        height="100%"
                        minWidth={0}
                    >
                        <PieChart>
                            <Pie
                                data={chartData}
                                dataKey="value"
                                nameKey="name"
                                cx="50%"
                                cy="50%"
                                innerRadius="61%"
                                outerRadius="85%"
                                paddingAngle={
                                    chartData.length > 1 ? 4 : 0
                                }
                                cornerRadius={5}
                                stroke="none"
                                startAngle={90}
                                endAngle={-270}
                                animationDuration={500}
                            >
                                {chartData.map((item) => (
                                    <Cell
                                        key={item.name}
                                        fill={item.color}
                                    />
                                ))}
                            </Pie>

                            <Tooltip
                                content={
                                    <StatusTooltip total={total} />
                                }
                            />
                        </PieChart>
                    </ResponsiveContainer>
                ) : (
                    <div className="flex h-full items-center justify-center">
                        <div
                            aria-hidden="true"
                            className="h-48 w-48 rounded-full border-28 border-slate-100 dark:border-white/5"
                        />
                    </div>
                )}

                {/* Centre statistics */}
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <p className="font-display text-4xl font-bold tracking-tight text-[#171128] tabular-nums dark:text-white">
                        {total}
                    </p>

                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        Total tickets
                    </p>
                </div>
            </div>

            {/* Chart legend */}
            <div className="mt-4 space-y-3">
                {data.map((item) => {
                    const percentage =
                        total > 0
                            ? Math.round(
                                (item.value / total) * 100
                            )
                            : 0;

                    return (
                        <div
                            key={item.name}
                            className="flex items-center justify-between gap-3"
                        >
                            <div className="flex min-w-0 items-center gap-2.5">
                                <span
                                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                                    style={{
                                        backgroundColor: item.color,
                                    }}
                                />

                                <span className="text-sm text-slate-600 dark:text-slate-300">
                                    {item.name}
                                </span>
                            </div>

                            <div className="flex shrink-0 items-center gap-4">
                                <span className="text-sm font-semibold text-slate-800 tabular-nums dark:text-white">
                                    {item.value}
                                </span>

                                <span className="w-10 text-right text-xs text-slate-500 tabular-nums dark:text-slate-400">
                                    {percentage}%
                                </span>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Empty state */}
            {total === 0 && (
                <p className="mt-5 border-t border-slate-100 pt-4 text-center text-xs leading-5 text-slate-500 dark:border-white/10 dark:text-slate-400">
                    Your ticket distribution will appear once
                    you create support requests.
                </p>
            )}
        </section>
    );
};

export default TicketStatusChart;
