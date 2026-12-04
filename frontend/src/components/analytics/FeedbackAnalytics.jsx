
import {
    Star,
    MessageSquare,
    Smile,
} from "lucide-react";

import AnalyticsCard from "./AnalyticsCard.jsx";

import {
    RATING_CHART_COLORS,
} from "../../config/analyticsConfig.js";

import {
    prepareRatingData,
    formatAnalyticsNumber,
    formatPercentage,
    calculatePercentage,
    toAnalyticsNumber,
} from "../../utils/analyticsUtils.js";

const FeedbackAnalytics = ({
    analytics,
    loading = false,
    error = "",
    onRetry,
}) => {
    const totalFeedback = toAnalyticsNumber(
        analytics?.totalFeedback
    );

    const averageRating = toAnalyticsNumber(
        analytics?.averageRating
    );

    const ratingData = prepareRatingData(
        analytics?.ratingDistribution
    ).reverse();

    return (
        <AnalyticsCard
            title="Customer feedback"
            description="Understand customer satisfaction and support quality."
            loading={loading}
            error={error}
            empty={!analytics || totalFeedback === 0}
            onRetry={onRetry}
        >
            {analytics ? (
                <div className="space-y-6">

                    {/* Average customer rating */}
                    <div className="rounded-2xl border border-amber-100 bg-amber-50/70 p-5 text-center dark:border-amber-500/15 dark:bg-amber-500/10">
                        <p className="text-xs font-medium text-amber-700 dark:text-amber-300">
                            Average customer rating
                        </p>

                        <div className="mt-2 flex items-baseline justify-center gap-1">
                            <p className="font-display text-5xl font-bold text-slate-900 dark:text-white">
                                {averageRating.toFixed(1)}
                            </p>

                            <span className="text-sm text-slate-400">
                                / 5
                            </span>
                        </div>

                        {/* Rating stars */}
                        <div className="mt-3 flex justify-center gap-1.5">
                            {[1, 2, 3, 4, 5].map((rating) => (
                                <Star
                                    key={rating}
                                    size={22}
                                    className={
                                        rating <= Math.round(averageRating)
                                            ? "fill-amber-400 text-amber-400"
                                            : "text-amber-200 dark:text-amber-500/20"
                                    }
                                />
                            ))}
                        </div>

                        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                            Based on{" "}
                            {formatAnalyticsNumber(totalFeedback)}
                            {" "}feedback submissions
                        </p>
                    </div>

                    {/* Feedback summary */}
                    <div className="grid grid-cols-2 gap-3">
                        <div className="rounded-xl border border-slate-100 p-4 dark:border-white/10">
                            <MessageSquare
                                size={20}
                                className="text-primary dark:text-violet-300"
                            />

                            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                                Total feedback
                            </p>

                            <p className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white">
                                {formatAnalyticsNumber(totalFeedback)}
                            </p>
                        </div>

                        <div className="rounded-xl border border-slate-100 p-4 dark:border-white/10">
                            <Smile
                                size={20}
                                className="text-emerald-500"
                            />

                            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                                CSAT score
                            </p>

                            <p className="mt-1 font-display text-2xl font-bold text-emerald-600 dark:text-emerald-300">
                                {formatPercentage(analytics.csatScore)}
                            </p>
                        </div>
                    </div>

                    {/* Rating distribution */}
                    <div className="space-y-4">
                        <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                            Rating distribution
                        </h4>

                        {ratingData.map((item) => {
                            const percentage = Math.min(
                                100,
                                calculatePercentage(
                                    item.count,
                                    totalFeedback
                                )
                            );

                            return (
                                <div
                                    key={item.rating}
                                    className="flex items-center gap-3"
                                >
                                    <div className="flex w-8 shrink-0 items-center gap-1">
                                        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                                            {item.rating}
                                        </span>

                                        <Star
                                            size={12}
                                            className="fill-amber-400 text-amber-400"
                                        />
                                    </div>

                                    <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
                                        <div
                                            className="h-full rounded-full transition-all"
                                            style={{
                                                width: `${percentage}%`,
                                                backgroundColor:
                                                    RATING_CHART_COLORS[item.rating],
                                            }}
                                        />
                                    </div>

                                    <span className="w-8 text-right text-xs font-semibold text-slate-700 dark:text-slate-300">
                                        {item.count}
                                    </span>

                                    <span className="w-12 text-right text-xs text-slate-400">
                                        {percentage.toFixed(1)}%
                                    </span>
                                </div>
                            );
                        })}
                    </div>

                    <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-500 dark:bg-white/5 dark:text-slate-400">
                        Satisfied customers:{" "}
                        {formatAnalyticsNumber(
                            analytics.satisfiedCustomers
                        )}
                    </p>

                </div>
            ) : null}
        </AnalyticsCard>
    );
};

export default FeedbackAnalytics;
