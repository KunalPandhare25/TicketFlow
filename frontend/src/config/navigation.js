
import {
    LayoutDashboard,
    Ticket,
    CirclePlus,
    Bell,
    ChartNoAxesColumn,
} from "lucide-react";

// User navigation
export const userNavigation = [
    {
        label: "Overview",
        mobileLabel: "Home",
        path: "/dashboard",
        icon: LayoutDashboard,
        enabled: true,
        end: true,
    },
    {
        label: "My tickets",
        mobileLabel: "Tickets",
        path: "/tickets",
        icon: Ticket,
        enabled: true,
        end: false,
    },
    {
        label: "Create ticket",
        mobileLabel: "Create",
        path: "/tickets/create",
        icon: CirclePlus,
        enabled: true,
        end: true,
    },
    {
        label: "Notifications",
        mobileLabel: "Alerts",
        path: "/notifications",
        icon: Bell,
        enabled: true,
        end: true,
    },
];

// Admin navigation
export const adminNavigation = [
    {
        label: "Overview",
        mobileLabel: "Home",
        path: "/admin/dashboard",
        icon: LayoutDashboard,
        enabled: true,
        end: true,
    },
    {
        label: "All tickets",
        mobileLabel: "Tickets",
        path: "/admin/tickets",
        icon: Ticket,
        enabled: true,
        end: false,
    },
    {
        label: "Analytics",
        mobileLabel: "Analytics",
        path: "/admin/analytics",
        icon: ChartNoAxesColumn,
        enabled: true,
    },
    {
        label: "Notifications",
        mobileLabel: "Alerts",
        path: "/admin/notifications",
        icon: Bell,
        enabled: true,
        end: true,
    },
];

// Get navigation based on user role
export const getNavigation = (role) => {
    if (role === "admin") {
        return adminNavigation;
    }

    if (role === "user") {
        return userNavigation;
    }

    return [];
};

// Check active navigation item
export const isNavigationActive = (pathname, item) => {
    if (!item.enabled) {
        return false;
    }

    const normalizedPath =
        pathname.replace(/\/+$/, "") || "/";

    if (item.path === "/tickets") {
        if (normalizedPath === "/tickets/create") {
            return false;
        }

        return (
            normalizedPath === "/tickets" ||
            /^\/tickets\/[^/]+$/.test(normalizedPath) ||
            /^\/tickets\/[^/]+\/edit$/.test(normalizedPath)
        );
    }

    if (item.end) {
        return normalizedPath === item.path;
    }

    return (
        normalizedPath === item.path ||
        normalizedPath.startsWith(`${item.path}/`)
    );
};

