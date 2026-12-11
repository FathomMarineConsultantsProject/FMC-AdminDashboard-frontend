import { useState } from "react";

import { useWizard } from "../../wizard/WizardContext";

import LessonSidebar from "./LessonSidebar";
import LessonContentEditor from "./LessonContentEditor";
import BlockSelector from "./BlockSelector";

import { newBlock } from "./blockDefaults";

import type { BlockForm } from "./block.types";

export default function Step04LessonContent() {

    const { form, update } = useWizard();

    const [selected, setSelected] = useState("");

    // Existing lesson selection logic.
    const lesson =
        form.lessons.find(l => l.key === selected) ??
        form.lessons[0];


    // =============================================
    // EMPTY STATE — NO LESSONS
    // =============================================

    if (!lesson) {

        return (
            <section className="space-y-5">

                <div>
                    <h2 className="text-xl font-semibold tracking-tight text-slate-900 md:text-2xl">
                        Lesson Content
                    </h2>

                    <p className="mt-1.5 text-sm text-slate-500">
                        Build structured and interactive
                        learning experiences.
                    </p>
                </div>

                <div className="
                    flex flex-col items-center
                    justify-center gap-4
                    rounded-xl
                    border border-slate-200/80
                    bg-gradient-to-br
                    from-emerald-50/50
                    via-white
                    to-sky-50/50
                    px-6 py-12
                    text-center
                ">

                    <div className="
                        flex h-16 w-16
                        items-center justify-center
                        rounded-2xl
                        border border-teal-100
                        bg-teal-50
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
                            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
                            <path d="M8 7h8M8 11h6" />
                        </svg>

                    </div>

                    <h3 className="text-base font-semibold text-slate-800">
                        No learning lessons available
                    </h3>

                    <p className="max-w-md text-sm leading-relaxed text-slate-500">
                        Add lessons in Step 3 first.
                    </p>

                </div>

            </section>
        );
    }


    // =============================================
    // EXISTING BLOCK UPDATE LOGIC — UNCHANGED
    // =============================================

    function change(blocks: BlockForm[]) {

        update(f => ({
            ...f,

            lessons: f.lessons.map(l =>
                l.key === lesson.key
                    ? { ...l, blocks }
                    : l
            ),

            report: undefined
        }));
    }


    // =============================================
    // DISPLAY STATISTICS
    // =============================================

    const lessonsWithContent = form.lessons.filter(
        l => l.blocks.length
    ).length;

    const totalLessons = form.lessons.length;


    return (

        <section className="min-w-0 space-y-6">

            {/* SECTION HEADER */}

            <div className="flex flex-wrap items-start justify-between gap-4">

                <div>

                    <h2 className="text-xl font-semibold tracking-tight text-slate-900 md:text-2xl">
                        Lesson Content
                    </h2>

                    <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
                        Build structured and interactive
                        learning experiences.
                    </p>

                </div>


                {/* CONTENT PROGRESS */}

                <div className="
                    min-w-[190px]
                    rounded-lg
                    border border-teal-100
                    bg-teal-50/70
                    px-4 py-3
                ">

                    <div className="flex items-center justify-between gap-3">

                        <span className="text-xs font-medium text-teal-800">
                            Lessons with content
                        </span>

                        <span className="text-sm font-semibold tabular-nums text-teal-700">
                            {lessonsWithContent}/{totalLessons}
                        </span>

                    </div>

                    <div
                        role="progressbar"
                        aria-label="Lessons containing content"
                        aria-valuemin={0}
                        aria-valuemax={totalLessons}
                        aria-valuenow={lessonsWithContent}
                        className="
                            mt-2 h-1.5
                            overflow-hidden
                            rounded-full
                            bg-teal-100
                        "
                    >

                        <div
                            className="
                                h-full rounded-full
                                bg-gradient-to-r
                                from-emerald-400
                                to-teal-600
                                transition-all duration-300
                            "
                            style={{
                                width: `${
                                    (lessonsWithContent / totalLessons) * 100
                                }%`
                            }}
                        />

                    </div>

                </div>

            </div>


            {/* =====================================
                THREE-COLUMN WORKSPACE
            ===================================== */}

            <div className="
                grid min-w-0
                grid-cols-1
                items-start gap-4
                xl:grid-cols-[minmax(180px,1fr)_minmax(0,3fr)_minmax(180px,1fr)]
            ">

                {/* LEFT — LESSON NAVIGATION */}

                <LessonSidebar
                    lessons={form.lessons}
                    active={lesson.key}
                    onSelect={setSelected}
                />


                {/* CENTRE — CONTENT EDITOR */}

                <LessonContentEditor
                    lesson={lesson}
                    onChange={change}
                />


                {/* RIGHT — CONTENT TYPES */}

                <BlockSelector
                    onAdd={c =>
                        change([
                            ...lesson.blocks,
                            newBlock(c)
                        ])
                    }
                />

            </div>


            {/* SAVE INFORMATION */}

            <div className="
                flex items-start gap-3
                rounded-lg
                border border-teal-100/80
                bg-teal-50/40
                px-4 py-3.5
            ">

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
                    <path d="M12 11v5M12 8h.01" />
                </svg>

                <p className="text-sm leading-relaxed text-teal-800">

                    {lessonsWithContent} of {totalLessons} lessons
                    have content.
                    {" "}
                    Save &amp; Next saves all lessons.

                </p>

            </div>

        </section>
    );
}