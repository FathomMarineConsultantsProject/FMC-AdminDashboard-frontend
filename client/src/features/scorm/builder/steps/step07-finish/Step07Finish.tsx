import { useWizard } from "../../wizard/WizardContext";
import CourseSummary from "../step06-review-validation/CourseSummary";

export default function Step07Finish() {
    const { form } = useWizard();

    return (
        <section className="min-w-0 space-y-6">

            {/* SECTION HEADER */}

            <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                    <h2 className="text-xl font-semibold tracking-tight text-slate-900 md:text-2xl">
                        Save &amp; Finish
                    </h2>

                    <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
                        Review your E-module and complete the creation process.
                    </p>
                </div>

                <span className="inline-flex items-center gap-2 rounded-lg border border-teal-100 bg-teal-50/70 px-3.5 py-2.5 text-xs font-medium text-teal-700">
                    <span className="h-2 w-2 rounded-full bg-teal-500" />
                    Final Step
                </span>
            </div>

            {/* FINAL STEP BANNER */}

            <div className="
                relative overflow-hidden
                rounded-2xl
                border border-teal-100/80
                bg-gradient-to-br
                from-emerald-50
                via-white/80
                to-sky-50
                px-6 py-8
                sm:px-8 sm:py-10
            ">
                <div className="flex flex-col items-center gap-5 text-center">

                    {/* COMPLETION ICON */}

                    <div className="
                        flex h-20 w-20
                        items-center justify-center
                        rounded-2xl
                        border border-teal-200/70
                        bg-gradient-to-br
                        from-emerald-100
                        to-teal-50
                        text-teal-700
                        shadow-sm
                    ">
                        <svg
                            width="40"
                            height="40"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <rect
                                x="4"
                                y="3"
                                width="16"
                                height="18"
                                rx="2"
                            />
                            <path d="M8 7h8" />
                            <path d="M8 11h4" />
                            <path d="m8 16 3 3 5-6" />
                        </svg>
                    </div>

                    <div className="max-w-xl space-y-2">
                        <h3 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
                            You're Almost Done!
                        </h3>

                        <p className="text-sm leading-relaxed text-slate-500">
                            You have reached the final step of your E-module
                            creation. Review the course summary below and
                            select Save &amp; Finish to complete the process.
                        </p>
                    </div>

                    <span className="
                        inline-flex items-center gap-2
                        rounded-full
                        border border-teal-100
                        bg-white/80
                        px-4 py-2
                        text-xs font-medium text-teal-700
                    ">
                        <span className="h-2 w-2 rounded-full bg-teal-500" />
                        Ready for final submission
                    </span>

                </div>
            </div>

            {/* EXISTING COURSE SUMMARY */}

            <div className="space-y-4">
                <div>
                    <h3 className="text-lg font-semibold tracking-tight text-slate-900">
                        Final Course Summary
                    </h3>

                    <p className="mt-1 text-xs leading-relaxed text-slate-500">
                        Review the information included in your E-module.
                    </p>
                </div>

                <CourseSummary form={form} />
            </div>

            {/* SAVE AND FINISH INFORMATION */}

            <section className="
                min-w-0 overflow-hidden
                rounded-xl
                border border-slate-200/80
                bg-white/85
            ">

                {/* INFORMATION HEADER */}

                <div className="
                    flex items-center gap-3
                    border-b border-slate-200/70
                    bg-gradient-to-r
                    from-emerald-50/70
                    via-white/60
                    to-sky-50/60
                    px-5 py-4
                ">
                    <div className="
                        flex h-10 w-10 shrink-0
                        items-center justify-center
                        rounded-lg
                        bg-teal-100/70
                        text-teal-700
                    ">
                        <svg
                            width="21"
                            height="21"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.7"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <circle cx="12" cy="12" r="9" />
                            <path d="M12 11v5M12 8h.01" />
                        </svg>
                    </div>

                    <div>
                        <h3 className="text-base font-semibold text-slate-800">
                            What Happens Next?
                        </h3>

                        <p className="mt-1 text-xs text-slate-500">
                            Complete and access your E-module.
                        </p>
                    </div>
                </div>

                {/* NEXT STEPS */}

                <div className="grid grid-cols-1 gap-4 p-5 md:grid-cols-3">

                    {/* SAVE CHANGES */}

                    <div className="
                        space-y-3
                        rounded-xl
                        border border-slate-200/80
                        bg-slate-50/40
                        p-4
                    ">
                        <div className="
                            flex h-10 w-10
                            items-center justify-center
                            rounded-lg
                            bg-emerald-50
                            text-emerald-700
                        ">
                            <svg
                                width="21"
                                height="21"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.7"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                            >
                                <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h12l4 4v12a2 2 0 0 1-2 2Z" />
                                <path d="M7 3v6h10V3M7 21v-8h10v8" />
                            </svg>
                        </div>

                        <h4 className="text-sm font-semibold text-slate-800">
                            Save Changes
                        </h4>

                        <p className="text-xs leading-relaxed text-slate-500">
                            Save any remaining changes made to your E-module.
                        </p>
                    </div>

                    {/* COURSE VALIDATION */}

                    <div className="
                        space-y-3
                        rounded-xl
                        border border-slate-200/80
                        bg-slate-50/40
                        p-4
                    ">
                        <div className="
                            flex h-10 w-10
                            items-center justify-center
                            rounded-lg
                            bg-teal-50
                            text-teal-700
                        ">
                            <svg
                                width="21"
                                height="21"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.7"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                            >
                                <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
                                <path d="m9 12 2 2 4-4" />
                            </svg>
                        </div>

                        <h4 className="text-sm font-semibold text-slate-800">
                            Validate E-Module
                        </h4>

                        <p className="text-xs leading-relaxed text-slate-500">
                            The existing validation process checks the
                            complete course before finishing.
                        </p>
                    </div>

                    {/* DOWNLOAD */}

                    <div className="
                        space-y-3
                        rounded-xl
                        border border-slate-200/80
                        bg-slate-50/40
                        p-4
                    ">
                        <div className="
                            flex h-10 w-10
                            items-center justify-center
                            rounded-lg
                            bg-sky-50
                            text-sky-700
                        ">
                            <svg
                                width="21"
                                height="21"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.7"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                            >
                                <path d="M12 3v12m-5-5 5 5 5-5" />
                                <path d="M4 16v4h16v-4" />
                            </svg>
                        </div>

                        <h4 className="text-sm font-semibold text-slate-800">
                            Download E-Module
                        </h4>

                        <p className="text-xs leading-relaxed text-slate-500">
                            Download is available from the E-Module listing.
                        </p>
                    </div>

                </div>
            </section>

            {/* FINAL SAVE INSTRUCTION */}

            <div className="
                flex items-start gap-3
                rounded-lg
                border border-teal-100/80
                bg-teal-50/50
                px-4 py-4
            ">
                <svg
                    width="19"
                    height="19"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="mt-0.5 shrink-0 text-teal-700"
                    aria-hidden="true"
                >
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 11v5M12 8h.01" />
                </svg>

                <p className="text-sm leading-relaxed text-teal-800">
                    Select <strong>Save &amp; Finish</strong> below to save
                    any remaining changes and validate the course.
                    Download is available from the E-Module listing.
                </p>
            </div>

        </section>
    );
}