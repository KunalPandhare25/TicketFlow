

import { Layers3 } from "lucide-react";

import AuthIllustration from "../components/common/AuthIllustration.jsx";

const AuthLayout = ({ children, mode = "login" }) => {
    const isRegister = mode === "register";

    return (
        <main className="min-h-dvh bg-[#faf9fc]">
            <div className="tf-auth-layout grid min-h-dvh lg:grid-cols-2">

                {/* Branding panel */}
                <aside className="relative hidden min-w-0 p-4 lg:block">

                    <div className="tf-brand-panel relative flex h-full flex-col overflow-hidden rounded-[28px] bg-[#110d24] px-8 py-6 text-white xl:px-10">

                        {/* Background gradients */}
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-violet-700/20 blur-[100px]"
                        />

                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-indigo-700/20 blur-[100px]"
                        />

                        {/* Brand logo */}
                        <div className="relative z-10 flex shrink-0 items-center gap-3">

                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-violet-400 to-violet-700 shadow-lg shadow-violet-500/25">
                                <Layers3 size={25} />
                            </div>

                            <div>
                                <p className="font-display text-2xl font-bold leading-none tracking-tight">
                                    TicketFlow
                                </p>

                                <p className="mt-2 text-[9px] font-medium tracking-[0.4em] text-violet-300">
                                    STUDIO
                                </p>
                            </div>

                        </div>

                        {/* Illustration and branding */}
                        <div className="tf-brand-content relative z-10 flex flex-1 flex-col items-center justify-center">

                            <AuthIllustration />

                            {/* Brand statement */}
                            <div className="tf-brand-statement mx-auto w-full text-center">

                                <p className="tf-brand-eyebrow font-semibold uppercase text-violet-300">
                                    Support, reimagined.
                                </p>

                                <h2 className="tf-brand-heading font-display text-3xl font-bold text-white xl:text-4xl">
                                    Great support starts

                                    <span className="block bg-linear-to-r from-violet-300 via-indigo-200 to-violet-300 bg-clip-text text-transparent">
                                        with a smarter workspace.
                                    </span>
                                </h2>

                                <p className="tf-brand-description mx-auto text-[#b9b0d2]">
                                    Simplify requests, automate workflows and
                                    turn every support interaction into a
                                    better experience.
                                </p>

                                {/* Decorative accent */}
                                <div
                                    aria-hidden="true"
                                    className="tf-brand-decoration flex items-center justify-center"
                                >
                                    <div className="h-1 w-7 rounded-full bg-violet-400" />
                                </div>

                            </div>

                        </div>

                        {/* Branding footer */}
                        <div className="tf-brand-footer relative z-10 flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">

                            <p className="text-[11px] tracking-wide text-violet-200/70">
                                Built for better support.
                            </p>

                            <span className="text-[10px] tracking-[0.15em] text-violet-200/60">
                                TICKETFLOW STUDIO
                            </span>

                        </div>

                    </div>

                </aside>

                {/* Authentication panel */}
                <section className="tf-form-panel flex min-w-0 flex-col px-6 py-5 sm:px-12 lg:px-10 xl:px-16">

                    {/* Header */}
                    {/* Mobile and tablet header */}
                    <header className="flex shrink-0 items-center lg:hidden">
                        <div className="flex items-center gap-2.5">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-violet-400 to-violet-700 text-white">
                                <Layers3 size={23} />
                            </div>

                            <div>
                                <p className="font-display text-xl font-bold tracking-tight text-slate-900">
                                    Ticketflow.
                                </p>

                                <p className="text-[9px] font-semibold tracking-[0.3em] text-violet-600">
                                    STUDIO
                                </p>
                            </div>
                        </div>
                    </header>

                    {/* Authentication content */}
                    <div
                        className={`tf-form-content mx-auto flex w-full max-w-105 flex-1 flex-col justify-center py-6 ${isRegister
                            ? "tf-register-content"
                            : "tf-login-content"
                            }`}
                    >
                        {children}
                    </div>

                    {/* Footer */}
                    <footer className="tf-auth-footer flex shrink-0 flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-slate-200/70 pt-4 text-xs text-slate-500 sm:justify-between">

                        <span>
                            © {new Date().getFullYear()} TicketFlow Studio
                        </span>

                        <span>
                            Intelligent support. Simplified.
                        </span>

                    </footer>

                </section>

            </div>
        </main>
    );
};

export default AuthLayout;
