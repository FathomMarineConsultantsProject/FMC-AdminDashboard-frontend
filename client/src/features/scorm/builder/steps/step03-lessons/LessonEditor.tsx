import type { LessonForm } from "./lesson.types";

interface LessonEditorProps {
    lesson: LessonForm;
    onChange: (l: LessonForm) => void;
}

const inputClass = `
    block w-full
    rounded-lg
    border border-slate-200
    bg-white/90
    px-4 py-3
    text-sm text-slate-800
    placeholder:text-slate-400
    outline-none
    transition-all duration-200
    hover:border-slate-300
    focus:border-teal-500
    focus:ring-4
    focus:ring-teal-500/10
    disabled:cursor-not-allowed
    disabled:opacity-60
`;

const labelClass = `
    block
    text-sm
    font-medium
    text-slate-700
`;

export default function LessonEditor({
    lesson,
    onChange
}: LessonEditorProps) {

    return (

        <div className="min-w-0 space-y-5">

            {/* LESSON TITLE */}

            <label className="block space-y-2">

                <span className={labelClass}>
                    Lesson Title
                </span>

                <input
                    type="text"
                    className={inputClass}
                    placeholder="Enter lesson title"
                    value={lesson.title}
                    onChange={e =>
                        onChange({
                            ...lesson,
                            title: e.target.value
                        })
                    }
                />

            </label>


            {/* LESSON DESCRIPTION */}

            <label className="block space-y-2">

                <span className={labelClass}>
                    Description
                </span>

                <textarea
                    className={`
                        ${inputClass}
                        min-h-[105px]
                        resize-y
                        leading-relaxed
                    `}
                    placeholder="Provide a brief overview of this lesson..."
                    value={lesson.description ?? ""}
                    onChange={e =>
                        onChange({
                            ...lesson,
                            description: e.target.value
                        })
                    }
                />

                <span className="block text-xs leading-relaxed text-slate-500">
                    Briefly describe what learners will cover
                    in this lesson.
                </span>

            </label>

        </div>
    );
}