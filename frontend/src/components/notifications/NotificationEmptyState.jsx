
import { BellOff } from "lucide-react";

const NotificationEmptyState = ({
    title = "You're all caught up!",
    description = "New notifications will appear here when there is an update.",
}) => {
    return (
        <div className="flex flex-col items-center justify-center px-5 py-10 text-center">

            {/* Empty state icon */}
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-100 text-primary dark:bg-violet-500/15 dark:text-violet-300">
                <BellOff
                    size={28}
                    strokeWidth={1.6}
                    aria-hidden="true"
                />
            </div>

            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                {title}
            </h3>

            <p className="mt-2 max-w-60 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {description}
            </p>

        </div>
    );
};

export default NotificationEmptyState;
