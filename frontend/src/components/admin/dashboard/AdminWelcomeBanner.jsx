
import { useRef } from "react";

import {
    LayoutDashboard,
    ArrowRight,
    RefreshCw,
    Ticket,
    ShieldCheck,
    ChartNoAxesCombined,
    Sparkles,
} from "lucide-react";

import { Link } from "react-router-dom";

import "./AdminWelcomeBanner.css";

const AdminWelcomeBanner = ({
    user,
    refreshing = false,
    onRefresh,
    ticketsEnabled = false,
}) => {
    const sceneRef = useRef(null);

    const firstName =
        user?.name?.trim().split(/\s+/)[0] ||
        "Administrator";

    // Handle interactive 3D tilt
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

    return (
        <section className="admin-welcome-banner @container relative isolate overflow-hidden rounded-3xl border border-white/10 bg-[#110d24] p-6 text-white sm:p-8">

            {/* Animated background */}
            <div
                aria-hidden="true"
                className="admin-banner-glow admin-banner-glow-one"
            />

            <div
                aria-hidden="true"
                className="admin-banner-glow admin-banner-glow-two"
            />

            <div
                aria-hidden="true"
                className="admin-banner-grid"
            />

            <div className="relative grid min-w-0 items-center gap-6 @min-[740px]:grid-cols-[minmax(0,1fr)_280px]">

                {/* Welcome information */}
                <div className="admin-banner-content min-w-0">

                    <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-500/10 px-3 py-1.5 text-[10px] font-semibold tracking-widest text-violet-200">

                        <LayoutDashboard size={14} />

                        ADMIN WORKSPACE

                        <Sparkles
                            size={12}
                            className="text-violet-300"
                        />

                    </div>

                    <h2 className="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-4xl">

                        Welcome back,{" "}

                        <span className="bg-linear-to-r from-violet-300 to-indigo-200 bg-clip-text text-transparent">
                            {firstName}.
                        </span>

                    </h2>

                    <p className="mt-3 max-w-xl text-sm leading-7 text-slate-300">
                        Stay ahead of every support request.
                        Monitor ticket activity, track SLA
                        performance and manage your support
                        operations from one workspace.
                    </p>

                    {/* Quick actions */}
                    <div className="mt-5 flex flex-wrap items-center gap-3">

                        {ticketsEnabled ? (
                            <Link
                                to="/admin/tickets"
                                className="group inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#8b5cf6] to-[#6d28d9] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition-all hover:brightness-110"
                            >
                                Manage tickets

                                <ArrowRight
                                    size={17}
                                    className="transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
                                />
                            </Link>
                        ) : (
                            <span
                                title="Ticket management unavailable"
                                className="inline-flex min-h-11 cursor-not-allowed items-center gap-2 rounded-xl bg-white/10 px-5 py-2.5 text-sm font-medium text-white/50"
                            >
                                Manage tickets

                                <ArrowRight size={17} />
                            </span>
                        )}

                        <button
                            type="button"
                            onClick={onRefresh}
                            disabled={refreshing}
                            aria-busy={refreshing}
                            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <RefreshCw
                                size={17}
                                className={
                                    refreshing
                                        ? "animate-spin"
                                        : ""
                                }
                            />

                            {refreshing
                                ? "Refreshing..."
                                : "Refresh dashboard"}

                        </button>

                    </div>

                </div>

                {/* Interactive 3D illustration */}
                <div
                    aria-hidden="true"
                    onPointerMove={handlePointerMove}
                    onPointerLeave={handlePointerLeave}
                    className="admin-banner-perspective relative hidden h-[230px] @min-[740px]:block"
                >

                    <div
                        ref={sceneRef}
                        className="admin-banner-scene"
                    >

                        {/* Orbit rings */}
                        <div className="admin-orbit admin-orbit-one" />

                        <div className="admin-orbit admin-orbit-two" />

                        <div className="admin-orbit admin-orbit-three" />

                        {/* Decorative particles */}
                        <span className="admin-particle admin-particle-one" />

                        <span className="admin-particle admin-particle-two" />

                        <span className="admin-particle admin-particle-three" />

                        {/* Main floating ticket */}
                        <div className="admin-floating-ticket">

                            <div className="admin-ticket-shine" />

                            <Ticket
                                size={64}
                                strokeWidth={1.35}
                                className="relative text-white"
                            />

                        </div>

                        {/* Floating analytics card */}
                        <div className="admin-floating-analytics">

                            <ChartNoAxesCombined
                                size={27}
                                strokeWidth={1.8}
                            />

                        </div>

                        {/* Floating security card */}
                        <div className="admin-floating-shield">

                            <ShieldCheck
                                size={29}
                                strokeWidth={1.8}
                            />

                        </div>

                        {/* Ground shadow */}
                        <div className="admin-floating-shadow" />

                    </div>

                </div>

            </div>

        </section>
    );
};

export default AdminWelcomeBanner;
