import type {
    LessonForm
} from "../../shared/types/wizard.types";

interface LessonSidebarProps {
    lessons: LessonForm[];
    active: string;
    onSelect: (key: string) => void;
}

export default function LessonSidebar({
    lessons,
    active,
    onSelect
}: LessonSidebarProps) {

    return (

        <aside className="
            min-w-0
            overflow-hidden
            rounded-xl
            border border-slate-200/80
            bg-white/85
            shadow-[0_2px_10px_rgba(15,23,42,0.025)]
        ">

            {/* SIDEBAR HEADER */}

            <div className="
                border-b border-slate-200/70
                bg-gradient-to-r
                from-emerald-50/70
                to-sky-50/50
                px-4 py-4
            ">

                <div className="flex items-center justify-between gap-2">

                    <div className="flex items-center gap-2">

                        <svg
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.7"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="shrink-0 text-teal-700"
                            aria-hidden="true"
                        >
                            <path d="m12 2 10 5-10 5L2 7l10-5Z" />
                            <path d="m2 12 10 5 10-5" />
                            <path d="m2 17 10 5 10-5" />
                        </svg>

                        <h3 className="text-sm font-semibold text-slate-800">
                            Lessons
                        </h3>

                    </div>

                    <span className="
                        rounded-full
                        bg-teal-100/70
                        px-2 py-0.5
                        text-xs font-medium
                        tabular-nums text-teal-700
                    ">
                        {lessons.length}
                    </span>

                </div>

                <p className="mt-2 text-xs leading-relaxed text-slate-500">
                    Select a lesson to edit its content.
                </p>

            </div>


            {/* LESSON NAVIGATION */}

            <div className="
                max-h-[640px]
                space-y-2
                overflow-y-auto
                overscroll-contain
                p-3
                custom-scrollbar
            ">

                {lessons.map((l, i) => {

                    const isActive = active === l.key;

                    const hasContent = l.blocks.length > 0;

                    return (

                        <button
                            key={l.key}
                            type="button"
                            onClick={() => onSelect(l.key)}
                            aria-current={
                                isActive ? "true" : undefined
                            }
                            className={`
                                group
                                flex w-full min-w-0
                                items-start gap-2.5
                                rounded-lg border
                                p-3 text-left
                                transition-all duration-200
                                focus-visible:outline-none
                                focus-visible:ring-2
                                focus-visible:ring-teal-500
                                disabled:cursor-not-allowed
                                disabled:opacity-50

                                ${
                                    isActive

                                        ? `
                                            border-teal-200
                                            bg-gradient-to-r
                                            from-emerald-50
                                            to-teal-50
                                            shadow-sm
                                        `

                                        : `
                                            border-slate-200/70
                                            bg-white
                                            hover:border-teal-200
                                            hover:bg-slate-50
                                        `
                                }
                            `}
                        >

                            {/* LESSON NUMBER */}

                            <span className={`
                                flex h-8 w-8
                                shrink-0
                                items-center justify-center
                                rounded-lg
                                text-xs font-semibold
                                tabular-nums

                                ${
                                    isActive

                                        ? `
                                            bg-gradient-to-br
                                            from-emerald-500
                                            to-teal-700
                                            text-white
                                        `

                                        : `
                                            bg-slate-100
                                            text-slate-500
                                        `
                                }
                            `}>

                                {String(i + 1).padStart(2, "0")}

                            </span>


                            {/* LESSON DETAILS */}

                            <div className="min-w-0 flex-1">

                                <p
                                    title={l.title}
                                    className={`
                                        break-words
                                        text-sm font-medium
                                        leading-5

                                        ${
                                            isActive
                                                ? "text-teal-900"
                                                : "text-slate-700"
                                        }
                                    `}
                                >

                                    {l.title || "Untitled lesson"}

                                </p>

                                <div className="mt-1.5 flex items-center gap-1.5">

                                    <span
                                        className={`
                                            h-1.5 w-1.5
                                            shrink-0 rounded-full

                                            ${
                                                hasContent
                                                    ? "bg-emerald-500"
                                                    : "bg-slate-300"
                                            }
                                        `}
                                        aria-hidden="true"
                                    />

                                    <span className="
                                        text-xs
                                        tabular-nums
                                        text-slate-500
                                    ">

                                        {l.blocks.length}
                                        {" "}
                                        {l.blocks.length === 1
                                            ? "block"
                                            : "blocks"}

                                    </span>

                                </div>

                            </div>


                            {/* ACTIVE LESSON INDICATOR */}

                            {isActive && (

                                <svg
                                    width="15"
                                    height="15"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    className="mt-1 shrink-0 text-teal-600"
                                    aria-hidden="true"
                                >
                                    <path d="m9 18 6-6-6-6" />
                                </svg>

                            )}

                        </button>
                    );
                })}

            </div>

        </aside>
    );
}