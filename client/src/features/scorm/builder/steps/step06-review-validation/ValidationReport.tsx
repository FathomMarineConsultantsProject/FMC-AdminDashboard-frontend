import type {
    ValidationReport as Report
} from "./validation.types";

interface ValidationReportProps {
    report?: Report;
}

export default function ValidationReport({
    report
}: ValidationReportProps) {

    // =================================================
    // VALIDATION PENDING
    // =================================================

    if (!report) {

        return (

            <section className="
                min-w-0
                overflow-hidden
                rounded-xl
                border border-slate-200/80
                bg-white/85
            ">

                {/* VALIDATION HEADER */}

                <div className="
                    flex flex-wrap
                    items-center justify-between gap-3
                    border-b border-slate-200/70
                    bg-gradient-to-r
                    from-emerald-50/70
                    via-white/60
                    to-sky-50/60
                    px-5 py-4
                ">

                    <div className="flex items-center gap-3">

                        <div className="
                            flex h-10 w-10
                            shrink-0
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
                                <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
                                <path d="m9 12 2 2 4-4" />
                            </svg>

                        </div>

                        <div>

                            <h3 className="text-base font-semibold text-slate-800">
                                Course Validation
                            </h3>

                            <p className="mt-1 text-xs text-slate-500">
                                Check the complete E-module.
                            </p>

                        </div>

                    </div>

                    <span className="
                        inline-flex items-center gap-1.5
                        rounded-full
                        border border-slate-200
                        bg-white/80
                        px-3 py-1.5
                        text-xs font-medium
                        text-slate-500
                    ">

                        <span
                            className="h-1.5 w-1.5 rounded-full bg-slate-400"
                            aria-hidden="true"
                        />

                        Pending

                    </span>

                </div>


                {/* PENDING VALIDATION MESSAGE */}

                <div className="p-5">

                    <div className="
                        flex items-start gap-4
                        rounded-lg
                        border border-sky-100
                        bg-sky-50/50
                        px-4 py-4
                    ">

                        <div className="
                            flex h-10 w-10
                            shrink-0
                            items-center justify-center
                            rounded-lg
                            bg-sky-100/70
                            text-sky-700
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
                                aria-hidden="true"
                            >
                                <circle cx="12" cy="12" r="9" />
                                <path d="M12 7v5l3 2" />
                            </svg>

                        </div>

                        <div className="min-w-0 space-y-1.5">

                            <h4 className="text-sm font-semibold text-slate-800">
                                Ready for validation
                            </h4>

                            <p className="text-sm leading-relaxed text-slate-600">
                                Save &amp; Next validates the complete course.
                            </p>

                            <p className="text-xs leading-relaxed text-slate-500">
                                Any validation errors or warnings will
                                be displayed here.
                            </p>

                        </div>

                    </div>

                </div>

            </section>
        );
    }


    // =================================================
    // EXISTING VALIDATION RESULT
    // =================================================

    const isValid = report.valid;


    return (

        <section className="
            min-w-0
            overflow-hidden
            rounded-xl
            border border-slate-200/80
            bg-white/85
        ">

            {/* =========================================
                VALIDATION HEADER
            ========================================= */}

            <div className="
                flex flex-wrap
                items-center justify-between gap-3
                border-b border-slate-200/70
                bg-gradient-to-r
                from-emerald-50/70
                via-white/60
                to-sky-50/60
                px-5 py-4
            ">

                <div className="flex items-center gap-3">

                    <div className="
                        flex h-10 w-10
                        shrink-0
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
                            <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
                            <path d="m9 12 2 2 4-4" />
                        </svg>

                    </div>

                    <div>

                        <h3 className="text-base font-semibold text-slate-800">
                            Course Validation
                        </h3>

                        <p className="mt-1 text-xs text-slate-500">
                            Review the course validation results.
                        </p>

                    </div>

                </div>


                {/* VALIDATION STATUS */}

                <span className={`
                    inline-flex items-center gap-1.5
                    rounded-full
                    border
                    px-3 py-1.5
                    text-xs font-medium

                    ${
                        isValid
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-red-200 bg-red-50 text-red-700"
                    }
                `}>

                    <span
                        className={`
                            h-1.5 w-1.5 rounded-full

                            ${
                                isValid
                                    ? "bg-emerald-500"
                                    : "bg-red-500"
                            }
                        `}
                        aria-hidden="true"
                    />

                    {isValid ? "Passed" : "Failed"}

                </span>

            </div>


            {/* =========================================
                VALIDATION BODY
            ========================================= */}

            <div className="space-y-5 p-5">

                {/* VALIDATION RESULT MESSAGE */}

                <div className={`
                    flex items-start gap-4
                    rounded-xl border
                    px-4 py-4

                    ${
                        isValid
                            ? "border-emerald-200/80 bg-emerald-50/60"
                            : "border-red-200/80 bg-red-50/60"
                    }
                `}>

                    <div className={`
                        flex h-11 w-11
                        shrink-0
                        items-center justify-center
                        rounded-lg

                        ${
                            isValid
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-red-100 text-red-700"
                        }
                    `}>

                        <svg
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >

                            <circle cx="12" cy="12" r="9" />

                            {isValid ? (

                                <path d="m8 12 3 3 5-6" />

                            ) : (

                                <path d="m9 9 6 6m0-6-6 6" />

                            )}

                        </svg>

                    </div>

                    <div className="min-w-0 space-y-1.5">

                        <h4 className={`
                            text-base font-semibold

                            ${
                                isValid
                                    ? "text-emerald-900"
                                    : "text-red-900"
                            }
                        `}>

                            {isValid
                                ? "Validation passed"
                                : "Validation failed"}

                        </h4>

                        <p className={`
                            text-sm leading-relaxed

                            ${
                                isValid
                                    ? "text-emerald-800"
                                    : "text-red-800"
                            }
                        `}>

                            {isValid
                                ? "Your E-module has passed validation."
                                : "Review the validation issues listed below."}

                        </p>

                    </div>

                </div>


                {/* =====================================
                    VALIDATION SUMMARY COUNTS
                ===================================== */}

                <div className="grid grid-cols-2 gap-3">

                    {/* ERROR COUNT */}

                    <div className="
                        flex flex-wrap
                        items-center justify-between gap-2
                        rounded-lg
                        border border-red-100
                        bg-red-50/30
                        px-4 py-3.5
                    ">

                        <span className="
                            text-sm font-medium
                            text-red-700
                        ">
                            Errors
                        </span>

                        <span className="
                            text-xl font-semibold
                            tabular-nums
                            text-red-700
                        ">
                            {report.errors.length}
                        </span>

                    </div>


                    {/* WARNING COUNT */}

                    <div className="
                        flex flex-wrap
                        items-center justify-between gap-2
                        rounded-lg
                        border border-amber-100
                        bg-amber-50/40
                        px-4 py-3.5
                    ">

                        <span className="
                            text-sm font-medium
                            text-amber-700
                        ">
                            Warnings
                        </span>

                        <span className="
                            text-xl font-semibold
                            tabular-nums
                            text-amber-700
                        ">
                            {report.warnings.length}
                        </span>

                    </div>

                </div>


                {/* =====================================
                    VALIDATION ERRORS
                ===================================== */}

                {report.errors.length > 0 && (

                    <div className="min-w-0 space-y-3">

                        <div className="flex items-center gap-2">

                            <svg
                                width="18"
                                height="18"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="text-red-600"
                                aria-hidden="true"
                            >
                                <circle cx="12" cy="12" r="9" />
                                <path d="M12 8v4M12 16h.01" />
                            </svg>

                            <h4 className="text-sm font-semibold text-red-800">
                                Validation Errors
                            </h4>

                        </div>


                        {report.errors.map((x, i) => (

                            <div
                                key={i}
                                className="
                                    flex min-w-0
                                    items-start gap-3
                                    rounded-lg
                                    border border-red-200/70
                                    bg-red-50/40
                                    px-4 py-3.5
                                "
                            >

                                <div className="
                                    flex h-7 w-7
                                    shrink-0
                                    items-center justify-center
                                    rounded-md
                                    bg-red-100
                                    text-red-700
                                ">

                                    <svg
                                        width="16"
                                        height="16"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="1.8"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        aria-hidden="true"
                                    >
                                        <circle cx="12" cy="12" r="9" />
                                        <path d="M12 8v4M12 16h.01" />
                                    </svg>

                                </div>

                                <div className="min-w-0 flex-1 space-y-2">

                                    {/* EXISTING ERROR MESSAGE */}

                                    <p className="
                                        break-words
                                        text-sm font-medium
                                        leading-relaxed
                                        text-red-900
                                    ">
                                        {x.message}
                                    </p>


                                    {/* EXISTING ERROR PATH */}

                                    <p className="
                                        break-all
                                        rounded-md
                                        border border-red-100
                                        bg-white/80
                                        px-2.5 py-1.5
                                        font-mono text-[11px]
                                        leading-relaxed
                                        text-red-700
                                    ">
                                        {x.path}
                                    </p>

                                </div>

                            </div>

                        ))}

                    </div>

                )}


                {/* =====================================
                    VALIDATION WARNINGS
                ===================================== */}

                {report.warnings.length > 0 && (

                    <div className="min-w-0 space-y-3">

                        <div className="flex items-center gap-2">

                            <svg
                                width="18"
                                height="18"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="text-amber-600"
                                aria-hidden="true"
                            >
                                <path d="M10.3 3.9 2.6 17a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
                                <path d="M12 9v4M12 17h.01" />
                            </svg>

                            <h4 className="text-sm font-semibold text-amber-800">
                                Validation Warnings
                            </h4>

                        </div>


                        {report.warnings.map((x, i) => (

                            <div
                                key={i}
                                className="
                                    flex min-w-0
                                    items-start gap-3
                                    rounded-lg
                                    border border-amber-200/80
                                    bg-amber-50/50
                                    px-4 py-3.5
                                "
                            >

                                <div className="
                                    flex h-7 w-7
                                    shrink-0
                                    items-center justify-center
                                    rounded-md
                                    bg-amber-100
                                    text-amber-700
                                ">

                                    <svg
                                        width="16"
                                        height="16"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="1.8"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        aria-hidden="true"
                                    >
                                        <path d="M10.3 3.9 2.6 17a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
                                        <path d="M12 9v4M12 17h.01" />
                                    </svg>

                                </div>

                                <div className="min-w-0 flex-1 space-y-2">

                                    {/* EXISTING WARNING MESSAGE */}

                                    <p className="
                                        break-words
                                        text-sm font-medium
                                        leading-relaxed
                                        text-amber-900
                                    ">
                                        {x.message}
                                    </p>


                                    {/* EXISTING WARNING PATH */}

                                    <p className="
                                        break-all
                                        rounded-md
                                        border border-amber-100
                                        bg-white/80
                                        px-2.5 py-1.5
                                        font-mono text-[11px]
                                        leading-relaxed
                                        text-amber-700
                                    ">
                                        {x.path}
                                    </p>

                                </div>

                            </div>

                        ))}

                    </div>

                )}

            </div>

        </section>
    );
}