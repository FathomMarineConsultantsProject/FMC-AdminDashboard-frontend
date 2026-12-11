import type { RuntimeErrorKind } from "../core/runtimeErrors";

export type PlayerErrorType = RuntimeErrorKind;

interface PlayerErrorScreenProps {
    type: PlayerErrorType;
    courseTitle?: string;
    message: string;
    errorCode?: string;
    retryable: boolean;
    onRetry: () => Promise<unknown>;
    onExit: () => Promise<unknown>;
}

export default function PlayerErrorScreen({
    courseTitle,
    message,
    errorCode,
    retryable,
    onRetry,
    onExit
}: PlayerErrorScreenProps) {
    return (
        <main className="
            flex min-h-screen w-full
            items-center justify-center
            bg-gradient-to-br
            from-emerald-50/50 via-slate-50 to-sky-50/60
            px-4 py-10
        ">
            <section className="
                w-full max-w-xl overflow-hidden
                rounded-2xl border border-slate-200
                bg-white shadow-sm
            ">

                {/* ERROR HEADER */}

                <div className="
                    flex flex-col items-center gap-4
                    border-b border-red-100
                    bg-gradient-to-br
                    from-red-50 via-white to-amber-50/50
                    px-6 py-10 text-center
                ">
                    <div className="
                        flex h-20 w-20
                        items-center justify-center
                        rounded-2xl border border-red-200/80
                        bg-red-100/80 text-red-600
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
                            <path d="M12 8v4M12 16h.01" />
                        </svg>
                    </div>

                    <span className="
                        text-xs font-semibold uppercase
                        tracking-widest text-red-700
                    ">
                        Training Error
                    </span>

                    <h2 className="
                        text-2xl font-bold tracking-tight
                        text-slate-900 sm:text-3xl
                    ">
                        Training unavailable
                    </h2>

                    <p className="
                        break-words text-sm font-medium
                        leading-relaxed text-slate-600
                    ">
                        {courseTitle}
                    </p>
                </div>

                {/* EXISTING ERROR DETAILS */}

                <div className="space-y-6 p-6 sm:p-8">

                    <div
                        role="alert"
                        className="
                            min-w-0 space-y-3 rounded-xl
                            border border-red-200/80
                            bg-red-50/60 p-4 sm:p-5
                        "
                    >
                        <div className="flex items-start gap-3">

                            <svg
                                width="20"
                                height="20"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.7"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="mt-0.5 shrink-0 text-red-600"
                                aria-hidden="true"
                            >
                                <circle cx="12" cy="12" r="9" />
                                <path d="M12 8v4M12 16h.01" />
                            </svg>

                            <div className="min-w-0 flex-1 space-y-2">
                                <h3 className="text-sm font-semibold text-red-900">
                                    Unable to open training
                                </h3>

                                <p className="
                                    whitespace-pre-wrap break-words
                                    text-sm leading-7 text-red-800
                                ">
                                    {message}
                                </p>
                            </div>
                        </div>

                        {/* EXISTING ERROR CODE */}

                        {errorCode && (
                            <div className="
                                rounded-lg border border-red-100
                                bg-white/80 px-3 py-3
                            ">
                                <p className="
                                    mb-1 text-[11px] font-semibold
                                    uppercase tracking-wider
                                    text-red-600
                                ">
                                    Error Code
                                </p>

                                <p className="
                                    break-all font-mono
                                    text-xs leading-relaxed
                                    text-red-800
                                ">
                                    {errorCode}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* EXISTING ACTIONS */}

                    <div className="
                        flex flex-col-reverse gap-3
                        border-t border-slate-200 pt-5
                        sm:flex-row sm:justify-center
                    ">
                        {retryable && (
                            <button
                                type="button"
                                onClick={() => void onRetry()}
                                className="
                                    inline-flex min-h-12 items-center
                                    justify-center gap-2 rounded-lg
                                    bg-teal-700 px-6 py-3
                                    text-sm font-semibold text-white
                                    shadow-sm transition
                                    hover:bg-teal-800
                                    focus-visible:outline-none
                                    focus-visible:ring-4
                                    focus-visible:ring-teal-500/20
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
                                    <path d="M3 12a9 9 0 1 1 3 6.7" />
                                    <path d="M3 4v8h8" />
                                </svg>

                                Retry
                            </button>
                        )}

                        <button
                            type="button"
                            onClick={() => void onExit()}
                            className="
                                inline-flex min-h-12 items-center
                                justify-center gap-2 rounded-lg
                                border border-slate-200 bg-white
                                px-6 py-3 text-sm font-semibold
                                text-slate-700 transition
                                hover:border-slate-300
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