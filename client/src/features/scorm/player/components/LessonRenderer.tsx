import type {
    ScormCourse,
    ScormLesson
} from "../types/course.types";

import { getVisibleBlocks } from "../core/navigationEngine";
import BlockRenderer from "../blocks/BlockRenderer";

export default function LessonRenderer({
    course,
    lesson,
    completedBlockIds,
    passedKnowledgeCheckIds,
    readOnly,
    disabled,
    gatingEnabled,
    onCompleteBlock,
    onSubmitKnowledgeCheck
}: {
    course: ScormCourse;
    lesson: ScormLesson;
    completedBlockIds: readonly string[];
    passedKnowledgeCheckIds: readonly string[];
    readOnly: boolean;
    disabled: boolean;
    gatingEnabled: boolean;
    onCompleteBlock: (
        lessonId: string,
        blockId: string
    ) => Promise<void>;
    onSubmitKnowledgeCheck: (
        blockId: string,
        ids: string[]
    ) => Promise<{
        correct: boolean;
        feedback: string;
    }>;
}) {
    return (
        <section className="min-w-0 space-y-8">

            {/* LESSON HEADER */}

            <div className="
                rounded-xl
                border border-teal-100
                bg-gradient-to-r
                from-emerald-50 via-white to-sky-50
                px-5 py-7
                sm:px-8 sm:py-9
            ">

                <p className="text-xs font-semibold uppercase tracking-widest text-teal-700">
                    Learning lesson
                </p>

                <h2 className="
                    mt-3 break-words
                    text-2xl font-bold
                    leading-tight tracking-tight
                    text-slate-900
                    sm:text-3xl lg:text-4xl
                ">
                    {lesson.title}
                </h2>

                <div
                    className="mt-4 h-1 w-12 rounded-full bg-teal-600"
                    aria-hidden="true"
                />

                {lesson.description && (
                    <p className="mt-4 whitespace-pre-wrap break-words text-base leading-7 text-slate-600">
                        {lesson.description}
                    </p>
                )}

            </div>

            {/* LEARNING CONTENT */}

            <div className="mx-auto max-w-4xl space-y-8 px-0 sm:px-2">

                {getVisibleBlocks(
                    lesson.blocks,
                    completedBlockIds,
                    gatingEnabled
                ).map(b => (

                    <div
                        key={b.block_id}
                        id={`scorm-block-${b.block_id}`}
                        data-block-id={b.block_id}
                        className="min-w-0 space-y-3 break-words leading-7"
                    >

                        {/* EXISTING BLOCK RENDERER */}

                        <BlockRenderer
                            block={b}
                            course={course}
                            completed={
                                completedBlockIds.includes(b.block_id) ||
                                passedKnowledgeCheckIds.includes(b.block_id)
                            }
                            readOnly={readOnly}
                            disabled={disabled}
                            onComplete={() =>
                                onCompleteBlock(
                                    lesson.lesson_id,
                                    b.block_id
                                )
                            }
                            onKnowledgeCheck={ids =>
                                onSubmitKnowledgeCheck(b.block_id, ids)
                            }
                        />

                        {/* EXISTING MANDATORY BLOCK COMPLETION */}

                        {
                            lesson.is_mandatory &&
                            b.is_mandatory &&
                            b.block_type !== "knowledge_check" &&
                            b.block_type !== "divider" &&
                            !readOnly &&
                            !completedBlockIds.includes(b.block_id) && (

                                <button
                                    type="button"
                                    className="
                                        inline-flex items-center gap-2
                                        rounded-lg
                                        border border-teal-200
                                        bg-teal-50
                                        px-4 py-2.5
                                        text-sm font-medium text-teal-700
                                        transition
                                        hover:bg-teal-100
                                        disabled:cursor-not-allowed
                                        disabled:opacity-50
                                    "
                                    disabled={disabled}
                                    onClick={() =>
                                        void onCompleteBlock(
                                            lesson.lesson_id,
                                            b.block_id
                                        ).catch(() => undefined)
                                    }
                                >
                                    <span aria-hidden="true">✓</span>
                                    Mark complete
                                </button>

                            )
                        }

                    </div>
                ))}

            </div>

        </section>
    );
}