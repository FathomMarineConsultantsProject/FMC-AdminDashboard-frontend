import type { BlockForm } from "../block.types";

import OptionEditor from "../../step05-final-assessment/OptionEditor";

import type {
    QuestionOption
} from "../../../shared/api/builderApi.types";

type Props = {
    block: BlockForm;
    onChange: (b: BlockForm) => void;
};

export default function QuizEditor({
    block,
    onChange
}: Props) {

    const c = block.content;


    return (

        <div className="min-w-0 space-y-5">

            {/* EDITOR DESCRIPTION */}

            <div className="
                flex items-start gap-3
                rounded-lg
                border border-teal-100/80
                bg-gradient-to-r
                from-emerald-50/70
                to-sky-50/40
                px-3.5 py-3
            ">

                <div className="
                    flex h-9 w-9
                    shrink-0
                    items-center justify-center
                    rounded-lg
                    bg-teal-100/70
                    text-teal-700
                ">

                    <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        <circle cx="12" cy="12" r="9" />
                        <path d="m8 12 3 3 5-6" />
                    </svg>

                </div>

                <div className="space-y-1">

                    <h4 className="text-sm font-semibold text-teal-900">
                        Knowledge Check
                    </h4>

                    <p className="text-xs leading-relaxed text-slate-600">
                        Add a question to help learners check
                        their understanding of the lesson.
                    </p>

                </div>

            </div>


            {/* QUESTION INPUT */}

            <label className="block space-y-2">

                <span className="text-sm font-medium text-slate-700">
                    Question
                </span>

                <textarea
                    rows={3}
                    className="
                        block w-full
                        rounded-lg
                        border border-slate-200
                        bg-white
                        px-3.5 py-3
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
                    placeholder="Enter your knowledge check question..."
                    value={String(c.question ?? "")}
                    onChange={e =>
                        onChange({
                            ...block,
                            content: {
                                ...c,
                                question: e.target.value
                            }
                        })
                    }
                />

            </label>


            {/* ANSWER OPTIONS */}

            <div className="
                min-w-0
                overflow-hidden
                rounded-xl
                border border-slate-200/80
                bg-white
            ">

                {/* OPTIONS HEADER */}

                <div className="
                    border-b border-slate-200/70
                    bg-gradient-to-r
                    from-emerald-50/60
                    via-white
                    to-sky-50/50
                    px-4 py-3
                ">

                    <h4 className="text-sm font-semibold text-slate-700">
                        Answer Options
                    </h4>

                    <p className="mt-1 text-xs leading-relaxed text-slate-500">
                        Enter the available answers and identify
                        the correct answer.
                    </p>

                </div>


                {/* EXISTING OPTION EDITOR */}

                <div className="min-w-0 p-4">

                    <OptionEditor

                        name={block.key}

                        options={
                            Array.isArray(c.options)
                                ? c.options as QuestionOption[]
                                : []
                        }

                        correct={
                            Array.isArray(c.correct_answer)
                                ? c.correct_answer as string[]
                                : []
                        }

                        onChange={(options, correct_answer) =>
                            onChange({
                                ...block,
                                content: {
                                    ...c,
                                    options,
                                    correct_answer
                                }
                            })
                        }

                    />

                </div>

            </div>

        </div>
    );
}