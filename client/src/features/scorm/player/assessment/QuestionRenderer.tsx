import type { ScormQuestion } from "../types/course.types";
import type { AssessmentResponse } from "../types/assessment.types";

interface QuestionRendererProps {
    question: ScormQuestion;
    value: string[];
    onChange: (v: string[]) => void;
    locked?: AssessmentResponse;
    disabled: boolean;
}

export default function QuestionRenderer({
    question: q,
    value,
    onChange,
    locked,
    disabled
}: QuestionRendererProps) {

    return (
        <div className="min-w-0 space-y-5">

            {/* QUESTION TEXT */}

            <h3 className="
                whitespace-pre-wrap break-words
                text-lg font-semibold leading-relaxed
                text-slate-900 sm:text-xl
            ">
                {q.question_text}
            </h3>

            {/* ANSWER OPTIONS */}

            <div className="space-y-3">

                {q.options.map((o, index) => {

                    // Existing answer selection condition.

                    const isSelected = (
                        locked?.selected_option_ids ?? value
                    ).includes(o.id);

                    // Presentational feedback indicators only.

                    const isCorrectAnswer = Boolean(
                        locked && (
                            locked.correct_option_ids?.includes(o.id) ||
                            (
                                locked.result === "correct" &&
                                isSelected
                            )
                        )
                    );

                    const isIncorrectSelection = Boolean(
                        locked &&
                        locked.result === "incorrect" &&
                        isSelected &&
                        !isCorrectAnswer
                    );

                    const optionLetter =
                        String.fromCharCode(65 + index);

                    const optionStyle = isCorrectAnswer
                        ? "border-emerald-300 bg-emerald-50/80"
                        : isIncorrectSelection
                            ? "border-red-300 bg-red-50/70"
                            : isSelected
                                ? "border-teal-300 bg-teal-50/60"
                                : "border-slate-200 bg-white hover:border-teal-200 hover:bg-slate-50/50";

                    return (
                        <label
                            key={o.id}
                            className={`
                                flex min-w-0 items-start gap-3
                                rounded-xl border
                                p-4 sm:p-5
                                transition-all duration-200
                                ${
                                    disabled || locked
                                        ? "cursor-default"
                                        : "cursor-pointer"
                                }
                                ${optionStyle}
                            `}
                        >

                            {/* NATIVE RADIO INPUT */}

                            <input
                                type="radio"
                                name={q.question_id}
                                checked={isSelected}
                                disabled={disabled || !!locked}
                                onChange={() => onChange([o.id])}
                                className="
                                    mt-2 h-5 w-5 shrink-0
                                    cursor-pointer accent-teal-700
                                    focus-visible:outline-none
                                    focus-visible:ring-4
                                    focus-visible:ring-teal-500/20
                                    disabled:cursor-default
                                "
                            />

                            {/* OPTION LETTER */}

                            <span className={`
                                flex h-9 w-9 shrink-0
                                items-center justify-center
                                rounded-lg border
                                text-sm font-semibold
                                ${
                                    isCorrectAnswer
                                        ? "border-emerald-200 bg-emerald-100 text-emerald-800"
                                        : isIncorrectSelection
                                            ? "border-red-200 bg-red-100 text-red-700"
                                            : isSelected
                                                ? "border-teal-200 bg-teal-100 text-teal-800"
                                                : "border-slate-200 bg-slate-50 text-slate-500"
                                }
                            `}>
                                {optionLetter}
                            </span>

                            {/* ANSWER TEXT */}

                            <span className="
                                min-w-0 flex-1
                                whitespace-pre-wrap break-words
                                py-1.5 text-sm leading-7
                                text-slate-800 sm:text-base
                            ">
                                {o.text}
                            </span>

                            {/* ANSWER FEEDBACK */}

                            {isCorrectAnswer && (
                                <span className="
                                    inline-flex shrink-0
                                    items-center gap-1.5
                                    rounded-full bg-emerald-100
                                    px-2.5 py-1.5
                                    text-xs font-semibold text-emerald-700
                                ">
                                    <svg
                                        width="16"
                                        height="16"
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

                                    <span className="hidden sm:inline">
                                        Correct
                                    </span>

                                    <span className="sr-only sm:hidden">
                                        Correct
                                    </span>
                                </span>
                            )}

                            {isIncorrectSelection && (
                                <span className="
                                    inline-flex shrink-0
                                    items-center gap-1.5
                                    rounded-full bg-red-100
                                    px-2.5 py-1.5
                                    text-xs font-semibold text-red-700
                                ">
                                    <svg
                                        width="16"
                                        height="16"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        aria-hidden="true"
                                    >
                                        <path d="m6 6 12 12M18 6 6 18" />
                                    </svg>

                                    <span className="hidden sm:inline">
                                        Incorrect
                                    </span>

                                    <span className="sr-only sm:hidden">
                                        Incorrect
                                    </span>
                                </span>
                            )}

                        </label>
                    );
                })}

            </div>

            {/* EXISTING LOCKED ANSWER FEEDBACK */}

            {locked && (
                <div
                    role="status"
                    className={`
                        flex min-w-0 items-start gap-4
                        rounded-xl border p-4 sm:p-5
                        ${
                            locked.result === "correct"
                                ? "border-emerald-200 bg-emerald-50"
                                : "border-red-200 bg-red-50"
                        }
                    `}
                >

                    {/* FEEDBACK ICON */}

                    <span className={`
                        flex h-11 w-11 shrink-0
                        items-center justify-center
                        rounded-xl
                        ${
                            locked.result === "correct"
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

                            {locked.result === "correct" ? (
                                <path d="m8 12 3 3 5-6" />
                            ) : (
                                <path d="m9 9 6 6m0-6-6 6" />
                            )}
                        </svg>
                    </span>

                    <div className="min-w-0 flex-1 space-y-1.5">

                        <h4 className={`
                            text-base font-semibold
                            ${
                                locked.result === "correct"
                                    ? "text-emerald-900"
                                    : "text-red-900"
                            }
                        `}>
                            {locked.result === "correct"
                                ? "Correct"
                                : "Incorrect"}
                        </h4>

                        {/* EXISTING FEEDBACK CONTENT — UNCHANGED */}

                        <p className={`
                            whitespace-pre-wrap break-words
                            text-sm leading-relaxed
                            ${
                                locked.result === "correct"
                                    ? "text-emerald-800"
                                    : "text-red-800"
                            }
                        `}>
                            {
                                locked.result === "incorrect" &&
                                locked.correct_option_ids?.length

                                    ? `Correct answer: ${
                                        q.options
                                            .filter(o =>
                                                locked.correct_option_ids?.includes(
                                                    o.id
                                                )
                                            )
                                            .map(o => o.text)
                                            .join(", ")
                                    }`

                                    : locked.feedback
                            }
                        </p>

                    </div>

                </div>
            )}

        </div>
    );
}