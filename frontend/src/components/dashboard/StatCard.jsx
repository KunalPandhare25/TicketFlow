
const colorStyles = {
    violet: {
        icon: "bg-violet-100 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300",
    },
    blue: {
        icon: "bg-blue-100 text-blue-600 dark:bg-blue-500/15 dark:text-blue-300",
    },
    amber: {
        icon: "bg-amber-100 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300",
    },
    emerald: {
        icon: "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300",
    },
    rose: {
        icon: "bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300",
    },
    slate: {
        icon: "bg-slate-100 text-slate-600 dark:bg-slate-500/15 dark:text-slate-300",
    },
};

const StatCard = ({
    title,
    value = 0,
    description,
    icon: Icon,
    color = "violet",
}) => {
    const styles = colorStyles[color] || colorStyles.violet;

    return (
        <article className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-white/10 dark:bg-[#211932]">

            {/* Card icon */}
            {Icon && (
                <div
                    aria-hidden="true"
                    className={`mb-5 flex h-11 w-11 items-center justify-center rounded-xl ${styles.icon}`}
                >
                    <Icon size={22} strokeWidth={1.8} />
                </div>
            )}

            {/* Card title */}
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                {title}
            </p>

            {/* Card value */}
            <p className="mt-2 break-words font-display text-3xl font-bold tracking-tight text-[#171128] tabular-nums sm:text-4xl dark:text-white">
                {value}
            </p>

            {/* Card description */}
            {description && (
                <p className="mt-3 text-xs leading-5 text-slate-500 dark:text-slate-400">
                    {description}
                </p>
            )}

        </article>
    );
};

export default StatCard;
