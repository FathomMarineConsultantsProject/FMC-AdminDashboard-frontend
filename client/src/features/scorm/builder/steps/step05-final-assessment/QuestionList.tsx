import type { QuestionForm } from "./assessment.types";

import QuestionEditor from "./QuestionEditor";

interface QuestionListProps {
    questions: QuestionForm[];
    onChange: (q: QuestionForm[]) => void;
}


// =====================================================
// SHARED ACTION BUTTON STYLES
// =====================================================

const iconButtonClass = `
    inline-flex h-9 w-9
    shrink-0
    items-center justify-center
    rounded-lg
    border border-slate-200
    bg-white/90
    text-slate-600
    transition-all duration-200
    hover:border-teal-200
    hover:bg-teal-50
    hover:text-teal-700
    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-teal-500
    disabled:cursor-not-allowed
    disabled:opacity-35
`;


export default function QuestionList({
    questions,
    onChange
}: QuestionListProps) {


    // =================================================
    // EXISTING QUESTION REORDER LOGIC — UNCHANGED
    // =================================================

    function move(i: number, j: number) {

        const a = [...questions];

        [a[i], a[j]] = [a[j], a[i]];

        onChange(a);
    }


    return (

        <div className="min-w-0 space-y-5">

            {/* =========================================
                EMPTY STATE
            ========================================= */}

            {questions.length === 0 && (

                <div className="
                    flex flex-col
                    items-center justify-center gap-4
                    rounded-xl
                    border border-slate-200/80
                    bg-gradient-to-br
                    from-emerald-50/40
                    via-white/80
                    to-sky-50/50
                    px-6 py-12
                    text-center
                ">

                    <div className="
                        flex h-16 w-16
                        items-center justify-center
                        rounded-2xl
                        border border-teal-100
                        bg-gradient-to-br
                        from-emerald-100
                        to-teal-50
                        text-teal-700
                    ">

                        <svg
                            width="30"
                            height="30"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <circle cx="12" cy="12" r="9" />

                            <path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 2.5-3 4" />

                            <path d="M12 17h.01" />
                        </svg>

                    </div>

                    <div className="max-w-md space-y-2">

                        <h3 className="text-base font-semibold text-slate-800">
                            No questions added yet
                        </h3>

                        <p className="text-sm leading-relaxed text-slate-500">
                            Add your first assessment question and
                            define its correct answer.
                        </p>

                    </div>

                </div>

            )}


            {/* =========================================
                EXISTING QUESTION LIST
            ========================================= */}

            {questions.map((q, i) => (

                <article
                    key={q.key}
                    className="
                        min-w-0
                        overflow-hidden
                        rounded-xl
                        border border-slate-200/80
                        bg-white/90
                        shadow-[0_2px_10px_rgba(15,23,42,0.025)]
                        transition-shadow duration-200
                        hover:shadow-[0_4px_16px_rgba(15,23,42,0.05)]
                    "
                >

                    {/* =================================
                        QUESTION CARD HEADER
                    ================================= */}

                    <div className="
                        flex flex-wrap
                        items-center justify-between gap-4
                        border-b border-slate-200/70
                        bg-gradient-to-r
                        from-emerald-50/80
                        via-white/60
                        to-sky-50/60
                        px-4 py-4
                        sm:px-6
                    ">

                        {/* QUESTION NUMBER */}

                        <div className="flex min-w-0 flex-1 items-center gap-3">

                            <div className="
                                flex h-11 w-11
                                shrink-0
                                items-center justify-center
                                rounded-xl
                                border border-teal-100
                                bg-gradient-to-br
                                from-emerald-100
                                to-teal-50
                                text-sm font-semibold
                                tabular-nums
                                text-teal-800
                            ">

                                {String(i + 1).padStart(2, "0")}

                            </div>

                            <div className="min-w-0">

                                <h4 className="text-sm font-semibold text-slate-800">
                                    Question {i + 1}
                                </h4>

                                <p className="mt-1 text-xs text-slate-500">
                                    Single correct answer
                                </p>

                            </div>

                        </div>


                        {/* QUESTION ACTIONS */}

                        <div className="flex flex-wrap items-center gap-2">

                            {/* MOVE UP */}

                            <button
                                type="button"
                                disabled={i === 0}
                                onClick={() => move(i, i - 1)}
                                className={iconButtonClass}
                                title="Move question up"
                                aria-label={`Move question ${i + 1} up`}
                            >

                                <svg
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
                                    <path d="M12 19V5" />
                                    <path d="m5 12 7-7 7 7" />
                                </svg>

                            </button>


                            {/* MOVE DOWN */}

                            <button
                                type="button"
                                disabled={i === questions.length - 1}
                                onClick={() => move(i, i + 1)}
                                className={iconButtonClass}
                                title="Move question down"
                                aria-label={`Move question ${i + 1} down`}
                            >

                                <svg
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
                                    <path d="M12 5v14" />
                                    <path d="m19 12-7 7-7-7" />
                                </svg>

                            </button>


                            {/* ACTION SEPARATOR */}

                            <span
                                className="mx-1 hidden h-6 w-px bg-slate-200 sm:block"
                                aria-hidden="true"
                            />


                            {/* REMOVE QUESTION */}

                            <button
                                type="button"
                                onClick={() =>
                                    onChange(
                                        questions.filter(
                                            x => x.key !== q.key
                                        )
                                    )
                                }
                                className="
                                    inline-flex h-9
                                    items-center justify-center gap-2
                                    rounded-lg
                                    border border-red-100
                                    bg-white/90
                                    px-3
                                    text-xs font-medium text-red-600
                                    transition-colors duration-200
                                    hover:border-red-200
                                    hover:bg-red-50
                                    hover:text-red-700
                                    focus-visible:outline-none
                                    focus-visible:ring-2
                                    focus-visible:ring-red-400
                                    disabled:cursor-not-allowed
                                    disabled:opacity-40
                                "
                            >

                                <svg
                                    width="16"
                                    height="16"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.7"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                >
                                    <path d="M3 6h18M8 6V4h8v2" />
                                    <path d="M19 6l-1 14H6L5 6" />
                                    <path d="M10 10v6M14 10v6" />
                                </svg>

                                Remove

                            </button>

                        </div>

                    </div>


                    {/* =================================
                        EXISTING QUESTION EDITOR
                    ================================= */}

                    <div className="min-w-0 p-4 sm:p-6">

                        <QuestionEditor
                            question={q}
                            onChange={v =>
                                onChange(
                                    questions.map(
                                        x =>
                                            x.key === v.key
                                                ? v
                                                : x
                                    )
                                )
                            }
                        />

                    </div>

                </article>

            ))}

        </div>
    );
}