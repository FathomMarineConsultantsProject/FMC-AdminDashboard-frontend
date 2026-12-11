interface WizardFooterProps {

    step: number;

    saving: boolean;

    onPrevious: () => void;

    onNext: () => void;

    onExit: () => void;
}

export default function WizardFooter({

    step,

    saving,

    onPrevious,

    onNext,

    onExit

}: WizardFooterProps) {

    return (

        <footer

            className="
                mt-8
                flex flex-col
                gap-4
                border-t border-slate-200/80
                pt-6
                sm:flex-row
                sm:items-center
                sm:justify-between
            "

            aria-busy={saving}
        >

            {/* =========================================
                LEFT SECTION — EXIT
            ========================================= */}

            <button

                type="button"

                disabled={saving}

                onClick={onExit}

                className="
                    inline-flex
                    min-h-[44px]
                    items-center
                    justify-center
                    gap-2
                    rounded-lg
                    border border-slate-200
                    bg-white/80
                    px-5 py-2.5
                    text-sm
                    font-medium
                    text-slate-600
                    transition-all
                    duration-200
                    hover:border-slate-300
                    hover:bg-slate-50
                    hover:text-slate-900
                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-teal-500
                    focus-visible:ring-offset-2
                    disabled:cursor-not-allowed
                    disabled:opacity-40
                "
            >

                Exit

            </button>


            {/* =========================================
                RIGHT SECTION — NAVIGATION
            ========================================= */}

            <div

                className="
                    flex flex-col
                    gap-3
                    sm:flex-row
                    sm:items-center
                "
            >

                {/* =====================================
                    PREVIOUS BUTTON
                ===================================== */}

                <button

                    type="button"

                    disabled={
                        saving || step === 1
                    }

                    onClick={onPrevious}

                    className="
                        inline-flex
                        min-h-[44px]
                        items-center
                        justify-center
                        gap-2.5
                        rounded-lg
                        border border-slate-200
                        bg-white/90
                        px-5 py-2.5
                        text-sm
                        font-semibold
                        text-slate-700
                        transition-all
                        duration-200
                        hover:border-slate-300
                        hover:bg-slate-50
                        focus-visible:outline-none
                        focus-visible:ring-2
                        focus-visible:ring-teal-500
                        focus-visible:ring-offset-2
                        disabled:cursor-not-allowed
                        disabled:opacity-40
                    "
                >

                    <svg

                        xmlns="http://www.w3.org/2000/svg"

                        width="17"
                        height="17"

                        viewBox="0 0 24 24"

                        fill="none"

                        stroke="currentColor"

                        strokeWidth="1.8"

                        strokeLinecap="round"

                        strokeLinejoin="round"

                        aria-hidden="true"
                    >

                        <path d="m12 19-7-7 7-7" />

                        <path d="M19 12H5" />

                    </svg>

                    Previous

                </button>


                {/* =====================================
                    SAVE AND NEXT / SAVE AND FINISH
                ===================================== */}

                <button

                    type="button"

                    disabled={saving}

                    onClick={onNext}

                    className="
                        group
                        inline-flex
                        min-h-[44px]
                        min-w-[155px]
                        items-center
                        justify-center
                        gap-3
                        rounded-lg
                        border border-teal-600/20
                        bg-gradient-to-r
                        from-emerald-500
                        via-teal-600
                        to-teal-700
                        px-6 py-2.5
                        text-sm
                        font-semibold
                        text-white
                        shadow-[0_4px_12px_rgba(13,148,136,0.18)]
                        transition-all
                        duration-200
                        hover:from-emerald-600
                        hover:to-teal-800
                        hover:shadow-[0_6px_16px_rgba(13,148,136,0.25)]
                        active:scale-[0.98]
                        focus-visible:outline-none
                        focus-visible:ring-2
                        focus-visible:ring-teal-500
                        focus-visible:ring-offset-2
                        disabled:cursor-not-allowed
                        disabled:opacity-50
                        disabled:shadow-none
                    "
                >

                    {saving ? (

                        <>

                            {/* SAVING SPINNER */}

                            <svg

                                xmlns="http://www.w3.org/2000/svg"

                                width="18"
                                height="18"

                                viewBox="0 0 24 24"

                                fill="none"

                                className="animate-spin motion-reduce:animate-none"

                                aria-hidden="true"
                            >

                                <circle

                                    cx="12"
                                    cy="12"
                                    r="9"

                                    stroke="currentColor"

                                    strokeWidth="3"

                                    className="opacity-25"

                                />

                                <path

                                    d="M21 12a9 9 0 0 0-9-9"

                                    stroke="currentColor"

                                    strokeWidth="3"

                                    strokeLinecap="round"

                                    className="opacity-90"

                                />

                            </svg>

                            Saving…

                        </>

                    ) : (

                        <>

                            {
                                step === 7

                                    ? "Save & Finish"

                                    : "Save & Next"
                            }

                            {step === 7 ? (

                                <svg

                                    xmlns="http://www.w3.org/2000/svg"

                                    width="18"
                                    height="18"

                                    viewBox="0 0 24 24"

                                    fill="none"

                                    stroke="currentColor"

                                    strokeWidth="2"

                                    strokeLinecap="round"

                                    strokeLinejoin="round"

                                    aria-hidden="true"
                                >

                                    <path d="m5 12 4 4L19 6" />

                                </svg>

                            ) : (

                                <svg

                                    xmlns="http://www.w3.org/2000/svg"

                                    width="18"
                                    height="18"

                                    viewBox="0 0 24 24"

                                    fill="none"

                                    stroke="currentColor"

                                    strokeWidth="1.8"

                                    strokeLinecap="round"

                                    strokeLinejoin="round"

                                    aria-hidden="true"

                                    className="
                                        transition-transform
                                        duration-200
                                        group-hover:translate-x-0.5
                                    "
                                >

                                    <path d="M5 12h14" />

                                    <path d="m12 5 7 7-7 7" />

                                </svg>

                            )}

                        </>

                    )}

                </button>

            </div>

        </footer>
    );
}