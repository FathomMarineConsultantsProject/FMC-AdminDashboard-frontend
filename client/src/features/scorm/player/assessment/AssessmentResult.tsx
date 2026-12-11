import type {
    AssessmentAttempt,
    AssessmentResult as Result
} from "../types/assessment.types";

interface AssessmentResultProps {
    assessment: AssessmentAttempt;
    result: Result;
    readyToComplete: boolean;
    disabled: boolean;
    onRetry: () => Promise<unknown>;
    onContinue: () => Promise<unknown>;
    onFinish: () => Promise<unknown>;
}

const secondaryButtonClass = `
    inline-flex min-h-12
    items-center justify-center gap-2
    rounded-lg border border-slate-200
    bg-white px-6 py-3
    text-sm font-semibold text-slate-700
    transition-all duration-200
    hover:border-teal-200 hover:bg-teal-50
    focus-visible:outline-none
    focus-visible:ring-2 focus-visible:ring-teal-500
    disabled:cursor-not-allowed disabled:opacity-40
`;

const primaryButtonClass = `
    inline-flex min-h-12
    items-center justify-center gap-2
    rounded-lg bg-gradient-to-r
    from-emerald-600 to-teal-700
    px-6 py-3
    text-sm font-semibold text-white
    shadow-sm transition-all duration-200
    hover:from-emerald-700 hover:to-teal-800
    focus-visible:outline-none
    focus-visible:ring-4 focus-visible:ring-teal-500/20
    disabled:cursor-not-allowed disabled:opacity-40
`;

