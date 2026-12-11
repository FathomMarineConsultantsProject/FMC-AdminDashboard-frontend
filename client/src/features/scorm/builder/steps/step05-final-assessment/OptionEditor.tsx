import type {
    QuestionOption
} from "../../shared/api/builderApi.types";

interface OptionEditorProps {
    name: string;
    options: QuestionOption[];
    correct: string[];
    onChange: (
        options: QuestionOption[],
        correct: string[]
    ) => void;
}


export default function OptionEditor({
    name,
    options,
    correct,
    onChange
}: OptionEditorProps) {

    return (

        <div className="min-w-0 space-y-3">

            {/* =========================================
                ANSWER OPTIONS HEADER
            ========================================= */}

            <div className="flex flex-wrap items-start justify-between gap-3">

                <div>

                    <h4 className="text-sm font-semibold text-slate-700">
                        Answer Options
                    </h4>

                    <p className="mt-1 text-xs leading-relaxed text-slate-500">
                        Select exactly one correct answer.
                    </p>

                </div>

                <span className="
                    rounded-full
                    border border-slate-200
                    bg-slate-50
                    px-3 py-1
                    text-xs font-medium
                    tabular-nums text-slate-500
                ">

                    {options.length} Options

                </span>

            </div>


            {/* =========================================
                EXISTING ANSWER OPTIONS
            ========================================= */}

            <div className="min-w-0 space-y-3">

                {options.map((o, i) => {

                    // Existing correct-answer condition.

                    const isCorrect = correct[0] === o.id;

                    const optionLabel =
                        String.fromCharCode(65 + i);


                    return (

                        <div
                            key={o.id}
                            className={`
                                flex min-w-0
                                flex-wrap
                                items-center gap-3
                                rounded-xl
                                border
                                p-3
                                transition-all duration-200

                                ${
                                    isCorrect

                                        ? `
                                            border-emerald-300
                                            bg-gradient-to-r
                                            from-emerald-50/90
                                            to-teal-50/60
                                        `

                                        : `
                                            border-slate-200/80
                                            bg-white
                                            hover:border-slate-300
                                        `
                                }
                            `}
                        >

                            {/* =================================
                                CORRECT ANSWER RADIO BUTTON
                            ================================= */}

                            <label
                                title={`Mark option ${optionLabel} as correct`}
                                className="
                                    flex h-9 w-8
                                    shrink-0
                                    cursor-pointer
                                    items-center justify-center
                                    has-[:disabled]:cursor-not-allowed
                                "
                            >

                                <input
                                    type="radio"

                                    name={name}

                                    aria-label={`Correct option ${i + 1}`}

                                    checked={isCorrect}

                                    onChange={() =>
                                        onChange(options, [o.id])
                                    }

                                    className="
                                        h-5 w-5
                                        shrink-0
                                        cursor-pointer
                                        border-slate-300
                                        accent-teal-600
                                        focus-visible:outline-none
                                        focus-visible:ring-4
                                        focus-visible:ring-teal-500/20
                                        disabled:cursor-not-allowed
                                    "
                                />

                            </label>


                            {/* =================================
                                OPTION LETTER
                            ================================= */}

                            <span className={`
                                flex h-9 w-9
                                shrink-0
                                items-center justify-center
                                rounded-lg
                                border
                                text-sm font-semibold

                                ${
                                    isCorrect

                                        ? `
                                            border-teal-200
                                            bg-teal-100/80
                                            text-teal-800
                                        `

                                        : `
                                            border-slate-200
                                            bg-slate-50
                                            text-slate-500
                                        `
                                }
                            `}>

                                {optionLabel}

                            </span>


                            {/* =================================
                                EXISTING OPTION TEXT INPUT
                            ================================= */}

                            <input
                                type="text"

                                aria-label={`Option ${i + 1} text`}

                                className={`
                                    min-w-0
                                    flex-1
                                    basis-[120px]
                                    rounded-lg
                                    border
                                    bg-white/90
                                    px-3.5 py-2.5
                                    text-sm text-slate-800
                                    placeholder:text-slate-400
                                    outline-none
                                    transition-all duration-200
                                    focus:border-teal-500
                                    focus:ring-4
                                    focus:ring-teal-500/10
                                    disabled:cursor-not-allowed
                                    disabled:opacity-60

                                    ${
                                        isCorrect

                                            ? "border-teal-200"

                                            : "border-slate-200 hover:border-slate-300"
                                    }
                                `}

                                placeholder={`Option ${i + 1}`}

                                value={o.text}

                                onChange={e =>
                                    onChange(
                                        options.map(x =>
                                            x.id === o.id
                                                ? {
                                                    ...x,
                                                    text: e.target.value
                                                }
                                                : x
                                        ),
                                        correct
                                    )
                                }

                            />


                            {/* =================================
                                CORRECT ANSWER INDICATOR
                            ================================= */}

                            {isCorrect && (

                                <span className="
                                    ml-auto
                                    inline-flex shrink-0
                                    items-center gap-1.5
                                    rounded-full
                                    bg-emerald-100/80
                                    px-2.5 py-1.5
                                    text-xs font-medium
                                    text-emerald-700
                                ">

                                    <svg
                                        width="14"
                                        height="14"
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

                                    Correct

                                </span>

                            )}

                        </div>
                    );
                })}

            </div>

        </div>
    );
}