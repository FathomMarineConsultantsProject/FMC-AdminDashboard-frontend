import { useWizard } from "../../wizard/WizardContext";

import CourseSummary from "./CourseSummary";
import ValidationReport from "./ValidationReport";

export default function Step06ReviewValidation() {

    const { form } = useWizard();

    return (
        <section className="min-w-0 space-y-6">

            {/* SECTION HEADER */}

            <div className="flex flex-wrap items-start justify-between gap-4">

                <div>
                    <h2 className="text-xl font-semibold tracking-tight text-slate-900 md:text-2xl">
                        Review &amp; Validation
                    </h2>

                    <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
                        Review your E-module information, learning
                        content and assessment before completing
                        the creation process.
                    </p>
                </div>

                <div className="
                    inline-flex items-center gap-2
                    rounded-lg
                    border border-teal-100
                    bg-teal-50/70
                    px-3.5 py-2.5
                    text-xs font-medium text-teal-700
                ">
                    <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        <rect x="5" y="4" width="14" height="17" rx="2" />
                        <path d="M9 4V2h6v2M9 12l2 2 4-4M9 17h6" />
                    </svg>

                    Course Review
                </div>

            </div>


            {/* EXISTING COURSE SUMMARY */}

            <CourseSummary form={form} />


            {/* EXISTING VALIDATION REPORT */}

            <ValidationReport report={form.report} />

        </section>
    );
}