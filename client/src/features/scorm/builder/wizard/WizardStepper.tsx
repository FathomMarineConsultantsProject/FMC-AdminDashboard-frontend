import { wizardSteps } from "./wizard.config";

interface WizardStepperProps {
    step: number;
}

export default function WizardStepper({
    step
}: WizardStepperProps) {

    return (

        <nav
            aria-label="E-module creation progress"
            className="w-full"
        >

            <div className="overflow-x-auto pb-2">

                <ol
                    aria-label="Wizard progress"
                    className="flex min-w-[850px] items-start"
                >

                    {wizardSteps.map((s, i) => {

                        const stepNumber = i + 1;

                        const isActive =
                            step === stepNumber;

                        const isCompleted =
                            step > stepNumber;

                        const isLast =
                            i === wizardSteps.length - 1;

                        return (

                            <li

                                key={s}

                                aria-current={
                                    isActive
                                        ? "step"
                                        : undefined
                                }

                                className="
                                    relative
                                    flex flex-1
                                    flex-col
                                    items-center
                                    min-w-0
                                "
                            >

                                {/* =========================
                                    CONNECTING LINE
                                ========================= */}

                                {!isLast && (

                                    <div
                                        aria-hidden="true"

                                        className={`
                                            absolute
                                            left-1/2
                                            top-5
                                            h-[2px]
                                            w-full
                                            transition-colors
                                            duration-300

                                            ${
                                                isCompleted
                                                    ? "bg-teal-400"
                                                    : "bg-slate-200"
                                            }
                                        `}
                                    />

                                )}


                                {/* =========================
                                    STEP NUMBER
                                ========================= */}

                                <div

                                    className={`
                                        relative z-10
                                        flex h-10 w-10
                                        items-center
                                        justify-center
                                        rounded-full
                                        border
                                        text-sm
                                        font-semibold
                                        transition-all
                                        duration-300

                                        ${
                                            isActive

                                                ? `
                                                    border-teal-600
                                                    bg-gradient-to-br
                                                    from-emerald-400
                                                    to-teal-700
                                                    text-white
                                                    ring-4
                                                    ring-teal-100
                                                    shadow-md
                                                    shadow-teal-600/15
                                                `

                                                : isCompleted

                                                    ? `
                                                        border-teal-200
                                                        bg-teal-50
                                                        text-teal-700
                                                    `

                                                    : `
                                                        border-slate-200
                                                        bg-white
                                                        text-slate-400
                                                    `
                                        }
                                    `}
                                >

                                    {isCompleted ? (

                                        <svg

                                            xmlns="http://www.w3.org/2000/svg"

                                            width="18"
                                            height="18"

                                            viewBox="0 0 24 24"

                                            fill="none"

                                            stroke="currentColor"

                                            strokeWidth="2.5"

                                            strokeLinecap="round"

                                            strokeLinejoin="round"

                                            aria-hidden="true"
                                        >

                                            <path d="m5 12 4 4L19 6" />

                                        </svg>

                                    ) : (

                                        stepNumber

                                    )}

                                </div>


                                {/* =========================
                                    STEP LABEL
                                ========================= */}

                                <div className="mt-3 px-2 text-center">

                                    <span

                                        className={`
                                            block
                                            text-xs
                                            leading-relaxed
                                            xl:text-sm

                                            ${
                                                isActive

                                                    ? "font-semibold text-teal-800"

                                                    : isCompleted

                                                        ? "font-medium text-slate-700"

                                                        : "font-medium text-slate-500"
                                            }
                                        `}
                                    >

                                        {s}

                                    </span>

                                    <span className="sr-only">

                                        {
                                            isCompleted

                                                ? "Completed step"

                                                : isActive

                                                    ? "Current step"

                                                    : "Upcoming step"
                                        }

                                    </span>

                                </div>

                            </li>
                        );
                    })}

                </ol>

            </div>

        </nav>
    );
}