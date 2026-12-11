import type { ScormCourse } from "../types/course.types";
import type {
    ScormAttempt,
    ScormProgress
} from "../types/runtime.types";

interface CompletionScreenProps {
    course: ScormCourse;
    attempt: ScormAttempt;
    progress: ScormProgress;
    mode: string;
    onExit: () => Promise<unknown>;
    onReview?: () => Promise<unknown>;
}

export default function CompletionScreen({
    course,
    attempt,
    onExit,
    onReview
}: CompletionScreenProps) {
    return (
        <main className="
            flex min-h-screen w-full items-center justify-center
            bg-gradient-to-br from-emerald-50/80
            via-slate-50 to-sky-50/80
            px-4 py-10 sm:px-6
        ">
            <section className="
                w-full max-w-2xl overflow-hidden
                rounded-2xl border border-slate-200
                bg-white shadow-[0_8px_40px_rgba(15,23,42,0.06)]
            ">

                {/* SUCCESS HEADER */}

                <div className="
                    flex flex-col items-center gap-5
                    border-b border-emerald-100
                    bg-gradient-to-br
                    from-emerald-100/70 via-white to-teal-50
                    px-6 py-10 text-center sm:py-14
                ">
                    <div className="
                        relative flex h-24 w-24
                        items-center justify-center
                        rounded-full border-4 border-white
                        bg-emerald-100 text-emerald-700
                        shadow-sm ring-8 ring-emerald-50
                    ">
                        <svg
                            width="48"
                            height="48"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <circle cx="12" cy="12" r="9" />
                            <path d="m8 12 3 3 5-6" />
                        </svg>
                    </div>

                    <span className="
                        text-xs font-semibold uppercase
                        tracking-widest text-emerald-700
                    ">
                        E-Module Completed
                    </span>

                    <h1 className="
                        text-3xl font-bold tracking-tight
                        text-slate-900 sm:text-4xl
                    ">
                        Training completed
                    </h1>

                    <p className="max-w-md text-sm leading-7 text-slate-600">
                        You have successfully completed this training.
                    </p>
                </div>

                {/* COURSE DETAILS */}

                <div className="space-y-7 p-6 sm:p-9">

                    <div className="space-y-2 text-center">
                        <p className="
                            text-xs font-medium uppercase
                            tracking-wider text-slate-500
                        ">
                            Completed Course
                        </p>

                        <h2 className="
                            break-words text-xl font-semibold
                            leading-relaxed text-slate-900
                            sm:text-2xl
                        ">
                            {course.title}
                        </h2>
                    </div>

                    {/* EXISTING SCORE */}

                    <div className="
                        flex flex-col items-center gap-3
                        rounded-xl border border-teal-100
                        bg-gradient-to-br
                        from-emerald-50 via-white to-sky-50
                        px-6 py-8
                    ">
                        <div className="
                            flex h-11 w-11 items-center justify-center
                            rounded-xl bg-teal-100 text-teal-700
                        ">
                            <svg
                                width="24"
                                height="24"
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

                        <p className="text-sm font-medium text-slate-500">
                            Assessment Score
                        </p>

                        <p className="
                            text-5xl font-bold tracking-tight
                            tabular-nums text-teal-700
                        ">
                            {attempt.score_percentage ?? "—"}%
                        </p>
                    </div>

                    {/* EXISTING ACTION BUTTONS */}

                    <div className="
                        flex flex-col-reverse gap-3
                        border-t border-slate-200 pt-6
                        sm:flex-row sm:justify-center
                    ">

                        {onReview && (
                            <button
                                type="button"
                                onClick={() => void onReview()}
                                className="
                                    inline-flex min-h-12 items-center
                                    justify-center gap-2 rounded-lg
                                    border border-slate-200 bg-white
                                    px-6 py-3 text-sm font-semibold
                                    text-slate-700 transition
                                    hover:border-teal-200
                                    hover:bg-teal-50
                                    focus-visible:outline-none
                                    focus-visible:ring-2
                                    focus-visible:ring-teal-500
                                "
                            >
                                <svg
                                    width="19"
                                    height="19"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.7"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                >
                                    <path d="M12 7v14M3 4c4-1 6 0 9 3 3-3 5-4 9-3v15c-4-1-6 0-9 2-3-2-5-3-9-2Z" />
                                </svg>

                                Review
                            </button>
                        )}

                        <button
                            type="button"
                            onClick={() => void onExit()}
                            className="
                                inline-flex min-h-12 items-center
                                justify-center gap-3 rounded-lg
                                bg-gradient-to-r
                                from-emerald-600 to-teal-700
                                px-7 py-3 text-sm font-semibold
                                text-white shadow-sm transition
                                hover:from-emerald-700
                                hover:to-teal-800
                                focus-visible:outline-none
                                focus-visible:ring-4
                                focus-visible:ring-teal-500/20
                            "
                        >
                            Exit
                            <span aria-hidden="true">→</span>
                        </button>

                    </div>
                </div>
            </section>
        </main>
    );
}