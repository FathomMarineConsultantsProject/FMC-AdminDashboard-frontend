import { useRef, useState } from "react";

import type { ScormCourse } from "../types/course.types";

import type {
    AssessmentAttempt,
    AssessmentAnswers,
    AssessmentResponse
} from "../types/assessment.types";

import { usePlayerContext } from "../context/PlayerContext";
import { getRuntimeSaveQueue } from "../core/saveQueue";

import QuestionRenderer from "./QuestionRenderer";
import AssessmentTimer from "./AssessmentTimer";

interface AssessmentPlayerProps {
    course: ScormCourse;
    assessment: AssessmentAttempt;
    answers: AssessmentAnswers;
    disabled: boolean;
    onAnswerChange: (id: string, options: string[]) => void;
    onAnswerLocked: (r: AssessmentResponse) => void;
    onSubmit: () => void | Promise<unknown>;
}

const secondaryButtonClass = `
    inline-flex min-h-11
    items-center justify-center gap-2
    rounded-lg border border-slate-200
    bg-white px-4 py-2.5
    text-sm font-semibold text-slate-700
    transition-all duration-200
    hover:border-teal-200 hover:bg-teal-50
    focus-visible:outline-none
    focus-visible:ring-2 focus-visible:ring-teal-500
    disabled:cursor-not-allowed disabled:opacity-40
`;

const primaryButtonClass = `
    inline-flex min-h-11
    items-center justify-center gap-2
    rounded-lg bg-teal-700
    px-5 py-2.5
    text-sm font-semibold text-white
    shadow-sm transition-all duration-200
    hover:bg-teal-800
    focus-visible:outline-none
    focus-visible:ring-4 focus-visible:ring-teal-500/20
    disabled:cursor-not-allowed disabled:opacity-40
`;

