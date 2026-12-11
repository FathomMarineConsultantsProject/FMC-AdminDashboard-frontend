import type { QuestionForm } from "./assessment.types";

import OptionEditor from "./OptionEditor";

interface QuestionEditorProps {
    question: QuestionForm;
    onChange: (q: QuestionForm) => void;
}


export default function QuestionEditor({
    question: q,
    onChange
}: QuestionEditorProps) {

    return (

        <div className="min-w-0 space-y-5">

            {/* =========================================
                QUESTION TEXT
            ========================================= */}

            <label className="block space-y-2">

                <span className="text-sm font-medium text-slate-700">
                    Question
                </span>

                <textarea
                    rows={3}
                    className="
                        block w-full
                        min-h-[95px]
                        rounded-lg
                        border border-slate-200
                        bg-white
                        px-4 py-3
                        text-sm
                        leading-relaxed
                        text-slate-800
                        placeholder:text-slate-400
                        outline-none
                        resize-y
                        transition-all duration-200
                        hover:border-slate-300
                        focus:border-teal-500
                        focus:ring-4
                        focus:ring-teal-500/10
                        disabled:cursor-not-allowed
                        disabled:opacity-60
                    "
                    placeholder="Enter your assessment question..."
                    value={q.question_text}
                    onChange={e =>
                        onChange({
                            ...q,
                            question_text: e.target.value
                        })
                    }
                />

            </label>


            {/* =========================================
                EXISTING ANSWER OPTIONS
            ========================================= */}

            <OptionEditor

                name={q.key}

                options={q.options}

                correct={q.correct_answer}

                onChange={(options, correct_answer) =>
                    onChange({
                        ...q,
                        options,
                        correct_answer
                    })
                }

            />


            {/* =========================================
                QUESTION MARKS
            ========================================= */}

            <div className="
                flex items-center justify-between gap-3
                border-t border-slate-100
                pt-4
            ">

                <p className="text-xs text-slate-500">
                    Select one correct answer for this question.
                </p>

                <span className="
                    inline-flex items-center gap-1.5
                    rounded-md
                    border border-teal-100
                    bg-teal-50/70
                    px-3 py-1.5
                    text-xs font-semibold
                    text-teal-700
                ">

                    <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        <path d="m12 3 2.5 5.5 6 .7-4.5 4.2 1.2 6-5.2-3-5.2 3 1.2-6-4.5-4.2 6-.7L12 3z" />
                    </svg>

                    1 mark

                </span>

            </div>

        </div>
    );
}