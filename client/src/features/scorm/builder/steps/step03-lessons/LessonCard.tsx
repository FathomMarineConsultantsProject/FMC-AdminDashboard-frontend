import type { LessonForm } from "./lesson.types";
import LessonEditor from "./LessonEditor";

interface LessonCardProps {
    lesson: LessonForm;
    index: number;
    total: number;
    onChange: (l: LessonForm) => void;
    onMove: (delta: number) => void;
    onRemove: () => void;
}

const iconButtonClass = `
    inline-flex h-9 w-9
    shrink-0
    items-center justify-center
    rounded-lg
    border border-slate-200
    bg-white/90
    text-slate-600
    transition-all duration-200
    hover:border-teal-200
    hover:bg-teal-50
    hover:text-teal-700
    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-teal-500
    disabled:cursor-not-allowed
    disabled:opacity-35
`;

export default function LessonCard({
    lesson,
    index,
    total,
    onChange,
    onMove,
    onRemove
}: LessonCardProps) {

    return (

        <article className="
            min-w-0
            overflow-hidden
            rounded-xl
            border border-slate-200/80
            bg-white/85
            shadow-[0_2px_10px_rgba(15,23,42,0.025)]
            transition-shadow duration-200
            hover:shadow-[0_4px_16px_rgba(15,23,42,0.05)]
        ">

            {/* LESSON HEADER */}

            <div className="
                flex flex-wrap
                items-center justify-between gap-4
                border-b border-slate-200/70
                bg-gradient-to-r
                from-emerald-50/80
                via-white/60
                to-sky-50/60
                px-4 py-4
                sm:px-6
            ">

                {/* LESSON NUMBER AND TITLE */}

                <div className="flex min-w-0 flex-1 items-center gap-3">

                    <div className="
                        flex h-11 w-11 shrink-0
                        items-center justify-center
                        rounded-xl
                        border border-teal-100
                        bg-gradient-to-br
                        from-emerald-100
                        to-teal-50
                        text-sm font-semibold
                        tabular-nums text-teal-800
                    ">
                        {String(index + 1).padStart(2, "0")}
                    </div>

                    <div className="min-w-0">

                        <h3 className="text-sm font-semibold text-slate-800">
                            Lesson {index + 1}
                        </h3>

                        <p
                            className="mt-1 truncate text-xs text-slate-500"
                            title={lesson.title}
                        >
                            {lesson.title.trim()
                                ? lesson.title
                                : "Untitled lesson"}
                        </p>

                    </div>

                </div>


                {/* LESSON ACTIONS */}

                <div className="flex flex-wrap items-center gap-2">

                    {/* MOVE UP */}

                    <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => onMove(-1)}
                        className={iconButtonClass}
                        title="Move lesson up"
                        aria-label={`Move lesson ${index + 1} up`}
                    >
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
                            <path d="M12 19V5" />
                            <path d="m5 12 7-7 7 7" />
                        </svg>
                    </button>


                    {/* MOVE DOWN */}

                    <button
                        type="button"
                        disabled={index === total - 1}
                        onClick={() => onMove(1)}
                        className={iconButtonClass}
                        title="Move lesson down"
                        aria-label={`Move lesson ${index + 1} down`}
                    >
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
                            <path d="M12 5v14" />
                            <path d="m19 12-7 7-7-7" />
                        </svg>
                    </button>


                    {/* ACTION SEPARATOR */}

                    <div
                        className="mx-1 hidden h-6 w-px bg-slate-200 sm:block"
                        aria-hidden="true"
                    />


                    {/* REMOVE LESSON */}

                    <button
                        type="button"
                        onClick={onRemove}
                        title="Remove lesson"
                        className="
                            inline-flex h-9
                            items-center justify-center gap-2
                            rounded-lg
                            border border-red-100
                            bg-white/90
                            px-3
                            text-xs font-medium text-red-600
                            transition-colors duration-200
                            hover:border-red-200
                            hover:bg-red-50
                            hover:text-red-700
                            focus-visible:outline-none
                            focus-visible:ring-2
                            focus-visible:ring-red-400
                            disabled:cursor-not-allowed
                            disabled:opacity-40
                        "
                    >

                        <svg
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.7"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <path d="M3 6h18" />
                            <path d="M8 6V4h8v2" />
                            <path d="M19 6l-1 14H6L5 6" />
                            <path d="M10 10v6" />
                            <path d="M14 10v6" />
                        </svg>

                        Remove

                    </button>

                </div>

            </div>


            {/* LESSON EDITOR */}

            <div className="min-w-0 p-4 sm:p-6">

                <LessonEditor
                    lesson={lesson}
                    onChange={onChange}
                />

            </div>

        </article>
    );
}