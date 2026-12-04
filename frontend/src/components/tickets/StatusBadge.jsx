
const statusStyles = {
    Open: {
        badge: "bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300",
        dot: "bg-blue-500",
    },
    "In Progress": {
        badge: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
        dot: "bg-amber-500",
    },
    Resolved: {
        badge: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
        dot: "bg-emerald-500",
    },
    Closed: {
        badge: "bg-slate-100 text-slate-600 dark:bg-slate-500/15 dark:text-slate-300",
        dot: "bg-slate-400",
    },
};

const StatusBadge = ({ status }) => {
    const styles = statusStyles[status] || {
        badge: "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300",
        dot: "bg-slate-400",
    };

    return (
        <span
            className={`inline-flex w-fit items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${styles.badge}`}
        >
            <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 shrink-0 rounded-full ${styles.dot}`}
            />

            {status || "Unknown"}
        </span>
    );
};

export default StatusBadge;
