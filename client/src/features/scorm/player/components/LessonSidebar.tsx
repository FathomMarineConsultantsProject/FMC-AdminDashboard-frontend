import type { ReactNode } from "react";
import type { ScormLesson } from "../types/course.types";

export default function LessonSidebar({
    lessons,
    currentLessonId,
    completedLessonIds,
    canNavigate,
    onSelectLesson,
    disabled,
    search
}: {
    lessons: ScormLesson[];
    currentLessonId: string;
    completedLessonIds: readonly string[];
    canNavigate: (l: ScormLesson) => boolean;
    onSelectLesson: (id: string) => void | Promise<unknown>;
    disabled: boolean;
    search?: ReactNode;
}) {
    return (
        <nav
            aria-label="Course contents"
            className="space-y-4"
        >

            {/* SIDEBAR HEADER */}

            <div className="space-y-1 px-1">

                <div className="flex items-center justify-between gap-2">

                    <h2 className="text-xs font-semibold uppercase tracking-widest text-teal-700">
                        Course contents
                    </h2>

                    <span className="text-xs tabular-nums text-slate-500">
                        {lessons.length} lessons
                    </span>

                </div>

                <p className="text-xs leading-5 text-slate-600">
                    Select a lesson to view its content.
                </p>

            </div>

            {/* EXISTING SEARCH COMPONENT */}

            {search}

            {/* LESSON NAVIGATION */}

            <div className="space-y-2">

                {lessons.map((l, index) => {

                    const current =
                        currentLessonId === l.lesson_id;

                    const completed =
                        completedLessonIds.includes(l.lesson_id);

                    return (
                        <button
                            key={l.lesson_id}
                            type="button"
                            aria-current={current ? "step" : undefined}
                            className={`
                                flex w-full min-w-0
                                items-start gap-3
                                rounded-xl border p-3
                                text-left text-sm
                                transition
                                disabled:cursor-not-allowed
                                disabled:opacity-60
                                ${
                                    current
                                        ? "border-teal-200 bg-teal-100 font-semibold text-teal-900 shadow-sm"
                                        : "border-transparent bg-white/70 text-slate-700 hover:border-teal-200 hover:bg-white"
                                }
                            `}
                            disabled={disabled || !canNavigate(l)}
                            onClick={() => void onSelectLesson(l.lesson_id)}
                        >

                            {/* LESSON NUMBER / COMPLETION */}

                            <span
                                className={`
                                    flex h-8 w-8 shrink-0
                                    items-center justify-center
                                    rounded-lg text-xs
                                    font-semibold tabular-nums
                                    ${
                                        current
                                            ? "bg-teal-700 text-white"
                                            : completed
                                                ? "bg-teal-100 text-teal-700"
                                                : "bg-slate-100 text-slate-500"
                                    }
                                `}
                                aria-hidden="true"
                            >
                                {completed
                                    ? "✓"
                                    : String(index + 1).padStart(2, "0")}
                            </span>

                            {/* LESSON TITLE */}

                            <span className="min-w-0 flex-1 break-words leading-5">

                                {l.title}

                                {l.lesson_type === "assessment"
                                    ? " (Assessment)"
                                    : ""}

                                {completed && (
                                    <span className="sr-only">
                                        {" — Completed"}
                                    </span>
                                )}

                            </span>

                            {/* ACTIVE LESSON INDICATOR */}

                            {current && (
                                <span
                                    className="shrink-0 text-teal-700"
                                    aria-hidden="true"
                                >
                                    ›
                                </span>
                            )}

                        </button>
                    );
                })}

            </div>

        </nav>
    );
}