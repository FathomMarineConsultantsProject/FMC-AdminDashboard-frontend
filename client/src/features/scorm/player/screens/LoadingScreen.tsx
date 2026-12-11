interface LoadingScreenProps {
    title?: string;
    message?: string;
}

export default function LoadingScreen({
    title = "Loading",
    message
}: LoadingScreenProps) {
    return (
        <main
            role="status"
            className="
                flex min-h-screen w-full
                items-center justify-center
                bg-gradient-to-br
                from-emerald-50/80 via-white to-sky-50/80
                px-4 py-10
            "
        >
            <section className="
                flex w-full max-w-md flex-col
                items-center gap-6
                rounded-2xl border border-slate-200/80
                bg-white/90 px-6 py-12
                text-center shadow-sm sm:px-10
            ">

                {/* ANIMATED LOADING INDICATOR */}

                <div className="
                    relative flex h-24 w-24
                    items-center justify-center
                    rounded-2xl border border-teal-100
                    bg-gradient-to-br
                    from-emerald-50 to-sky-50
                ">
                    <span
                        className="
                            absolute h-[72px] w-[72px]
                            rounded-full border-[3px]
                            border-teal-100
                        "
                        aria-hidden="true"
                    />

                    <span
                        className="
                            absolute h-[72px] w-[72px]
                            animate-spin rounded-full
                            border-[3px] border-transparent
                            border-t-teal-600
                            border-r-emerald-400
                            motion-reduce:animate-none
                        "
                        aria-hidden="true"
                    />

                    <svg
                        width="30"
                        height="30"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="text-teal-700"
                        aria-hidden="true"
                    >
                        <path d="m12 3 10 5-10 5L2 8l10-5Z" />
                        <path d="M6 10v6c3 3 9 3 12 0v-6" />
                        <path d="M22 8v6" />
                    </svg>
                </div>

                {/* EXISTING LOADING CONTENT */}

                <div className="space-y-3">
                    <h2 className="
                        break-words text-xl font-semibold
                        tracking-tight text-slate-900
                        sm:text-2xl
                    ">
                        {title}
                    </h2>

                    <p className="
                        whitespace-pre-wrap break-words
                        text-sm leading-7 text-slate-500
                    ">
                        {message}
                    </p>
                </div>

                {/* DECORATIVE LOADING DOTS */}

                <div
                    className="flex items-center gap-2"
                    aria-hidden="true"
                >
                    <span className="
                        h-2 w-2 animate-bounce rounded-full
                        bg-emerald-400
                        motion-reduce:animate-none
                    " />

                    <span className="
                        h-2 w-2 animate-bounce rounded-full
                        bg-teal-500 [animation-delay:150ms]
                        motion-reduce:animate-none
                    " />

                    <span className="
                        h-2 w-2 animate-bounce rounded-full
                        bg-teal-700 [animation-delay:300ms]
                        motion-reduce:animate-none
                    " />
                </div>

            </section>
        </main>
    );
}