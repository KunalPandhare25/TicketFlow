
import { useRef } from "react";
import { Link } from "react-router-dom";

import {
    Sparkles,
    Plus,
    Ticket,
    CircleCheck,
    MessageSquare,
} from "lucide-react";

import { getNavigation } from "../../config/navigation.js";

import "./WelcomeBanner.css";

const WelcomeBanner = ({ user }) => {
    const sceneRef = useRef(null);

    const firstName =
        user?.name?.trim().split(/\s+/)[0] || "there";

    const navigation = getNavigation(user?.role);

    const createTicketEnabled = navigation.some(
        (item) =>
            item.path === "/tickets/create" &&
            item.enabled
    );

    const myTicketsEnabled = navigation.some(
        (item) =>
            item.path === "/tickets" &&
            item.enabled
    );

    // Interactive 3D movement
    const handlePointerMove = (event) => {
        if (
            window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches
        ) {
            return;
        }

        const scene = sceneRef.current;

        if (!scene) return;

        const bounds =
            event.currentTarget.getBoundingClientRect();

        const x =
            (event.clientX - bounds.left) /
            bounds.width - 0.5;

        const y =
            (event.clientY - bounds.top) /
            bounds.height - 0.5;

        scene.style.setProperty(
            "--rotate-x",
            `${-y * 20}deg`
        );

        scene.style.setProperty(
            "--rotate-y",
            `${x * 24}deg`
        );
    };

    // Reset illustration rotation
    const handlePointerLeave = () => {
        const scene = sceneRef.current;

        if (!scene) return;

        scene.style.setProperty("--rotate-x", "0deg");
        scene.style.setProperty("--rotate-y", "0deg");
    };

    // Quick action styles
    const primaryButton =
        "group inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#8b5cf6] to-[#6d28d9] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition-all hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300 disabled:cursor-not-allowed disabled:opacity-50";

    const secondaryButton =
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-medium text-violet-100 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300 disabled:cursor-not-allowed disabled:opacity-50";

    return (
        <section className="user-welcome-banner @container relative isolate overflow-hidden rounded-3xl border border-white/10 p-6 text-white sm:p-8">

            {/* Animated background */}
            <div
                aria-hidden="true"
                className="user-banner-glow user-banner-glow-one"
            />

            <div
                aria-hidden="true"
                className="user-banner-glow user-banner-glow-two"
            />

            <div
                aria-hidden="true"
                className="user-banner-grid"
            />

            <div className="relative grid min-w-0 items-center gap-6 @min-[740px]:grid-cols-[minmax(0,1fr)_280px]">

                {/* Welcome content */}
                <div className="user-banner-content min-w-0">

                    <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-500/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-violet-200">

                        <Sparkles size={14} />

                        Your support workspace

                    </div>

                    <h2 className="mt-4 wrap-break-word font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl">

                        Welcome back,{" "}

                        <span className="bg-linear-to-r from-violet-300 to-indigo-200 bg-clip-text text-transparent">
                            {firstName}.
                        </span>

                    </h2>

                    <p className="mt-3 max-w-md text-sm leading-7 text-slate-300 sm:text-base">
                        Manage your support requests, track
                        progress and stay informed, all in
                        one place.
                    </p>

                    {/* Quick actions */}
                    <div className="mt-6 flex flex-wrap items-center gap-3">

                        {createTicketEnabled ? (
                            <Link
                                to="/tickets/create"
                                className={primaryButton}
                            >
                                <Plus
                                    size={18}
                                    className="transition-transform group-hover:rotate-90 motion-reduce:transition-none motion-reduce:group-hover:rotate-0"
                                />

                                Create ticket
                            </Link>
                        ) : (
                            <button
                                type="button"
                                disabled
                                title="Ticket creation unavailable"
                                className={primaryButton}
                            >
                                <Plus size={18} />

                                Create ticket
                            </button>
                        )}

                        {myTicketsEnabled ? (
                            <Link
                                to="/tickets"
                                className={secondaryButton}
                            >
                                <Ticket size={18} />

                                My tickets
                            </Link>
                        ) : (
                            <button
                                type="button"
                                disabled
                                title="Ticket management unavailable"
                                className={secondaryButton}
                            >
                                <Ticket size={18} />

                                My tickets
                            </button>
                        )}

                    </div>

                </div>

                {/* Interactive 3D illustration */}
                <div
                    aria-hidden="true"
                    onPointerMove={handlePointerMove}
                    onPointerLeave={handlePointerLeave}
                    className="user-banner-perspective relative hidden h-[230px] @min-[740px]:block"
                >

                    <div
                        ref={sceneRef}
                        className="user-banner-scene"
                    >

                        {/* Animated orbit rings */}
                        <div className="user-orbit user-orbit-one" />

                        <div className="user-orbit user-orbit-two" />

                        <div className="user-orbit user-orbit-three" />

                        {/* Decorative particles */}
                        <span className="user-particle user-particle-one" />

                        <span className="user-particle user-particle-two" />

                        <span className="user-particle user-particle-three" />

                        {/* Floating support ticket */}
                        <div className="user-floating-ticket">

                            <div className="user-ticket-shine" />

                            <div className="relative flex items-center gap-3">

                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-violet-400 to-violet-700 text-white shadow-md">

                                    <Ticket
                                        size={23}
                                        strokeWidth={1.7}
                                    />

                                </div>

                                <div className="flex-1 space-y-2">

                                    <div className="h-1.5 w-full rounded-full bg-violet-100/70" />

                                    <div className="h-1.5 w-2/3 rounded-full bg-violet-300/40" />

                                </div>

                            </div>

                            <div className="relative mt-5 space-y-2">

                                <div className="h-1.5 w-full rounded-full bg-violet-300/25" />

                                <div className="h-1.5 w-4/5 rounded-full bg-violet-300/25" />

                                <div className="h-1.5 w-1/2 rounded-full bg-violet-400" />

                            </div>

                        </div>

                        {/* Floating message card */}
                        <div className="user-floating-message">

                            <MessageSquare
                                size={25}
                                strokeWidth={1.8}
                            />

                        </div>

                        {/* Floating success card */}
                        <div className="user-floating-success">

                            <CircleCheck
                                size={30}
                                strokeWidth={1.8}
                            />

                        </div>

                        {/* Floating sparkle */}
                        <div className="user-floating-sparkle">

                            <Sparkles size={22} />

                        </div>

                        {/* Ground shadow */}
                        <div className="user-floating-shadow" />

                    </div>

                </div>

            </div>

        </section>
    );
};

export default WelcomeBanner;
