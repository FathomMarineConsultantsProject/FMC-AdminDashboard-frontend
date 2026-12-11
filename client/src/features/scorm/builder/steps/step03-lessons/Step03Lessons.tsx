import { useWizard } from "../../wizard/WizardContext";

import {
    newKey,
    type LessonForm
} from "../../shared/types/wizard.types";

import LessonList from "./LessonList";

export default function Step03Lessons() {

    const { form, update } = useWizard();

    // Existing form update logic.
    function change(lessons: LessonForm[]) {
        update(f => ({
            ...f,
            lessons,
            report: undefined
        }));
    }

    return (
        <section className="min-w-0 space-y-6">

            {/* SECTION HEADER */}

            <div className="flex flex-wrap items-center justify-between gap-4">

                <div>
                    <h2 className="text-xl font-semibold tracking-tight text-slate-900 md:text-2xl">
                        Learning Lessons
                    </h2>

                    <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
                        Organize your E-module into structured
                        learning lessons.
                    </p>
                </div>

                <div className="flex items-center gap-2 rounded-lg border border-teal-100 bg-teal-50/70 px-4 py-2.5">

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
                        <path d="m12 2 10 5-10 5L2 7l10-5Z" />
                        <path d="m2 12 10 5 10-5" />
                        <path d="m2 17 10 5 10-5" />
                    </svg>

                    <span className="text-sm font-medium tabular-nums text-teal-800">
                        {form.lessons.length}
                        {" "}
                        {form.lessons.length === 1
                            ? "Lesson"
                            : "Lessons"}
                    </span>

                </div>

            </div>


            {/* EXISTING LESSON LIST */}

            <LessonList
                lessons={form.lessons}
                onChange={change}
            />


            {/* ADD LESSON BUTTON */}

            <button
                type="button"
                onClick={() =>
                    change([
                        ...form.lessons,
                        {
                            key: newKey(),
                            title: "",
                            description: null,
                            lesson_type: "learning",
                            settings: {},
                            estimated_duration_minutes: null,
                            is_mandatory: false,
                            blocks: []
                        }
                    ])
                }
                className="
                    group
                    flex w-full
                    items-center justify-center gap-3
                    rounded-xl
                    border-2 border-dashed border-teal-200
                    bg-gradient-to-r
                    from-emerald-50/60
                    via-white/70
                    to-sky-50/60
                    px-5 py-5
                    text-sm font-semibold text-teal-700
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

                <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-teal-100 bg-white text-teal-700 transition-colors group-hover:bg-teal-100">

                    <svg
                        width="21"
                        height="21"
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

                Add Lesson

            </button>


            {/* INFORMATION MESSAGE */}

            <div className="flex items-start gap-3 rounded-lg border border-teal-100/80 bg-teal-50/40 px-4 py-3.5">

                <svg
                    width="19"
                    height="19"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="mt-0.5 shrink-0 text-teal-700"
                    aria-hidden="true"
                >
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 11v5" />
                    <path d="M12 8h.01" />
                </svg>

                <p className="text-sm leading-relaxed text-teal-800">
                    Create the lesson structure here.
                    You can add text, images, interactive
                    content and knowledge checks in the next step.
                </p>

            </div>

        </section>
    );
}