import type { ScormLesson } from "../types/course.types";

export default function LessonNavigation({
    lessons,
    currentLessonId,
    canNavigate,
    canAdvance,
    readyToComplete,
    readOnly,
    disabled,
    onNavigate,
    onFinish
}: {
    lessons: ScormLesson[];
    currentLessonId: string;
    canNavigate: (l: ScormLesson) => boolean;
    canAdvance: boolean;
    readyToComplete: boolean;
    readOnly: boolean;
    disabled: boolean;
    onNavigate: (id: string) => void | Promise<unknown>;
    onFinish: () => void | Promise<unknown>;
}) {

    const i = lessons.findIndex(
        l => l.lesson_id === currentLessonId
    );

    const secondary = `
        inline-flex min-h-11
        items-center justify-center gap-2
        rounded-lg
        border border-slate-200
        bg-white px-4 py-3
        text-sm font-semibold text-slate-700
        transition
        hover:border-teal-200
        hover:bg-teal-50
        disabled:cursor-not-allowed
        disabled:opacity-40
    `;

    const primary = `
        inline-flex min-h-11
        items-center justify-center gap-2
        rounded-lg
        bg-teal-700
        px-5 py-3
        text-sm font-semibold text-white
        shadow-sm transition
        hover:bg-teal-800
        disabled:cursor-not-allowed
        disabled:opacity-40
    `;

    return (
        <footer className="
            flex flex-wrap
            items-center justify-between gap-3
            border-t border-slate-200
            pt-6
        ">

            {/* PREVIOUS LESSON */}

            <button
                type="button"
                className={secondary}
                disabled={
                    disabled ||
                    i <= 0 ||
                    !canNavigate(lessons[i - 1])
                }
                onClick={() =>
                    void onNavigate(lessons[i - 1].lesson_id)
                }
            >
                <span aria-hidden="true">←</span>
                Previous lesson
            </button>

            <div className="flex flex-wrap items-center gap-3">

                {/* NEXT LESSON */}

                <button
                    type="button"
                    className={primary}
                    disabled={
                        disabled ||
                        !canAdvance ||
                        i >= lessons.length - 1
                    }
                    onClick={() =>
                        void onNavigate(lessons[i + 1].lesson_id)
                    }
                >
                    Next lesson
                    <span aria-hidden="true">→</span>
                </button>

                {/* FINISH TRAINING */}

                {!readOnly && readyToComplete && (
                    <button
                        type="button"
                        className={primary}
                        disabled={disabled}
                        onClick={() => void onFinish()}
                    >
                        <span aria-hidden="true">✓</span>
                        Finish training
                    </button>
                )}

            </div>

        </footer>
    );
}