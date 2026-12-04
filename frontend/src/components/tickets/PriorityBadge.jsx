
import { Flag } from "lucide-react";

const priorityStyles = {
    Low: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
    Medium: "bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300",
    High: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
    Critical: "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
};

const PriorityBadge = ({ priority }) => {
    const styles =
        priorityStyles[priority] ||
        "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300";

    return (
        <span
            className={`inline-flex w-fit items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${styles}`}
        >
            <Flag
                size={12}
                strokeWidth={1.8}
                aria-hidden="true"
            />

            {priority || "Unknown"}
        </span>
    );
};

export default PriorityBadge;
