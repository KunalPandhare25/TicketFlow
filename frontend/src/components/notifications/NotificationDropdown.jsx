import { useNavigate } from "react-router-dom";

import useAuth from "../../hooks/useAuth.js";
import MarkAllAsReadButton from "./MarkAllAsReadButton.jsx";

import {
    getNotificationsPagePath,
} from "../../utils/notificationUtils.js";

import {
    useState,
    useEffect,
    useRef,
    useId,
    useCallback,
} from "react";

import { createPortal } from "react-dom";

import {
    X,
    RefreshCw,
    LoaderCircle,
    CircleAlert,
    ArrowRight,
} from "lucide-react";

import useNotifications from "../../hooks/useNotifications.js";

import NotificationBell from "./NotificationBell.jsx";
import NotificationItem from "./NotificationItem.jsx";
import NotificationEmptyState from "./NotificationEmptyState.jsx";

// Dropdown positioning configuration
const DROPDOWN_WIDTH = 400;
const VIEWPORT_GAP = 16;
const DROPDOWN_GAP = 12;

const NotificationDropdown = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const {
        recentNotifications,
        unreadCount,
        loading,
        refreshing,
        error,
        refreshError,
        actionError,
        refreshNotifications,
    } = useNotifications();

    const [isOpen, setIsOpen] = useState(false);

    const [position, setPosition] = useState(null);

    const triggerRef = useRef(null);
    const dropdownRef = useRef(null);

    const dropdownId = useId();
    const headingId = useId();

    const busy = loading || refreshing;

    // Calculate dropdown position
    const updatePosition = useCallback(() => {
        const trigger = triggerRef.current;

        if (!trigger) return;

        const rect = trigger.getBoundingClientRect();

        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;

        const width = Math.min(
            DROPDOWN_WIDTH,
            viewportWidth - VIEWPORT_GAP * 2
        );

        const left = Math.max(
            VIEWPORT_GAP,
            Math.min(
                rect.right - width,
                viewportWidth - width - VIEWPORT_GAP
            )
        );

        const top = Math.min(
            rect.bottom + DROPDOWN_GAP,
            Math.max(
                VIEWPORT_GAP,
                viewportHeight - 280
            )
        );

        const maxHeight = Math.max(
            0,
            viewportHeight - top - VIEWPORT_GAP
        );

        setPosition({
            top,
            left,
            width,
            maxHeight,
        });
    }, []);

    // Close the notification dropdown
    const closeDropdown = useCallback(
        (restoreFocus = false) => {
            setIsOpen(false);

            if (restoreFocus) {
                triggerRef.current
                    ?.querySelector("button")
                    ?.focus();
            }
        },
        []
    );

    // Toggle the dropdown and refresh notifications
    const handleToggle = () => {
        if (isOpen) {
            closeDropdown();
            return;
        }

        updatePosition();
        setIsOpen(true);

        void refreshNotifications();
    };

    // Refresh notifications manually
    const handleRefresh = () => {
        void refreshNotifications();
    };

    // Navigate to the complete notifications page
    const handleViewAll = () => {
        const path = getNotificationsPagePath(
            user?.role
        );

        if (!path) return;

        closeDropdown();
        navigate(path);
    };

    // Handle outside clicks and Escape key
    useEffect(() => {
        if (!isOpen) return;

        // Close dropdown when clicking outside
        const handleOutsideClick = (event) => {
            const activeDialog = document.querySelector(
                'dialog[open], [role="dialog"][aria-modal="true"], [role="alertdialog"][aria-modal="true"]'
            );

            if (activeDialog) return;

            const clickedTrigger =
                triggerRef.current?.contains(
                    event.target
                );

            const clickedDropdown =
                dropdownRef.current?.contains(
                    event.target
                );

            if (!clickedTrigger && !clickedDropdown) {
                closeDropdown();
            }
        };

        // Close dropdown using Escape
        const handleKeyDown = (event) => {
            const activeDialog = document.querySelector(
                'dialog[open], [role="dialog"][aria-modal="true"], [role="alertdialog"][aria-modal="true"]'
            );

            if (activeDialog) return;

            if (event.key === "Escape") {
                closeDropdown(true);
            }
        };

        const handleViewportChange = () => {
            updatePosition();
        };

        document.addEventListener(
            "pointerdown",
            handleOutsideClick
        );

        document.addEventListener(
            "keydown",
            handleKeyDown
        );

        window.addEventListener(
            "resize",
            handleViewportChange
        );

        window.addEventListener(
            "scroll",
            handleViewportChange,
            true
        );

        return () => {
            document.removeEventListener(
                "pointerdown",
                handleOutsideClick
            );

            document.removeEventListener(
                "keydown",
                handleKeyDown
            );

            window.removeEventListener(
                "resize",
                handleViewportChange
            );

            window.removeEventListener(
                "scroll",
                handleViewportChange,
                true
            );
        };
    }, [
        isOpen,
        closeDropdown,
        updatePosition,
    ]);

    // Move focus into the opened dropdown
    useEffect(() => {
        if (isOpen) {
            dropdownRef.current?.focus();
        }
    }, [isOpen]);

    const unreadLabel = unreadCount === 0
        ? "No unread notifications"
        : `You have ${unreadCount} unread ${unreadCount === 1
            ? "notification"
            : "notifications"
        }`;

    return (
        <>
            {/* Notification trigger */}
            <div
                ref={triggerRef}
                className="relative shrink-0"
            >
                <NotificationBell
                    onClick={handleToggle}
                    isOpen={isOpen}
                    dropdownId={dropdownId}
                />
            </div>

            {/* Notification panel */}
            {isOpen && position && createPortal(
                <section
                    ref={dropdownRef}
                    id={dropdownId}
                    role="region"
                    aria-labelledby={headingId}
                    tabIndex={-1}
                    style={position}
                    className="fixed z-70 flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10 outline-none dark:border-white/10 dark:bg-[#211932] dark:shadow-black/30"
                >

                    {/* Dropdown header */}
                    <div className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-100 p-4 dark:border-white/10">

                        <div className="min-w-0 flex-1">
                            <h2
                                id={headingId}
                                className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white"
                            >
                                Notifications
                            </h2>

                            <p
                                aria-live="polite"
                                className="mt-1 text-xs text-slate-500 dark:text-slate-400"
                            >
                                {unreadLabel}
                            </p>
                        </div>

                        {/* Refresh button */}
                        <button
                            type="button"
                            onClick={handleRefresh}
                            disabled={busy}
                            title="Refresh notifications"
                            aria-label="Refresh notifications"
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-violet-50 hover:text-primary focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-wait disabled:opacity-50 dark:hover:bg-violet-500/10 dark:hover:text-violet-300"
                        >
                            <RefreshCw
                                size={16}
                                className={
                                    busy
                                        ? "animate-spin"
                                        : ""
                                }
                            />
                        </button>

                        {/* Close button */}
                        <button
                            type="button"
                            onClick={() =>
                                closeDropdown(true)
                            }
                            title="Close notifications"
                            aria-label="Close notifications"
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:ring-2 focus-visible:ring-primary dark:hover:bg-white/10 dark:hover:text-white"
                        >
                            <X size={18} />
                        </button>

                    </div>

                    {/* Notification actions */}
                    <div className="flex shrink-0 items-center justify-end border-b border-slate-100 px-3 py-2 dark:border-white/10">

                        <MarkAllAsReadButton compact />

                    </div>

                    {/* Notification action error */}
                    {actionError && (
                        <div
                            role="alert"
                            className="mx-3 mt-3 shrink-0 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-600 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300"
                        >
                            {actionError}
                        </div>
                    )}

                    {/* Notification content */}
                    <div
                        aria-busy={busy}
                        className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
                    >

                        {/* Initial loading */}
                        {loading ? (
                            <div
                                role="status"
                                className="flex flex-col items-center justify-center gap-3 py-12"
                            >
                                <LoaderCircle
                                    size={28}
                                    className="animate-spin text-primary dark:text-violet-400"
                                />

                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    Loading notifications...
                                </p>
                            </div>

                        ) : error ? (

                            /* Initial retrieval error */
                            <div className="flex flex-col items-center justify-center px-5 py-10 text-center">

                                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300">
                                    <CircleAlert size={23} />
                                </div>

                                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                                    Unable to load notifications
                                </h3>

                                <p
                                    role="alert"
                                    className="mt-2 text-xs text-slate-500 dark:text-slate-400"
                                >
                                    {error}
                                </p>

                                <button
                                    type="button"
                                    onClick={handleRefresh}
                                    className="mt-4 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-primary-dark"
                                >
                                    Try again
                                </button>

                            </div>

                        ) : (

                            <>
                                {/* Refresh error */}
                                {refreshError && (
                                    <div
                                        role="alert"
                                        className="mx-3 mt-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-700 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300"
                                    >
                                        <CircleAlert
                                            size={15}
                                            className="mt-0.5 shrink-0"
                                        />

                                        <span>
                                            {refreshError}
                                            {" "}
                                            Showing previously loaded notifications.
                                        </span>
                                    </div>
                                )}

                                {/* Empty state */}
                                {recentNotifications.length === 0 ? (
                                    <NotificationEmptyState />
                                ) : (

                                    /* Recent notification list */
                                    <div className="space-y-1 p-3">

                                        {recentNotifications.map(
                                            (notification, index) => (
                                                <NotificationItem
                                                    key={
                                                        notification._id ||
                                                        notification.id ||
                                                        `${notification.type}-${index}`
                                                    }
                                                    notification={notification}
                                                    onNavigate={closeDropdown}
                                                />
                                            )
                                        )}

                                    </div>
                                )}
                            </>
                        )}

                    </div>

                    {/* Dropdown footer */}
                    <div className="shrink-0 border-t border-slate-100 p-3 dark:border-white/10">

                        <button
                            type="button"
                            onClick={handleViewAll}
                            className="flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold text-primary transition-colors hover:bg-violet-50 focus-visible:ring-2 focus-visible:ring-primary dark:text-violet-300 dark:hover:bg-violet-500/10"
                        >
                            View all notifications

                            <ArrowRight size={15} />
                        </button>

                    </div>

                </section>,
                document.body
            )}
        </>
    );
};

export default NotificationDropdown;
