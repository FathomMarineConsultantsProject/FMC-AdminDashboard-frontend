import type {
    WizardForm
} from "../../shared/types/wizard.types";

interface CourseSummaryProps {
    form: WizardForm;
}


// =====================================================
// COURSE SUMMARY
// =====================================================

export default function CourseSummary({
    form: f
}: CourseSummaryProps) {

    // Existing calculation — unchanged.

    const totalBlocks = f.lessons.reduce(
        (n, l) => n + l.blocks.length,
        0
    );


    return (

        <div className="min-w-0 space-y-6">

            {/* =========================================
                COURSE OVERVIEW
            ========================================= */}

            <section className="
                overflow-hidden
                rounded-xl
                border border-slate-200/80
                bg-white/85
                shadow-[0_2px_10px_rgba(15,23,42,0.025)]
            ">

                {/* COURSE HEADER */}

                <div className="
                    border-b border-slate-200/70
                    bg-gradient-to-r
                    from-emerald-50/80
                    via-white/60
                    to-sky-50/60
                    px-5 py-5
                    sm:px-6
                ">

                    <div className="flex items-start gap-4">

                        <div className="
                            flex h-14 w-14
                            shrink-0
                            items-center justify-center
                            rounded-xl
                            border border-teal-100
                            bg-gradient-to-br
                            from-emerald-100
                            to-teal-50
                            text-teal-700
                        ">

                            <svg
                                width="28"
                                height="28"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.6"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                            >
                                <path d="m12 3 10 5-10 5L2 8l10-5Z" />
                                <path d="M6 10v6c3 3 9 3 12 0v-6" />
                                <path d="M22 8v6" />
                            </svg>

                        </div>

                        <div className="min-w-0 flex-1">

                            <p className="
                                text-[11px]
                                font-semibold
                                uppercase tracking-wider
                                text-teal-700
                            ">
                                Course Overview
                            </p>

                            <h3 className="
                                mt-1.5
                                break-words
                                text-xl font-semibold
                                tracking-tight
                                text-slate-900
                            ">
                                {f.course.title}
                            </h3>

                            <div className="mt-3 flex flex-wrap items-center gap-2">

                                <span className="
                                    text-xs
                                    font-medium
                                    text-slate-500
                                ">
                                    Department
                                </span>

                                <span className="
                                    rounded-md
                                    border border-teal-100
                                    bg-white/80
                                    px-2.5 py-1
                                    text-xs font-medium
                                    text-teal-700
                                ">
                                    {f.course.category || "Not specified"}
                                </span>

                            </div>

                        </div>

                    </div>

                </div>


                {/* COURSE DESCRIPTION */}

                <div className="space-y-2 px-5 py-5 sm:px-6">

                    <h4 className="text-sm font-semibold text-slate-700">
                        Course Description
                    </h4>

                    <p className="
                        whitespace-pre-wrap
                        break-words
                        text-sm leading-7
                        text-slate-600
                    ">
                        {f.course.description}
                    </p>

                </div>

            </section>


            {/* =========================================
                COURSE STATISTICS
            ========================================= */}

            <div className="
                grid grid-cols-2
                gap-3
                lg:grid-cols-4
                lg:gap-4
            ">

                {/* TOTAL LESSONS */}

                <div className="
                    min-w-0
                    rounded-xl
                    border border-slate-200/80
                    bg-white/80
                    p-4
                    sm:p-5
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
                            <path d="m12 2 10 5-10 5L2 7l10-5Z" />
                            <path d="m2 12 10 5 10-5" />
                            <path d="m2 17 10 5 10-5" />
                        </svg>

                    </div>

                    <p className="
                        mt-4
                        text-2xl font-semibold
                        tabular-nums
                        text-slate-900
                        sm:text-3xl
                    ">
                        {f.lessons.length}
                    </p>

                    <p className="mt-1 text-xs font-medium text-slate-500">
                        Learning Lessons
                    </p>

                </div>


                {/* TOTAL CONTENT BLOCKS */}

                <div className="
                    min-w-0
                    rounded-xl
                    border border-slate-200/80
                    bg-white/80
                    p-4
                    sm:p-5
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
                            <rect x="3" y="3" width="7" height="7" rx="1" />
                            <rect x="14" y="3" width="7" height="7" rx="1" />
                            <rect x="3" y="14" width="7" height="7" rx="1" />
                            <rect x="14" y="14" width="7" height="7" rx="1" />
                        </svg>

                    </div>

                    <p className="
                        mt-4
                        text-2xl font-semibold
                        tabular-nums
                        text-slate-900
                        sm:text-3xl
                    ">
                        {totalBlocks}
                    </p>

                    <p className="mt-1 text-xs font-medium text-slate-500">
                        Content Blocks
                    </p>

                </div>


                {/* TOTAL QUESTIONS */}

                <div className="
                    min-w-0
                    rounded-xl
                    border border-slate-200/80
                    bg-white/80
                    p-4
                    sm:p-5
                ">

                    <div className="
                        flex h-10 w-10
                        items-center justify-center
                        rounded-lg
                        bg-indigo-50
                        text-indigo-600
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
                            <path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 2.5-3 4" />
                            <path d="M12 17h.01" />
                        </svg>

                    </div>

                    <p className="
                        mt-4
                        text-2xl font-semibold
                        tabular-nums
                        text-slate-900
                        sm:text-3xl
                    ">
                        {f.questions.length}
                    </p>

                    <p className="mt-1 text-xs font-medium text-slate-500">
                        Assessment Questions
                    </p>

                </div>


                {/* PASSING PERCENTAGE */}

                <div className="
                    min-w-0
                    rounded-xl
                    border border-slate-200/80
                    bg-white/80
                    p-4
                    sm:p-5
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
                            <circle cx="12" cy="12" r="9" />
                            <circle cx="12" cy="12" r="5" />
                            <circle cx="12" cy="12" r="1" />
                        </svg>

                    </div>

                    <p className="
                        mt-4
                        text-2xl font-semibold
                        tabular-nums
                        text-teal-700
                        sm:text-3xl
                    ">
                        {f.assessmentSettings.passing_percentage}%
                    </p>

                    <p className="mt-1 text-xs font-medium text-slate-500">
                        Passing Score
                    </p>

                </div>

            </div>


            {/* =========================================
                TARGET AUDIENCE
            ========================================= */}

            <section className="
                min-w-0
                overflow-hidden
                rounded-xl
                border border-slate-200/80
                bg-white/85
            ">

                {/* SECTION HEADER */}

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
                            <circle cx="9" cy="7" r="4" />
                            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                            <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                        </svg>

                    </div>

                    <div>

                        <h3 className="text-base font-semibold text-slate-800">
                            Target Audience
                        </h3>

                        <p className="mt-1 text-xs text-slate-500">
                            Selected ranks and ship types.
                        </p>

                    </div>

                </div>


                {/* TARGET AUDIENCE CONTENT */}

                <div className="
                    grid grid-cols-1
                    gap-5
                    p-5
                    md:grid-cols-2
                ">

                    {/* TARGET RANKS */}

                    <div className="
                        min-w-0 space-y-3
                        rounded-lg
                        border border-slate-200/80
                        bg-slate-50/40
                        p-4
                    ">

                        <div className="flex items-center justify-between gap-3">

                            <h4 className="text-sm font-semibold text-slate-700">
                                Target Ranks
                            </h4>

                            <span className="
                                shrink-0
                                text-xs
                                tabular-nums
                                text-slate-500
                            ">
                                {f.course.target_audience.length} selected
                            </span>

                        </div>

                        {f.course.target_audience.join(", ") ? (

                            <div className="flex flex-wrap gap-2">

                                {f.course.target_audience.map((rank, i) => (

                                    <span
                                        key={`${rank}-${i}`}
                                        className="
                                            max-w-full
                                            break-words
                                            rounded-md
                                            border border-teal-100
                                            bg-teal-50/70
                                            px-2.5 py-1.5
                                            text-xs font-medium
                                            text-teal-800
                                        "
                                    >
                                        {rank}
                                    </span>

                                ))}

                            </div>

                        ) : (

                            <p className="text-sm text-slate-500">
                                Not specified
                            </p>

                        )}

                    </div>


                    {/* TARGET SHIP TYPES */}

                    <div className="
                        min-w-0 space-y-3
                        rounded-lg
                        border border-slate-200/80
                        bg-slate-50/40
                        p-4
                    ">

                        <div className="flex items-center justify-between gap-3">

                            <h4 className="text-sm font-semibold text-slate-700">
                                Target Ship Types
                            </h4>

                            <span className="
                                shrink-0
                                text-xs
                                tabular-nums
                                text-slate-500
                            ">
                                {f.course.ship_types.length} selected
                            </span>

                        </div>

                        {f.course.ship_types.join(", ") ? (

                            <div className="flex flex-wrap gap-2">

                                {f.course.ship_types.map((shipType, i) => (

                                    <span
                                        key={`${shipType}-${i}`}
                                        className="
                                            max-w-full
                                            break-words
                                            rounded-md
                                            border border-sky-100
                                            bg-sky-50/70
                                            px-2.5 py-1.5
                                            text-xs font-medium
                                            text-sky-800
                                        "
                                    >
                                        {shipType}
                                    </span>

                                ))}

                            </div>

                        ) : (

                            <p className="text-sm text-slate-500">
                                Not specified
                            </p>

                        )}

                    </div>

                </div>

            </section>


            {/* =========================================
                LEARNING LESSON STRUCTURE
            ========================================= */}

            <section className="
                min-w-0
                overflow-hidden
                rounded-xl
                border border-slate-200/80
                bg-white/85
            ">

                {/* SECTION HEADER */}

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
                                <rect x="4" y="3" width="16" height="18" rx="2" />
                                <path d="M8 7h8M8 11h8M8 15h5" />
                            </svg>

                        </div>

                        <div>

                            <h3 className="text-base font-semibold text-slate-800">
                                Learning Lessons
                            </h3>

                            <p className="mt-1 text-xs text-slate-500">
                                Review the course content structure.
                            </p>

                        </div>

                    </div>

                    <span className="
                        rounded-md
                        border border-teal-100
                        bg-white/80
                        px-3 py-1.5
                        text-xs font-medium
                        text-teal-700
                    ">
                        {f.lessons.length} lessons
                    </span>

                </div>


                {/* LESSON LIST */}

                <div className="space-y-3 p-4 sm:p-5">

                    {f.lessons.length === 0 && (

                        <div className="
                            rounded-lg
                            border border-dashed
                            border-slate-200
                            bg-slate-50/50
                            px-4 py-8
                            text-center
                        ">

                            <p className="text-sm text-slate-500">
                                No learning lessons added.
                            </p>

                        </div>

                    )}

                    <ul className="space-y-3">

                        {f.lessons.map((l, i) => (

                            <li
                                key={l.key}
                                className="
                                    flex min-w-0
                                    flex-wrap
                                    items-center gap-3
                                    rounded-lg
                                    border border-slate-200/80
                                    bg-white
                                    px-4 py-3
                                "
                            >

                                {/* LESSON NUMBER */}

                                <span className="
                                    flex h-10 w-10
                                    shrink-0
                                    items-center justify-center
                                    rounded-lg
                                    border border-teal-100
                                    bg-gradient-to-br
                                    from-emerald-100/70
                                    to-teal-50
                                    text-sm font-semibold
                                    tabular-nums
                                    text-teal-700
                                ">
                                    {String(i + 1).padStart(2, "0")}
                                </span>


                                {/* LESSON TITLE */}

                                <div className="min-w-0 flex-1">

                                    <p className="
                                        break-words
                                        text-sm font-medium
                                        text-slate-800
                                    ">
                                        {l.title}
                                    </p>

                                    <p className="mt-1 text-xs text-slate-500">
                                        Learning lesson
                                    </p>

                                </div>


                                {/* CONTENT BLOCK COUNT */}

                                <span className="
                                    shrink-0
                                    rounded-md
                                    bg-slate-100
                                    px-3 py-1.5
                                    text-xs font-medium
                                    tabular-nums
                                    text-slate-600
                                ">
                                    {l.blocks.length}
                                    {" "}
                                    {l.blocks.length === 1
                                        ? "block"
                                        : "blocks"}
                                </span>

                            </li>

                        ))}

                    </ul>

                </div>

            </section>


            {/* =========================================
                FINAL ASSESSMENT SUMMARY
            ========================================= */}

            <section className="
                overflow-hidden
                rounded-xl
                border border-slate-200/80
                bg-white/85
            ">

                {/* ASSESSMENT HEADER */}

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
                            <rect x="5" y="3" width="14" height="18" rx="2" />
                            <path d="M9 8h6M9 12l2 2 4-4M9 17h6" />
                        </svg>

                    </div>

                    <div>

                        <h3 className="text-base font-semibold text-slate-800">
                            Final Assessment
                        </h3>

                        <p className="mt-1 text-xs text-slate-500">
                            Assessment configuration summary.
                        </p>

                    </div>

                </div>


                {/* ASSESSMENT DETAILS */}

                <div className="
                    grid grid-cols-1
                    gap-4
                    p-5
                    sm:grid-cols-2
                ">

                    <div className="
                        flex items-center justify-between gap-3
                        rounded-lg
                        border border-slate-200/80
                        bg-slate-50/50
                        px-4 py-4
                    ">

                        <span className="text-sm font-medium text-slate-600">
                            Total Questions
                        </span>

                        <span className="
                            text-xl font-semibold
                            tabular-nums
                            text-slate-800
                        ">
                            {f.questions.length}
                        </span>

                    </div>

                    <div className="
                        flex items-center justify-between gap-3
                        rounded-lg
                        border border-teal-100
                        bg-teal-50/50
                        px-4 py-4
                    ">

                        <span className="text-sm font-medium text-teal-800">
                            Passing Score
                        </span>

                        <span className="
                            text-xl font-semibold
                            tabular-nums
                            text-teal-700
                        ">
                            {f.assessmentSettings.passing_percentage}%
                        </span>

                    </div>

                </div>

            </section>

        </div>
    );
}