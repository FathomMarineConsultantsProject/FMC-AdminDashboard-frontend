import type { ScormLesson } from "../types/course.types";

interface AssessmentIntroProps {
    lesson: ScormLesson;
    attemptsUsed: number;
    alreadyPassed: boolean;
    disabled: boolean;
    onStart: (id: string) => Promise<unknown>;
}

export default function AssessmentIntro({
    lesson,
    alreadyPassed,
    disabled,
    onStart
}: AssessmentIntroProps) {

    return (
        <section className="min-w-0 space-y-6">

            {/* ASSESSMENT HEADER */}

            <div className="
                overflow-hidden rounded-2xl
                border border-teal-100
                bg-gradient-to-br
                from-emerald-50 via-white to-sky-50
                px-6 py-10 sm:px-10 sm:py-12
            ">
                <div className="flex flex-col items-center gap-5 text-center">

                    <div className="
                        flex h-20 w-20 items-center justify-center
                        rounded-2xl border border-teal-200
                        bg-gradient-to-br from-emerald-100 to-teal-50
                        text-teal-700 shadow-sm
                    ">
                        <svg
                            width="38"
                            height="38"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <rect x="4" y="4" width="16" height="17" rx="2" />
                            <path d="M9 4V2h6v2" />
                            <path d="M8 9h8M8 13h4" />
                            <path d="m8 17 2 2 6-6" />
                        </svg>
                    </div>

                    <span className="
                        text-xs font-semibold uppercase
                        tracking-widest text-teal-700
                    ">
                        Final Assessment
                    </span>

                    <h2 className="
                        max-w-2xl break-words
                        text-2xl font-bold tracking-tight
                        text-slate-900 sm:text-3xl
                    ">
                        {lesson.title}
                    </h2>

                    <div
                        className="h-1 w-12 rounded-full bg-teal-600"
                        aria-hidden="true"
                    />

                    <p className="max-w-xl text-sm leading-7 text-slate-600">
                        Test your understanding of the learning content
                        by completing the assessment.
                    </p>

                </div>
            </div>

            {/* ASSESSMENT INFORMATION */}

            <div className="mx-auto w-full max-w-sm">

                {/* PASSING SCORE */}

                <div className="
                    flex flex-col items-center
                    rounded-xl border border-teal-100
                    bg-white p-6 text-center shadow-sm
                ">
                    <div className="
                        flex h-12 w-12 items-center justify-center
                        rounded-lg bg-teal-50 text-teal-700
                    ">
                        <svg
                            width="25"
                            height="25"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.7"
                            aria-hidden="true"
                        >
                            <circle cx="12" cy="12" r="9" />
                            <circle cx="12" cy="12" r="5" />
                            <circle cx="12" cy="12" r="1" />
                        </svg>
                    </div>

                    <p className="
                        mt-3 text-sm font-medium text-slate-500
                    ">
                        Passing Score
                    </p>

                    <p className="
                        mt-1 text-3xl font-semibold
                        tabular-nums text-teal-700
                    ">
                        {lesson.settings.passing_percentage ?? 60}%
                    </p>
                </div>

            </div>

            {/* EXISTING PASSED STATUS */}

            {alreadyPassed && (
                <div className="
                    flex items-center gap-3
                    rounded-xl border border-emerald-200
                    bg-emerald-50 px-5 py-4
                    text-sm font-medium text-emerald-800
                ">
                    <span
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-100"
                        aria-hidden="true"
                    >
                        ✓
                    </span>

                    You have already passed this assessment.
                </div>
            )}

            {/* START ASSESSMENT */}

            <div className="
                flex flex-col items-center gap-3
                border-t border-slate-200 pt-6
            ">
                <button
                    type="button"
                    disabled={disabled || alreadyPassed}
                    className="
                        inline-flex min-h-12
                        items-center justify-center gap-3
                        rounded-xl bg-gradient-to-r
                        from-emerald-600 to-teal-700
                        px-8 py-3.5
                        text-sm font-semibold text-white
                        shadow-sm transition-all duration-200
                        hover:from-emerald-700 hover:to-teal-800
                        focus-visible:outline-none
                        focus-visible:ring-4 focus-visible:ring-teal-500/20
                        disabled:cursor-not-allowed disabled:opacity-50
                    "
                    onClick={() =>
                        void onStart(lesson.lesson_id).catch(
                            () => undefined
                        )
                    }
                >
                    {alreadyPassed
                        ? "Already passed"
                        : "Start assessment"}

                    <span aria-hidden="true">
                        {alreadyPassed ? "✓" : "→"}
                    </span>
                </button>
            </div>

        </section>
    );
}