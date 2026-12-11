import { useWizard } from "../../wizard/WizardContext";

import {
    newKey,
    type QuestionForm
} from "../../shared/types/wizard.types";

import {
    makeOptions
} from "../step04-lesson-content/blockDefaults";

import AssessmentSettings from "./AssessmentSettings";
import QuestionList from "./QuestionList";

export default function Step05FinalAssessment() {

    const { form, update } = useWizard();


    // =================================================
    // EXISTING QUESTION UPDATE LOGIC — UNCHANGED
    // =================================================

    function set(questions: QuestionForm[]) {

        update(f => ({
            ...f,
            questions,
            report: undefined
        }));
    }


    return (

        <section className="min-w-0 space-y-7">


            {/* =========================================
                SECTION HEADER
            ========================================= */}

            <div className="
                flex flex-wrap
                items-start
                justify-between
                gap-4
            ">

                <div>

                    <h2 className="
                        text-xl
                        font-semibold
                        tracking-tight
                        text-slate-900
                        md:text-2xl
                    ">

                        Final Assessment

                    </h2>

                    <p className="
                        mt-1.5
                        text-sm
                        leading-relaxed
                        text-slate-500
                    ">

                        Configure the assessment and create
                        questions to evaluate learner understanding.

                    </p>

                </div>


                {/* MANDATORY ASSESSMENT INDICATOR */}

                <div className="
                    inline-flex
                    items-center
                    gap-2
                    rounded-lg
                    border border-teal-100
                    bg-teal-50/70
                    px-3.5 py-2.5
                    text-xs
                    font-medium
                    text-teal-800
                ">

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

                        <circle cx="12" cy="12" r="9" />

                        <path d="m8 12 3 3 5-6" />

                    </svg>

                    Mandatory Assessment

                </div>

            </div>


            


            {/* =========================================
                ASSESSMENT TITLE
            ========================================= */}

            <label className="block space-y-2">

                <span className="
                    text-sm
                    font-medium
                    text-slate-700
                ">

                    Assessment Title

                </span>

                <input
                    type="text"
                    className="
                        block w-full
                        rounded-lg
                        border border-slate-200
                        bg-white/90
                        px-4 py-3
                        text-sm
                        text-slate-800
                        placeholder:text-slate-400
                        outline-none
                        transition-all duration-200
                        hover:border-slate-300
                        focus:border-teal-500
                        focus:ring-4
                        focus:ring-teal-500/10
                        disabled:cursor-not-allowed
                        disabled:opacity-60
                    "
                    placeholder="Enter assessment title"
                    value={form.assessmentTitle}
                    onChange={e =>
                        update(f => ({
                            ...f,
                            assessmentTitle: e.target.value
                        }))
                    }
                />

            </label>


            {/* =========================================
                ASSESSMENT SETTINGS

                Only passing percentage is visible.
            ========================================= */}

            <AssessmentSettings
                settings={form.assessmentSettings}
                onChange={assessmentSettings =>
                    update(f => ({
                        ...f,
                        assessmentSettings
                    }))
                }
            />


            {/* =========================================
                ASSESSMENT QUESTIONS
            ========================================= */}

            <div className="
                min-w-0
                space-y-5
                border-t border-slate-200/80
                pt-6
            ">


                {/* QUESTIONS HEADER */}

                <div className="
                    flex flex-wrap
                    items-center
                    justify-between
                    gap-4
                ">

                    <div>

                        <h3 className="
                            text-lg
                            font-semibold
                            tracking-tight
                            text-slate-900
                        ">

                            Assessment Questions

                        </h3>

                        <p className="
                            mt-1
                            text-xs
                            leading-relaxed
                            text-slate-500
                        ">

                            Add questions and select the
                            correct answer for each one.

                        </p>

                    </div>


                    {/* QUESTION COUNT */}

                    <div className="
                        inline-flex
                        items-center gap-2
                        rounded-lg
                        border border-teal-100
                        bg-teal-50/70
                        px-4 py-2.5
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
                            className="text-teal-700"
                            aria-hidden="true"
                        >

                            <rect
                                x="5"
                                y="3"
                                width="14"
                                height="18"
                                rx="2"
                            />

                            <path d="M9 7h6M9 11h6M9 15h3" />

                        </svg>

                        <span className="
                            text-sm
                            font-medium
                            tabular-nums
                            text-teal-800
                        ">

                            {form.questions.length}

                            {" "}

                            {
                                form.questions.length === 1

                                    ? "Question"

                                    : "Questions"
                            }

                        </span>

                    </div>

                </div>


                {/* =====================================
                    EXISTING QUESTION LIST
                ===================================== */}

                <QuestionList
                    questions={form.questions}
                    onChange={set}
                />


                {/* =====================================
                    ADD QUESTION — UNCHANGED LOGIC
                ===================================== */}

                <button

                    type="button"

                    onClick={() =>
                        set([
                            ...form.questions,
                            {
                                key: newKey(),
                                question_type: "mcq_single",
                                question_text: "",
                                options: makeOptions(),
                                correct_answer: [],
                                correct_feedback: null,
                                incorrect_feedback: null,
                                marks: 1,
                                settings: {}
                            }
                        ])
                    }

                    className="
                        group
                        flex w-full
                        items-center
                        justify-center
                        gap-3
                        rounded-xl
                        border-2
                        border-dashed
                        border-teal-200
                        bg-gradient-to-r
                        from-emerald-50/60
                        via-white/70
                        to-sky-50/60
                        px-5 py-4
                        text-sm
                        font-semibold
                        text-teal-700
                        transition-all duration-200
                        hover:border-teal-400
                        hover:bg-teal-50
                        focus-visible:outline-none
                        focus-visible:ring-2
                        focus-visible:ring-teal-500
                        disabled:cursor-not-allowed
                        disabled:opacity-50
                    "

                >

                    <span className="
                        flex h-9 w-9
                        items-center
                        justify-center
                        rounded-lg
                        border border-teal-100
                        bg-white
                        text-teal-700
                        transition-colors
                        group-hover:bg-teal-100
                    ">

                        <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            aria-hidden="true"
                        >

                            <path d="M12 5v14M5 12h14" />

                        </svg>

                    </span>

                    Add Question

                </button>

            </div>


            {/* =========================================
                TOTAL MARKS SUMMARY

                Disabled from UI.
            ========================================= */}

            {/*
            <div className="
                flex items-center
                justify-between
                rounded-xl
                border border-teal-100
                bg-teal-50/50
                px-5 py-4
            ">

                <div>

                    <p className="text-sm font-semibold text-slate-800">
                        Total Assessment Marks
                    </p>

                    <p className="text-xs text-slate-500">
                        Each question carries one mark.
                    </p>

                </div>

                <span className="text-2xl font-semibold text-teal-700">
                    {form.questions.length}
                </span>

            </div>
            */}

        </section>
    );
}