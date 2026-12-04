
import {
    ResponsiveContainer,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
} from "recharts";

import AnalyticsCard from "./AnalyticsCard.jsx";

import {
    ANALYTICS_DATE_RANGES,
    TREND_CHART_COLORS,
} from "../../config/analyticsConfig.js";

import {
    prepareTrendData,
    formatAnalyticsNumber,
} from "../../utils/analyticsUtils.js";

const TicketTrendsChart = ({
    analytics,
    days,
    onDateRangeChange,
    loading = false,
    refreshing = false,
    error = "",
    onRetry,
}) => {
    const data = prepareTrendData(
        analytics?.trends
    );

    const totalCreated = data.reduce(
        (sum, item) => sum + item.created,
        0
    );

    const totalResolved = data.reduce(
        (sum, item) => sum + item.resolved,
        0
    );

    return (
        <AnalyticsCard
            title="Ticket activity trends"
            description="Compare ticket creation and resolution activity."
            loading={loading}
            error={error}
            empty={data.length === 0}
            onRetry={onRetry}
            action={
                <select
                    aria-label="Ticket trend date range"
                    value={days}
                    disabled={loading || refreshing}
                    onChange={(event) =>
                        onDateRangeChange(
                            Number(event.target.value)
                        )
                    }
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 outline-none focus:border-primary disabled:opacity-50 dark:border-white/10 dark:bg-[#151020] dark:text-slate-300"
                >
                    {ANALYTICS_DATE_RANGES.map((range) => (
                        <option
                            key={range.value}
                            value={range.value}
                        >
                            {range.label}
                        </option>
                    ))}
                </select>
            }
        >
            {analytics ? (
                <>
                    {/* Period statistics */}
                    <div className="mb-6 flex flex-wrap gap-6">
                        <div>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Tickets created
                            </p>

                            <p className="mt-1 font-display text-2xl font-bold text-primary dark:text-violet-300">
                                {formatAnalyticsNumber(totalCreated)}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Tickets resolved
                            </p>

                            <p className="mt-1 font-display text-2xl font-bold text-emerald-600 dark:text-emerald-300">
                                {formatAnalyticsNumber(totalResolved)}
                            </p>
                        </div>
                    </div>

                    {/* Ticket trend chart */}
                    <div className="h-72 min-w-0 sm:h-80">
                        <ResponsiveContainer
                            width="100%"
                            height="100%"
                        >
                            <AreaChart
                                data={data}
                                margin={{
                                    top: 10,
                                    right: 15,
                                    left: -15,
                                    bottom: 5,
                                }}
                            >
                                <defs>
                                    <linearGradient
                                        id="createdGradient"
                                        x1="0"
                                        y1="0"
                                        x2="0"
                                        y2="1"
                                    >
                                        <stop
                                            offset="0%"
                                            stopColor={TREND_CHART_COLORS.created}
                                            stopOpacity={0.35}
                                        />

                                        <stop
                                            offset="100%"
                                            stopColor={TREND_CHART_COLORS.created}
                                            stopOpacity={0}
                                        />
                                    </linearGradient>

                                    <linearGradient
                                        id="resolvedGradient"
                                        x1="0"
                                        y1="0"
                                        x2="0"
                                        y2="1"
                                    >
                                        <stop
                                            offset="0%"
                                            stopColor={TREND_CHART_COLORS.resolved}
                                            stopOpacity={0.25}
                                        />

                                        <stop
                                            offset="100%"
                                            stopColor={TREND_CHART_COLORS.resolved}
                                            stopOpacity={0}
                                        />
                                    </linearGradient>
                                </defs>

                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    stroke="#94A3B8"
                                    strokeOpacity={0.15}
                                    vertical={false}
                                />

                                <XAxis
                                    dataKey="label"
                                    tick={{ fontSize: 11 }}
                                    stroke="#94A3B8"
                                    tickLine={false}
                                    minTickGap={25}
                                />

                                <YAxis
                                    allowDecimals={false}
                                    tick={{ fontSize: 11 }}
                                    stroke="#94A3B8"
                                    axisLine={false}
                                    tickLine={false}
                                />

                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: "#211932",
                                        border: "1px solid #493B60",
                                        borderRadius: "12px",
                                        fontSize: "12px",
                                    }}
                                    labelStyle={{
                                        color: "#FFFFFF",
                                    }}
                                />

                                <Legend
                                    wrapperStyle={{
                                        fontSize: "12px",
                                    }}
                                />

                                <Area
                                    type="monotone"
                                    dataKey="created"
                                    name="Created"
                                    stroke={TREND_CHART_COLORS.created}
                                    fill="url(#createdGradient)"
                                    strokeWidth={2.5}
                                    isAnimationActive={false}
                                />

                                <Area
                                    type="monotone"
                                    dataKey="resolved"
                                    name="Resolved"
                                    stroke={TREND_CHART_COLORS.resolved}
                                    fill="url(#resolvedGradient)"
                                    strokeWidth={2.5}
                                    isAnimationActive={false}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>

                    <p className="mt-3 text-xs text-slate-400">
                        Reporting timezone: {analytics.timezone || "UTC"}
                    </p>
                </>
            ) : null}
        </AnalyticsCard>
    );
};

export default TicketTrendsChart;
