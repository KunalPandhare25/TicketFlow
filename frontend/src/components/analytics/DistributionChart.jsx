
import {
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
} from "recharts";

import AnalyticsCard from "./AnalyticsCard.jsx";

import {
    prepareDistributionData,
    formatAnalyticsNumber,
    calculatePercentage,
} from "../../utils/analyticsUtils.js";

const tooltipStyle = {
    backgroundColor: "#211932",
    border: "1px solid #493B60",
    borderRadius: "12px",
    color: "#FFFFFF",
    fontSize: "12px",
};

const DistributionChart = ({
    title,
    description,
    distribution,
    colors,
    variant = "donut",
    loading = false,
    error = "",
    onRetry,
}) => {
    const data = prepareDistributionData(
        distribution,
        colors
    );

    const total = data.reduce(
        (sum, item) => sum + item.count,
        0
    );

    return (
        <AnalyticsCard
            title={title}
            description={description}
            loading={loading}
            error={error}
            empty={total === 0}
            onRetry={onRetry}
        >
            {Array.isArray(distribution) ? (
                <>
                    {/* Chart */}
                    <div className="relative h-64 min-w-0">

                        {variant === "donut" ? (
                            <>
                                <ResponsiveContainer
                                    width="100%"
                                    height="100%"
                                >
                                    <PieChart>
                                        <Pie
                                            data={data}
                                            dataKey="count"
                                            nameKey="name"
                                            innerRadius="58%"
                                            outerRadius="82%"
                                            paddingAngle={3}
                                            stroke="none"
                                            isAnimationActive={false}
                                        >
                                            {data.map((item) => (
                                                <Cell
                                                    key={item.name}
                                                    fill={item.fill}
                                                />
                                            ))}
                                        </Pie>

                                        <Tooltip
                                            contentStyle={tooltipStyle}
                                            itemStyle={{ color: "#FFFFFF" }}
                                            formatter={(value) => [
                                                formatAnalyticsNumber(value),
                                                "Tickets",
                                            ]}
                                        />
                                    </PieChart>
                                </ResponsiveContainer>

                                {/* Donut centre */}
                                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                                    <p className="font-display text-3xl font-bold text-slate-900 dark:text-white">
                                        {formatAnalyticsNumber(total)}
                                    </p>

                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                        Total tickets
                                    </p>
                                </div>
                            </>
                        ) : (
                            <ResponsiveContainer
                                width="100%"
                                height="100%"
                            >
                                <BarChart
                                    data={data}
                                    layout="vertical"
                                    margin={{
                                        left: 0,
                                        right: 20,
                                    }}
                                >
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        stroke="#94A3B8"
                                        strokeOpacity={0.15}
                                        horizontal={false}
                                    />

                                    <XAxis
                                        type="number"
                                        allowDecimals={false}
                                        tick={{ fontSize: 11 }}
                                        stroke="#94A3B8"
                                    />

                                    <YAxis
                                        type="category"
                                        dataKey="name"
                                        width={105}
                                        tick={{ fontSize: 11 }}
                                        stroke="#94A3B8"
                                        axisLine={false}
                                        tickLine={false}
                                    />

                                    <Tooltip
                                        contentStyle={tooltipStyle}
                                        itemStyle={{ color: "#FFFFFF" }}
                                        cursor={{
                                            fill: "#94A3B8",
                                            opacity: 0.1,
                                        }}
                                    />

                                    <Bar
                                        dataKey="count"
                                        name="Tickets"
                                        radius={[0, 6, 6, 0]}
                                        barSize={20}
                                        isAnimationActive={false}
                                    >
                                        {data.map((item) => (
                                            <Cell
                                                key={item.name}
                                                fill={item.fill}
                                            />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        )}

                    </div>

                    {/* Distribution breakdown */}
                    <div className="mt-5 space-y-3">
                        {data.map((item) => (
                            <div
                                key={item.name}
                                className="flex items-center justify-between gap-3"
                            >
                                <div className="flex min-w-0 items-center gap-2">
                                    <span
                                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                                        style={{
                                            backgroundColor: item.fill,
                                        }}
                                    />

                                    <span className="text-xs text-slate-600 dark:text-slate-300">
                                        {item.name}
                                    </span>
                                </div>

                                <div className="flex items-center gap-3">
                                    <span className="text-xs font-semibold text-slate-900 dark:text-white">
                                        {formatAnalyticsNumber(item.count)}
                                    </span>

                                    <span className="w-12 text-right text-xs text-slate-400">
                                        {calculatePercentage(
                                            item.count,
                                            total
                                        ).toFixed(1)}%
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            ) : null}
        </AnalyticsCard>
    );
};

export default DistributionChart;
