import type { ReactNode } from "react";

import WizardStepper from "./WizardStepper";

interface WizardLayoutProps {
    step: number;
    title: string;
    children: ReactNode;
}

export default function WizardLayout({
    step,
    title,
    children
}: WizardLayoutProps) {

    return (

        <main className="mx-auto w-full max-w-screen-2xl p-4 md:p-6">

            {/* =========================================
                MAIN WIZARD CONTAINER
            ========================================= */}

            <section
                className="
                    relative
                    rounded-2xl
                    border border-slate-200/80
                    shadow-[0_8px_32px_rgba(15,23,42,0.06)]
                "
                style={{
                    background: `
                        radial-gradient(
                            ellipse at top left,
                            rgba(230, 246, 199, 0.65) 0%,
                            transparent 45%
                        ),
                        radial-gradient(
                            ellipse at top right,
                            rgba(186, 225, 247, 0.65) 0%,
                            transparent 50%
                        ),
                        radial-gradient(
                            ellipse at bottom left,
                            rgba(209, 250, 229, 0.45) 0%,
                            transparent 45%
                        ),
                        linear-gradient(
                            135deg,
                            #f8fcf9 0%,
                            #ffffff 50%,
                            #f0f8fc 100%
                        )
                    `
                }}
            >

                {/* =====================================
                    HEADER SECTION
                ===================================== */}

                <header className="px-6 pt-7 pb-6 md:px-10 md:pt-9">

                    <div className="flex items-center gap-4">

                        {/* HEADER ICON */}

                        <div
                            className="
                                flex h-14 w-14 shrink-0
                                items-center justify-center
                                rounded-xl
                                bg-gradient-to-br
                                from-emerald-400
                                via-teal-500
                                to-teal-700
                                text-white
                                shadow-lg shadow-teal-600/15
                            "
                        >

                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="30"
                                height="30"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.6"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                            >
                                <path d="M22 10v6" />

                                <path d="M2 10l10-5 10 5-10 5-10-5z" />

                                <path d="M6 12v5c3 3 9 3 12 0v-5" />
                            </svg>

                        </div>

                        {/* TITLE AND DESCRIPTION */}

                        <div className="min-w-0">

                            <h1
                                className="
                                    text-2xl
                                    md:text-[28px]
                                    font-semibold
                                    tracking-tight
                                    text-slate-900
                                "
                            >
                                {title}
                            </h1>

                            <p
                                className="
                                    mt-1.5
                                    text-sm
                                    leading-relaxed
                                    text-slate-500
                                "
                            >
                                Build interactive training modules
                                with structured lessons and assessments.
                            </p>

                        </div>

                    </div>

                </header>


                {/* =====================================
                    HORIZONTAL STEPPER SECTION
                ===================================== */}

                <div
                    className="
                        border-y border-slate-200/60
                        bg-white/40
                        px-5 py-5
                        md:px-10 md:py-6
                    "
                >

                    <WizardStepper step={step} />

                </div>


                {/* =====================================
                    ACTIVE STEP CONTENT
                ===================================== */}

                <div
                    className="
                        min-w-0
                        px-5 py-6
                        md:px-10 md:py-8
                    "
                >

                    {children}

                </div>

            </section>

        </main>
    );
}