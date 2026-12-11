import type { LessonForm } from "./lesson.types";
import LessonCard from "./LessonCard";

interface LessonListProps {
    lessons: LessonForm[];
    onChange: (l: LessonForm[]) => void;
}

export default function LessonList({
    lessons,
    onChange
}: LessonListProps) {

    return (

        <div className="min-w-0 space-y-5">

            {/* EMPTY STATE */}

            {lessons.length === 0 && (

                <div className="
                    flex flex-col
                    items-center justify-center
                    gap-4
                    rounded-xl
                    border border-slate-200/80
                    bg-gradient-to-br
                    from-emerald-50/40
                    via-white/80
                    to-sky-50/50
                    px-6 py-12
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
                                x="4"
                                y="3"
                                width="16"
                                height="18"
                                rx="3"
                            />

                            <path d="M8 7h8" />
                            <path d="M8 11h8" />
                            <path d="M8 15h5" />
                        </svg>

                    </div>

                    <div className="max-w-md space-y-2">

                        <h3 className="text-base font-semibold text-slate-800">
                            No lessons added yet
                        </h3>

                        <p className="text-sm leading-relaxed text-slate-500">
                            Start building your E-module by
                            adding your first learning lesson.
                        </p>

                    </div>

                </div>

            )}


            {/* EXISTING LESSON LIST */}

            {lessons.map((lesson, i) => (

                <LessonCard
                    key={lesson.key}
                    lesson={lesson}
                    index={i}
                    total={lessons.length}

                    onChange={v =>
                        onChange(
                            lessons.map(l =>
                                l.key === v.key
                                    ? v
                                    : l
                            )
                        )
                    }

                    onMove={d => {

                        const a = [...lessons];

                        [a[i], a[i + d]] = [
                            a[i + d],
                            a[i]
                        ];

                        onChange(a);
                    }}

                    onRemove={() =>
                        onChange(
                            lessons.filter(
                                l => l.key !== lesson.key
                            )
                        )
                    }

                />

            ))}

        </div>
    );
}