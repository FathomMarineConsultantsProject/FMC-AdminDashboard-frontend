interface SessionExpiredScreenProps {
    courseTitle?: string;
    progress: number;
    lastLessonTitle?: string;
    assessmentActive: boolean;
    assessmentDeadline?: string | null;
    canResume: boolean;
    hasUnsavedProgress: boolean;
    onResume: () => Promise<unknown>;
    onExit: () => Promise<unknown>;
}

export default function SessionExpiredScreen({
    courseTitle,
    canResume,
    onResume,
    onExit
}: SessionExpiredScreenProps) {
    return (
        <main className="
            flex min-h-screen w-full
            items-center justify-center
            bg-gradient-to-br
            from-emerald-50/50 via-slate-50 to-sky-50/70
            px-4 py-10
        ">
            <section className="
                w-full max-w-xl overflow-hidden
                rounded-2xl border border-slate-200
                bg-white shadow-sm
            ">

                {/* SESSION STATUS HEADER */}

                <div className="
                    flex flex-col items-center gap-4
                    border-b border-amber-100
                    bg-gradient-to-br
                    from-amber-50 via-white to-sky-50/50
                    px-6 py-10 text-center
                ">
                    <div className="
                        flex h-20 w-20 items-center justify-center
                        rounded-2xl border border-amber-200
                        bg-amber-100/80 text-amber-700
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
                            <circle cx="12" cy="12" r="9" />
                            <path d="M12 7v5l3 2" />
                        </svg>
                    </div>

                    <span className="
                        text-xs font-semibold uppercase
                        tracking-widest text-amber-700
                    ">
                        Session Status
                    </span>

                    <h2 className="
                        text-2xl font-bold tracking-tight
                        text-slate-900 sm:text-3xl
                    ">
                        Session expired
                    </h2>

                    <p className="
                        break-words text-sm font-medium
                        leading-relaxed text-slate-600
                    ">
                        {courseTitle}
                    </p>
                </div>

                {/* SESSION INFORMATION */}

                <div className="space-y-6 p-6 sm:p-8">

                    <div className="
                        flex items-start gap-3
                        rounded-xl border border-amber-200/80
                        bg-amber-50/60 p-4 sm:p-5
                    ">
                        <svg
                            width="22"
                            height="22"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.7"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="mt-0.5 shrink-0 text-amber-700"
                            aria-hidden="true"
                        >
                            <circle cx="12" cy="12" r="9" />
                            <path d="M12 8v4M12 16h.01" />
                        </svg>

                        <div className="min-w-0 space-y-2">
                            <h3 className="text-sm font-semibold text-amber-900">
                                Training session expired
                            </h3>

                            <p className="
                                text-sm leading-7 text-amber-800
                            ">
                                {canResume
                                    ? "Your current training session has expired. Select Resume to attempt to continue your training."
                                    : "This training session cannot currently be resumed. Select Exit to leave the training."}
                            </p>
                        </div>
                    </div>

                    {/* EXISTING ACTIONS */}

                    <div className="
                        flex flex-col-reverse gap-3
                        border-t border-slate-200 pt-5
                        sm:flex-row sm:justify-center
                    ">
                        <button
                            type="button"
                            disabled={!canResume}
                            onClick={() => void onResume()}
                            className="
                                inline-flex min-h-12 items-center
                                justify-center gap-2 rounded-lg
                                bg-gradient-to-r
                                from-emerald-600 to-teal-700
                                px-6 py-3 text-sm font-semibold
                                text-white shadow-sm transition
                                hover:from-emerald-700
                                hover:to-teal-800
                                focus-visible:outline-none
                                focus-visible:ring-4
                                focus-visible:ring-teal-500/20
                                disabled:cursor-not-allowed
                                disabled:opacity-50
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
                                <circle cx="12" cy="12" r="9" />
                                <path d="m10 8 6 4-6 4Z" />
                            </svg>

                            Resume
                        </button>

                        <button
                            type="button"
                            onClick={() => void onExit()}
                            className="
                                inline-flex min-h-12 items-center
                                justify-center gap-2 rounded-lg
                                border border-slate-200 bg-white
                                px-6 py-3 text-sm font-semibold
                                text-slate-700 transition
                                hover:bg-slate-50
                                focus-visible:outline-none
                                focus-visible:ring-2
                                focus-visible:ring-teal-500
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