export default function AssessmentResult({
    result,
    readyToComplete,
    disabled,
    onRetry,
    onContinue,
    onFinish
}: AssessmentResultProps) {

    // Existing assessment result condition.

    const passed = result.assessment.status === "passed";

    // Presentational score visualization only.

    const score = Number(
        result.assessment.score_percentage
    );

    const visualScore = Number.isFinite(score)
        ? Math.max(0, Math.min(100, score))
        : 0;

    const radius = 64;
    const circumference = 2 * Math.PI * radius;

    const dashOffset =
        circumference * (1 - visualScore / 100);

    return (
        <section className="min-w-0 space-y-6">

            {/* RESULT CONTAINER */}

            <div className="
                overflow-hidden rounded-2xl
                border border-slate-200
                bg-white shadow-sm
            ">

                {/* RESULT HEADER */}

                <div className={`
                    px-6 py-10 text-center
                    sm:px-10 sm:py-12
                    ${
                        passed
                            ? "bg-gradient-to-br from-emerald-100/70 via-white to-teal-50"
                            : "bg-gradient-to-br from-red-50 via-white to-amber-50/60"
                    }
                `}>

                    <div className="flex flex-col items-center gap-5">

                        {/* RESULT STATUS ICON */}

                        <div className={`
                            flex h-20 w-20
                            items-center justify-center
                            rounded-full border-4 border-white
                            shadow-sm
                            ${
                                passed
                                    ? "bg-emerald-100 text-emerald-700"
                                    : "bg-red-100 text-red-700"
                            }
                        `}>
                            <svg
                                width="40"
                                height="40"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.7"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                            >
                                <circle cx="12" cy="12" r="9" />

                                {passed ? (
                                    <path d="m8 12 3 3 5-6" />
                                ) : (
                                    <path d="m9 9 6 6m0-6-6 6" />
                                )}
                            </svg>
                        </div>

                        <span className={`
                            text-xs font-semibold uppercase tracking-widest
                            ${
                                passed
                                    ? "text-emerald-700"
                                    : "text-red-700"
                            }
                        `}>
                            Assessment Result
                        </span>

                        <h2 className="
                            text-2xl font-bold tracking-tight
                            text-slate-900 sm:text-4xl
                        ">
                            {passed
                                ? "Assessment passed"
                                : "Assessment failed"}
                        </h2>

                        <p className="max-w-xl text-sm leading-7 text-slate-600">
                            {passed
                                ? "You have achieved the required passing score for this assessment."
                                : "Your assessment did not meet the required passing score."}
                        </p>

                    </div>
                </div>

                {/* RESULT DETAILS */}

                <div className="
                    space-y-7 border-t border-slate-200
                    p-6 sm:p-9
                ">

                    {/* CIRCULAR SCORE INDICATOR */}

                    <div className="flex flex-col items-center gap-3">

                        <div className="
                            relative flex h-44 w-44
                            items-center justify-center
                        ">
                            <svg
                                viewBox="0 0 160 160"
                                className="absolute inset-0 h-full w-full"
                                aria-hidden="true"
                            >

                                {/* TRACK */}

                                <circle
                                    cx="80"
                                    cy="80"
                                    r={radius}
                                    fill="none"
                                    stroke={passed ? "#D1FAE5" : "#FEE2E2"}
                                    strokeWidth="10"
                                />

                                {/* SCORE ARC */}

                                <circle
                                    cx="80"
                                    cy="80"
                                    r={radius}
                                    fill="none"
                                    stroke={passed ? "#059669" : "#DC2626"}
                                    strokeWidth="10"
                                    strokeLinecap="round"
                                    strokeDasharray={circumference}
                                    strokeDashoffset={dashOffset}
                                    transform="rotate(-90 80 80)"
                                />

                            </svg>

                            <div className="relative z-10 text-center">

                                <p className={`
                                    text-4xl font-bold tabular-nums
                                    ${
                                        passed
                                            ? "text-emerald-700"
                                            : "text-red-700"
                                    }
                                `}>
                                    {result.assessment.score_percentage}%
                                </p>

                                <p className="mt-1 text-xs font-medium text-slate-500">
                                    Your Score
                                </p>

                            </div>

                        </div>

                        <span className={`
                            rounded-full border px-4 py-1.5
                            text-xs font-semibold
                            ${
                                passed
                                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                    : "border-red-200 bg-red-50 text-red-700"
                            }
                        `}>
                            {passed ? "Passed" : "Failed"}
                        </span>

                    </div>

                    {/* SCORE SUMMARY */}

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                        <div className="
                            rounded-xl border border-slate-200
                            bg-slate-50/60 p-5 text-center
                        ">
                            <p className="text-sm font-medium text-slate-500">
                                Your Score
                            </p>

                            <p className={`
                                mt-2 text-3xl font-semibold tabular-nums
                                ${
                                    passed
                                        ? "text-emerald-700"
                                        : "text-red-700"
                                }
                            `}>
                                {result.assessment.score_percentage}%
                            </p>
                        </div>

                        <div className="
                            rounded-xl border border-teal-100
                            bg-teal-50/50 p-5 text-center
                        ">
                            <p className="text-sm font-medium text-teal-700">
                                Required Passing Score
                            </p>

                            <p className="
                                mt-2 text-3xl font-semibold
                                tabular-nums text-teal-800
                            ">
                                {result.assessment.passing_percentage}%
                            </p>
                        </div>

                    </div>

                    {/* COMPLETION INFORMATION */}

                    {passed && readyToComplete && (
                        <div className="
                            flex items-start gap-3
                            rounded-xl border border-emerald-200
                            bg-emerald-50 px-5 py-4
                        ">
                            <svg
                                width="22"
                                height="22"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="mt-0.5 shrink-0 text-emerald-700"
                                aria-hidden="true"
                            >
                                <circle cx="12" cy="12" r="9" />
                                <path d="m8 12 3 3 5-6" />
                            </svg>

                            <div className="min-w-0 space-y-1">

                                <h3 className="text-sm font-semibold text-emerald-900">
                                    Ready to complete training
                                </h3>

                                <p className="text-sm leading-relaxed text-emerald-800">
                                    Select Finish training to complete
                                    the existing training process.
                                </p>

                            </div>
                        </div>
                    )}

                    {/* EXISTING ACTION BUTTONS */}

                    <div className="
                        flex flex-wrap items-center justify-center
                        gap-3 border-t border-slate-200 pt-6
                    ">
                        {passed ? (
                            <>

                                {/* CONTINUE */}

                                <button
                                    type="button"
                                    disabled={disabled}
                                    className={secondaryButtonClass}
                                    onClick={() => void onContinue()}
                                >
                                    Continue
                                    <span aria-hidden="true">→</span>
                                </button>

                                {/* FINISH TRAINING */}

                                {readyToComplete && (
                                    <button
                                        type="button"
                                        disabled={disabled}
                                        className={primaryButtonClass}
                                        onClick={() => void onFinish()}
                                    >
                                        <span aria-hidden="true">✓</span>
                                        Finish training
                                    </button>
                                )}

                            </>
                        ) : (

                            /* RETRY ASSESSMENT */

                            <button
                                type="button"
                                disabled={
                                    disabled ||
                                    result.attempts_remaining === 0
                                }
                                className={primaryButtonClass}
                                onClick={() => void onRetry()}
                            >
                                <svg
                                    width="18"
                                    height="18"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                >
                                    <path d="M3 12a9 9 0 1 1 3 6.7" />
                                    <path d="M3 4v8h8" />
                                </svg>

                                Try again
                            </button>

                        )}
                    </div>

                </div>
            </div>

        </section>
    );
}