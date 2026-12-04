
import { useLocation } from "react-router-dom";

import {
    House,
    ChevronRight,
    Layers3,
} from "lucide-react";

import useAuth from "../../hooks/useAuth.js";
import ThemeToggle from "./ThemeToggle.jsx";
import ProfileDropdown from "./ProfileDropdown.jsx";
import { getNavigation } from "../../config/navigation.js";
import NotificationDropdown from "../notifications/NotificationDropdown.jsx";

// Get page title from current URL
const getPageTitle = (pathname, navigation) => {
    const normalizedPath =
        pathname.replace(/\/+$/, "") || "/";

    const currentPage = navigation.find(
        (item) => item.path === normalizedPath
    );

    if (currentPage) {
        return currentPage.label;
    }

    if (/^\/admin\/tickets\/[^/]+$/.test(normalizedPath)) {
        return "Ticket details";
    }

    if (/^\/tickets\/[^/]+\/edit$/.test(normalizedPath)) {
        return "Edit ticket";
    }

    if (/^\/tickets\/[^/]+$/.test(normalizedPath)) {
        return "Ticket details";
    }

    return "Workspace";
};



const Header = () => {
    const { user } = useAuth();

    const location = useLocation();

    const isAdmin = user?.role === "admin";
    const navigation = getNavigation(user?.role);

    // Get current page title
    const pageTitle = getPageTitle(
        location.pathname,
        navigation
    );


    return (
        <header className="tf-app-header flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 pb-5 dark:border-white/10">

            {/* Page information */}
            <div className="min-w-0">

                {/* Mobile branding */}
                <div className="mb-4 flex items-center gap-2 md:hidden">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-violet-400 to-violet-700 text-white">
                        <Layers3 size={21} />
                    </div>

                    <div>
                        <p className="font-display text-lg font-bold leading-none tracking-tight text-slate-900 dark:text-white">
                            Ticketflow.
                        </p>

                        <p className="mt-1 text-[9px] font-semibold tracking-[0.3em] text-primary dark:text-violet-300">
                            STUDIO
                        </p>
                    </div>
                </div>

                {/* Breadcrumbs */}
                <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <House size={14} />

                    <span>
                        {isAdmin ? "Management" : "Workspace"}
                    </span>

                    <ChevronRight size={13} />

                    <span className="text-primary dark:text-violet-300">
                        {pageTitle}
                    </span>
                </div>

                {/* Page heading */}
                <h1 className="font-display text-2xl font-bold tracking-tight text-[#171128] sm:text-3xl dark:text-white">
                    {pageTitle}
                </h1>
            </div>

            {/* Header actions */}
            <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">

                <ThemeToggle />

                {/* Notification dropdown */}
                <NotificationDropdown key={location.pathname} />

                {/* Separator */}
                <div className="mx-1 hidden h-8 w-px bg-slate-200 sm:block dark:bg-white/10" />

                <ProfileDropdown />

            </div>
        </header>
    );
};

export default Header;