export default function AssessmentPlayer({
    assessment: a,
    answers,
    disabled,
    onAnswerChange,
    onAnswerLocked,
    onSubmit
}: AssessmentPlayerProps) {

    const { runtime } = usePlayerContext();

    // Existing assessment state — unchanged.

    const [locked, setLocked] = useState<
        Record<string, AssessmentResponse>
    >(() =>
        Object.fromEntries(
            (a.submitted_answers ?? []).map(r => [
                r.question_id,
                r
            ])
        )
    );

    const [index, setIndex] = useState(0);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    const pending = useRef(false);

    const q = a.questions[index];

    const all = a.questions.every(
        q => !!locked[q.question_id]
    );

    // Existing empty state condition.

    if (!q) {
        return (
            <section className="
                flex flex-col items-center justify-center gap-4
                rounded-xl border border-slate-200
                bg-gradient-to-br
                from-emerald-50 via-white to-sky-50
                px-6 py-12 text-center
            ">
                <div className="
                    flex h-16 w-16 items-center justify-center
                    rounded-2xl bg-teal-100 text-teal-700
                ">
                    <svg
                        width="30"
                        height="30"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        aria-hidden="true"
                    >
                        <circle cx="12" cy="12" r="9" />
                        <path d="M12 8v4M12 16h.01" />
                    </svg>
                </div>

                <h2 className="text-lg font-semibold text-slate-800">
                    No questions.
                </h2>
            </section>
        );
    }

    // Existing answer submission logic — unchanged.

    async function answer() {
        if (
            pending.current ||
            locked[q.question_id] ||
            answers[q.question_id]?.length !== 1
        ) {
            return;
        }

        pending.current = true;
        setBusy(true);
        setError("");

        try {
            const result = await getRuntimeSaveQueue(runtime).enqueue(
                () =>
                    runtime.submitAssessmentAnswer(
                        a.assessment_attempt_id,
                        q.question_id,
                        answers[q.question_id]
                    )
            );

            onAnswerLocked(result);

            setLocked(old => ({
                ...old,
                [q.question_id]: result
            }));

        } catch (e) {
            setError((e as Error).message);

        } finally {
            setBusy(false);
            pending.current = false;
        }
    }

    // Presentational values only.

    const answeredCount = a.questions.filter(
        question => !!locked[question.question_id]
    ).length;

    const progressPercentage =
        (answeredCount / a.questions.length) * 100;

    return (
        <section className="min-w-0 space-y-6">

            {/* ASSESSMENT HEADER */}

            <div className="
                rounded-xl border border-teal-100
                bg-gradient-to-r
                from-emerald-50 via-white to-sky-50
                p-5 sm:p-7
            ">
                <div className="
                    flex flex-wrap items-start
                    justify-between gap-4
                ">
                    <div className="min-w-0 flex-1">

                        <p className="
                            text-xs font-semibold uppercase
                            tracking-widest text-teal-700
                        ">
                            Final Assessment
                        </p>

                        <h2 className="
                            mt-2 break-words text-2xl
                            font-bold tracking-tight
                            text-slate-900 sm:text-3xl
                        ">
                            {a.assessment_title}
                        </h2>

                    </div>


                    {/* ASSESSMENT TIMER — DISPLAY ONLY WHEN TIME LIMIT EXISTS */}

                    {a.deadline_at != null && (
                        <div className="
                            inline-flex items-center gap-2
                            rounded-lg border border-slate-200
                            bg-white/90 px-3.5 py-2.5
                            text-sm font-medium text-slate-700
                            shadow-sm
                        ">
                            <svg
                                width="18"
                                height="18"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.7"
                                strokeLinecap="round"
                                className="shrink-0 text-teal-700"
                                aria-hidden="true"
                            >
                                <circle cx="12" cy="12" r="9" />
                                <path d="M12 7v5l3 2" />
                            </svg>

                            <AssessmentTimer deadline={a.deadline_at} />
                        </div>
                    )}

                </div>

                {/* ASSESSMENT PROGRESS */}

                <div className="mt-6 space-y-2.5">

                    <div className="
                        flex flex-wrap items-center
                        justify-between gap-2
                    ">
                        <span className="text-sm font-semibold text-slate-700">
                            Question {index + 1} of {a.questions.length}
                        </span>

                        <span className="text-xs font-medium text-teal-700">
                            {answeredCount} of {a.questions.length} answered
                        </span>
                    </div>

                    <div
                        role="progressbar"
                        aria-label="Questions answered"
                        aria-valuemin={0}
                        aria-valuemax={a.questions.length}
                        aria-valuenow={answeredCount}
                        className="
                            h-2 overflow-hidden
                            rounded-full bg-teal-100
                        "
                    >
                        <div
                            className="
                                h-full rounded-full
                                bg-gradient-to-r
                                from-emerald-500 to-teal-700
                                transition-all duration-300
                            "
                            style={{
                                width: `${progressPercentage}%`
                            }}
                        />
                    </div>

                </div>
            </div>

            {/* QUESTION POSITION INDICATORS */}

            <div className="flex flex-wrap gap-2">
                {a.questions.map((question, i) => {
                    const isCurrent = i === index;
                    const isAnswered = !!locked[question.question_id];

                    return (
                        <span
                            key={question.question_id}
                            aria-current={
                                isCurrent ? "step" : undefined
                            }
                            aria-label={
                                `Question ${i + 1}` +
                                (isAnswered ? ", answered" : "")
                            }
                            className={`
                                flex h-9 w-9 shrink-0
                                items-center justify-center
                                rounded-lg border
                                text-xs font-semibold tabular-nums
                                ${isCurrent
                                    ? "border-teal-700 bg-teal-700 text-white ring-4 ring-teal-100"
                                    : isAnswered
                                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                        : "border-slate-200 bg-white text-slate-500"
                                }
                            `}
                        >
                            {i + 1}
                        </span>
                    );
                })}
            </div>

            {/* CURRENT QUESTION */}

            <article className="
                overflow-hidden rounded-2xl
                border border-slate-200
                bg-white shadow-sm
            ">

                {/* QUESTION CARD HEADER */}

                <div className="
                    flex flex-wrap items-center justify-between gap-3
                    border-b border-slate-200
                    bg-gradient-to-r
                    from-emerald-50/80 via-white to-sky-50/60
                    px-5 py-4 sm:px-6
                ">
                    <div className="flex items-center gap-3">

                        <span className="
                            flex h-10 w-10 shrink-0
                            items-center justify-center
                            rounded-xl border border-teal-100
                            bg-teal-100/70
                            text-sm font-semibold text-teal-700
                        ">
                            {String(index + 1).padStart(2, "0")}
                        </span>

                        <div>
                            <h3 className="text-sm font-semibold text-slate-800">
                                Question {index + 1}
                            </h3>

                            <p className="mt-0.5 text-xs text-slate-500">
                                Select one correct answer.
                            </p>
                        </div>

                    </div>

                    {locked[q.question_id] && (
                        <span className="
                            inline-flex items-center gap-1.5
                            rounded-full border border-emerald-200
                            bg-emerald-50 px-3 py-1.5
                            text-xs font-medium text-emerald-700
                        ">
                            <span aria-hidden="true">✓</span>
                            Answer submitted
                        </span>
                    )}

                </div>

                {/* EXISTING QUESTION RENDERER */}

                <div className="space-y-5 p-5 sm:p-7">

                    <QuestionRenderer
                        question={q}
                        value={answers[q.question_id] ?? []}
                        locked={locked[q.question_id]}
                        disabled={disabled || busy}
                        onChange={v =>
                            onAnswerChange(q.question_id, v)
                        }
                    />

                    {/* SUBMIT ANSWER */}

                    {!locked[q.question_id] && (
                        <div className="
                            flex justify-end
                            border-t border-slate-100 pt-5
                        ">
                            <button
                                type="button"
                                disabled={
                                    disabled ||
                                    busy ||
                                    answers[q.question_id]?.length !== 1
                                }
                                className={primaryButtonClass}
                                onClick={() => void answer()}
                            >
                                {busy && (
                                    <span
                                        className="
                                            h-4 w-4 animate-spin rounded-full
                                            border-2 border-white/40
                                            border-t-white
                                            motion-reduce:animate-none
                                        "
                                        aria-hidden="true"
                                    />
                                )}

                                Submit answer

                                {!busy && (
                                    <span aria-hidden="true">→</span>
                                )}
                            </button>
                        </div>
                    )}

                    {/* EXISTING ERROR MESSAGE */}

                    {error && (
                        <div
                            role="alert"
                            className="
                                flex items-start gap-3
                                rounded-lg border border-red-200
                                bg-red-50 px-4 py-3.5
                                text-sm leading-relaxed text-red-800
                            "
                        >
                            <svg
                                width="20"
                                height="20"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.7"
                                strokeLinecap="round"
                                className="mt-0.5 shrink-0"
                                aria-hidden="true"
                            >
                                <circle cx="12" cy="12" r="9" />
                                <path d="M12 8v4M12 16h.01" />
                            </svg>

                            <p className="min-w-0 break-words">
                                {error}
                            </p>
                        </div>
                    )}

                </div>

            </article>

            {/* ASSESSMENT NAVIGATION */}

            <footer className="
                flex flex-wrap items-center
                justify-between gap-3
                border-t border-slate-200 pt-5
            ">

                {/* PREVIOUS QUESTION */}

                <button
                    type="button"
                    disabled={index === 0 || busy || disabled}
                    className={secondaryButtonClass}
                    onClick={() => setIndex(i => i - 1)}
                >
                    <span aria-hidden="true">←</span>
                    Previous question
                </button>

                <div className="flex flex-wrap items-center gap-3">

                    {/* NEXT QUESTION */}

                    <button
                        type="button"
                        disabled={
                            index === a.questions.length - 1 ||
                            !locked[q.question_id] ||
                            busy ||
                            disabled
                        }
                        className={secondaryButtonClass}
                        onClick={() => setIndex(i => i + 1)}
                    >
                        Next question
                        <span aria-hidden="true">→</span>
                    </button>

                    {/* SUBMIT ASSESSMENT */}

                    <button
                        type="button"
                        disabled={!all || disabled || busy}
                        className={primaryButtonClass}
                        onClick={() => void onSubmit()}
                    >
                        <span aria-hidden="true">✓</span>
                        Submit assessment
                    </button>

                </div>

            </footer>

        </section>
    );
}