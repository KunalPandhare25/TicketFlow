
import { useState, useId } from "react";
import { Star } from "lucide-react";

import {
    RATING_OPTIONS,
} from "../../config/feedbackConfig.js";

const StarRating = ({
    value = 0,
    onChange,
    disabled = false,
    readOnly = false,
    size = 30,
}) => {
    const [hoverRating, setHoverRating] = useState(0);

    const groupName = useId();

    const interactive =
        !readOnly &&
        typeof onChange === "function";

    const displayRating =
        interactive && !disabled && hoverRating
            ? hoverRating
            : value;

    if (!interactive) {
        return (
            <div
                role="img"
                aria-label={`${value} out of 5 stars`}
                className="inline-flex items-center gap-1"
            >
                {RATING_OPTIONS.map(({ value: rating }) => (
                    <Star
                        key={rating}
                        size={size}
                        aria-hidden="true"
                        className={
                            rating <= value
                                ? "fill-amber-400 text-amber-400"
                                : "text-slate-300 dark:text-white/15"
                        }
                    />
                ))}
            </div>
        );
    }

    return (
        <fieldset
            disabled={disabled}
            onMouseLeave={() => setHoverRating(0)}
            className="flex flex-wrap items-center gap-2"
        >
            <legend className="sr-only">
                Select your support experience rating
            </legend>

            {RATING_OPTIONS.map((option) => (
                <label
                    key={option.value}
                    onMouseEnter={() => {
                        if (!disabled) {
                            setHoverRating(option.value);
                        }
                    }}
                    className={`relative rounded-lg p-1 transition-transform ${
                        disabled
                            ? "cursor-not-allowed opacity-60"
                            : "cursor-pointer hover:scale-110"
                    }`}
                >
                    <input
                        type="radio"
                        name={groupName}
                        value={option.value}
                        checked={Number(value) === option.value}
                        onChange={() => {
                            onChange(option.value);
                            setHoverRating(0);
                        }}
                        className="peer sr-only"
                    />

                    <span className="sr-only">
                        {option.value} stars — {option.label}
                    </span>

                    <Star
                        size={size}
                        strokeWidth={1.6}
                        aria-hidden="true"
                        className={`rounded transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-primary ${
                            option.value <= displayRating
                                ? "fill-amber-400 text-amber-400"
                                : "text-slate-300 dark:text-white/20"
                        }`}
                    />
                </label>
            ))}
        </fieldset>
    );
};

export default StarRating;
