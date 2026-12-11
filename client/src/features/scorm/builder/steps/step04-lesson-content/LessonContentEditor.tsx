import type {
    LessonForm,
    BlockForm
} from "../../shared/types/wizard.types";

import BlockList from "./BlockList";

interface LessonContentEditorProps {
    lesson: LessonForm;
    onChange: (b: BlockForm[]) => void;
}

export default function LessonContentEditor({
    lesson,
    onChange
}: LessonContentEditorProps) {

    return (

        <section className="
            min-w-0
            overflow-hidden
            rounded-xl
            border border-slate-200/80
            bg-white/85
            shadow-[0_2px_10px_rgba(15,23,42,0.025)]
        ">

            {/* =====================================
                WORKSPACE HEADER
            ===================================== */}

            <div className="
                border-b border-slate-200/70
                bg-gradient-to-r
                from-emerald-50/70
                via-white/60
                to-sky-50/60
                px-5 py-5
            ">

                <div className="flex flex-wrap items-start justify-between gap-3">

                    <div className="min-w-0 flex-1">

                        <div className="
                            flex items-center gap-2
                            text-xs font-semibold
                            uppercase tracking-wider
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
                                <rect
                                    x="3"
                                    y="3"
                                    width="18"
                                    height="18"
                                    rx="2"
                                />
                                <path d="M7 8h10M7 12h10M7 16h6" />
                            </svg>

                            Lesson Workspace

                        </div>

                        <h3 className="
                            mt-2 break-words
                            text-lg font-semibold
                            tracking-tight
                            text-slate-900
                        ">

                            {lesson.title || "Untitled lesson"}

                        </h3>

                        <p className="mt-1 text-xs leading-relaxed text-slate-500">
                            Add and organize the learning content
                            for this lesson.
                        </p>

                    </div>


                    {/* CONTENT BLOCK COUNT */}

                    <span className="
                        shrink-0
                        rounded-full
                        border border-teal-100
                        bg-teal-50
                        px-3 py-1.5
                        text-xs font-medium
                        tabular-nums
                        text-teal-700
                    ">

                        {lesson.blocks.length}
                        {" "}
                        {lesson.blocks.length === 1
                            ? "Block"
                            : "Blocks"}

                    </span>

                </div>

            </div>


            {/* =====================================
                CONTENT EDITING AREA
            ===================================== */}

            <div className="min-w-0 space-y-4 p-4 sm:p-5">

                {/* EMPTY CONTENT STATE */}

                {!lesson.blocks.length && (

                    <div className="
                        flex flex-col
                        items-center justify-center
                        gap-4
                        rounded-xl
                        border-2 border-dashed
                        border-slate-200
                        bg-gradient-to-br
                        from-emerald-50/40
                        via-white
                        to-sky-50/40
                        px-5 py-12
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

                                <rect
                                    x="3"
                                    y="3"
                                    width="18"
                                    height="18"
                                    rx="3"
                                />

                                <path d="M12 8v8M8 12h8" />

                            </svg>

                        </div>

                        <div className="max-w-sm space-y-2">

                            <h4 className="text-base font-semibold text-slate-800">
                                Start building your lesson
                            </h4>

                            <p className="text-sm leading-relaxed text-slate-500">
                                Select a content type from the
                                Add Content panel to add your first block.
                            </p>

                        </div>

                    </div>

                )}


                {/* EXISTING BLOCK LIST */}

                <BlockList
                    blocks={lesson.blocks}
                    onChange={onChange}
                />

            </div>

        </section>
    );
}