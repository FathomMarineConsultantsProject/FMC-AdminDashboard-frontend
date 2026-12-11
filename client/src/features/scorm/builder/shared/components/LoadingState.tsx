export default function LoadingState() {
    return (
        <div
            role="status"
            className="
                flex min-h-[320px] w-full
                items-center justify-center
                rounded-2xl
                border border-slate-200/80
                bg-gradient-to-br
                from-emerald-50/70
                via-white
                to-sky-50/70
                px-6 py-12
            "
        >
            <div className="
                flex max-w-sm flex-col
                items-center gap-5
                text-center
            ">

                {/* LOADING INDICATOR */}

                <div className="
                    relative flex h-20 w-20
                    items-center justify-center
                    rounded-2xl
                    border border-teal-100
                    bg-white/90
                    shadow-sm
                ">

                    <div
                        className="
                            absolute h-14 w-14
                            rounded-full
                            border-[3px] border-teal-100
                        "
                        aria-hidden="true"
                    />

                    <div
                        className="
                            absolute h-14 w-14
                            animate-spin
                            rounded-full
                            border-[3px] border-transparent
                            border-t-teal-600
                            border-r-emerald-400
                            motion-reduce:animate-none
                        "
                        aria-hidden="true"
                    />

                    <svg
                        width="24"
                        height="24"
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

                {/* LOADING MESSAGE */}

                <div className="space-y-2">

                    <h3 className="
                        text-lg font-semibold
                        tracking-tight text-slate-800
                    ">
                        Loading E-Module…
                    </h3>

                    <p className="
                        text-sm leading-relaxed
                        text-slate-500
                    ">
                        Preparing your E-module content.
                    </p>

                </div>

                {/* ANIMATED LOADING DOTS */}

                <div
                    className="flex items-center gap-1.5"
                    aria-hidden="true"
                >
                    <span className="
                        h-2 w-2 rounded-full bg-emerald-400
                        animate-bounce
                        motion-reduce:animate-none
                    " />

                    <span className="
                        h-2 w-2 rounded-full bg-teal-500
                        animate-bounce [animation-delay:150ms]
                        motion-reduce:animate-none
                    " />

                    <span className="
                        h-2 w-2 rounded-full bg-teal-600
                        animate-bounce [animation-delay:300ms]
                        motion-reduce:animate-none
                    " />
                </div>

            </div>
        </div>
    );
}