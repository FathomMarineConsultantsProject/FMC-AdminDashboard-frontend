interface ReconnectScreenProps {
    courseTitle?: string;
    progress: number;
    reconnecting: boolean;
    retryCount: number;
    hasUnsavedProgress: boolean;
    assessmentActive: boolean;
    message?: string;
    onReconnect: () => Promise<unknown>;
    onExit: () => Promise<unknown>;
}

export default function ReconnectScreen({
    courseTitle,
    message,
    reconnecting,
    onReconnect,
    onExit
}: ReconnectScreenProps) {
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

                {/* CONNECTION STATUS HEADER */}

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
                            <path d="m3 3 18 18" />
                            <path d="M16.7 11.7a10 10 0 0 1 2.3 1.5" />
                            <path d="M5 13.2a10 10 0 0 1 5.1-2.5" />
                            <path d="M2 9a16 16 0 0 1 4-2.5" />
                            <path d="M10.5 5.1A16 16 0 0 1 22 9" />
                            <path d="M8.5 16.5a5 5 0 0 1 7 0" />
                            <path d="M12 20h.01" />
                        </svg>
                    </div>

                    <span className="
                        text-xs font-semibold uppercase
                        tracking-widest text-amber-700
                    ">
                        Connection Status
                    </span>

                    <h2 className="
                        text-2xl font-bold tracking-tight
                        text-slate-900 sm:text-3xl
                    ">
                        Connection interrupted
                    </h2>

                    <p className="
                        break-words text-sm font-medium
                        leading-relaxed text-slate-600
                    ">
                        {courseTitle}
                    </p>
                </div>

                {/* CONNECTION INFORMATION */}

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

                        <div className="min-w-0 flex-1 space-y-2">
                            <h3 className="text-sm font-semibold text-amber-900">
                                Connection needs attention
                            </h3>

                            <p className="
                                whitespace-pre-wrap break-words
                                text-sm leading-7 text-amber-800
                            ">
                                {message}
                            </p>

                            <p className="text-xs leading-relaxed text-amber-700">
                                Select Reconnect to attempt to restore
                                your training connection.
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
                            disabled={reconnecting}
                            onClick={() => void onReconnect()}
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
                                disabled:opacity-60
                            "
                        >
                            {reconnecting ? (
                                <span
                                    className="
                                        h-4 w-4 animate-spin
                                        rounded-full
                                        border-2 border-white/40
                                        border-t-white
                                        motion-reduce:animate-none
                                    "
                                    aria-hidden="true"
                                />
                            ) : (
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
                            )}

                            {reconnecting
                                ? "Reconnecting…"
                                : "Reconnect"}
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