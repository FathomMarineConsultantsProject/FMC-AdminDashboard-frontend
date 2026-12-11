import { useRef, useState } from "react";

import { useWizard } from "../../wizard/WizardContext";

import { courseApi } from "../api/courseApi";

import { saveImage } from "../api/assetApi";

import { lessonApi }
    from "../../steps/step03-lessons/lessonApi";

import { blockApi }
    from "../../steps/step04-lesson-content/blockApi";

import { assessmentApi }
    from "../../steps/step05-final-assessment/assessmentApi";

import { validationApi }
    from "../../steps/step06-review-validation/validationApi";

import { validateCourseInformation }
    from "../../steps/step01-course-information/courseInformation.validation";

import { validateLessons }
    from "../../steps/step03-lessons/lesson.validation";

import { validateBlock }
    from "../../steps/step04-lesson-content/block.validation";

import { validateAssessment }
    from "../../steps/step05-final-assessment/assessment.validation";

import {
    lessonPayload,
    blockPayload,
    questionPayload
} from "../utils/buildSavePayload";

import type {
    BlockForm,
    LessonForm,
    WizardForm,
    WizardStep,
    QuestionForm
} from "../types/wizard.types";

import { errorText }
    from "../components/ErrorMessage";

import { defaultCourse }
    from "../config/courseDefaults";


// =====================================================
// HELPER 1 — COMPARE TWO VALUES
// =====================================================

const same = (
    a: unknown,
    b: unknown
) => JSON.stringify(a) === JSON.stringify(b);


// =====================================================
// HELPER 2 — REPLACE LESSON
// =====================================================

const replaceLesson = (
    f: WizardForm,
    l: LessonForm
) => ({

    ...f,

    lessons: f.lessons.map(x =>
        x.key === l.key ? l : x
    )
});


// =====================================================
// HELPER 3 — INSERT OR UPDATE LESSON
// =====================================================

const upsertLesson = (
    f: WizardForm,
    l: LessonForm
) => ({

    ...f,

    lessons: f.lessons.some(
        x => x.key === l.key
    )

        ? f.lessons.map(
            x => x.key === l.key ? l : x
        )

        : [...f.lessons, l]
});


// =====================================================
// HELPER 4 — INSERT OR UPDATE CONTENT BLOCK
// =====================================================

const upsertBlock = (
    f: WizardForm,
    key: string,
    b: BlockForm
) => ({

    ...f,

    lessons: f.lessons.map(l =>

        l.key !== key

            ? l

            : {

                ...l,

                blocks: l.blocks.some(
                    x => x.key === b.key
                )

                    ? l.blocks.map(
                        x => x.key === b.key ? b : x
                    )

                    : [...l.blocks, b]
            }
    )
});


// =====================================================
// HELPER 5 — INSERT OR UPDATE QUESTION
// =====================================================

const upsertQuestion = (
    f: WizardForm,
    q: QuestionForm
) => ({

    ...f,

    questions: f.questions.some(
        x => x.key === q.key
    )

        ? f.questions.map(
            x => x.key === q.key ? q : x
        )

        : [...f.questions, q]
});


// =====================================================
// MAIN SAVE HOOK
// =====================================================

export function useStepSave() {

    const {

        current,

        baseline,

        update,

        commit

    } = useWizard();


    // =================================================
    // SAVE STATE
    // =================================================

    const [saving, setSaving] =
        useState(false);

    const [error, setError] =
        useState<string | null>(null);

    const lock = useRef(false);


    // =================================================
    // STEP 1 — SAVE COURSE INFORMATION
    // =================================================

    async function saveCourse() {

    const f = current();

    validateCourseInformation(f.course);

    const {
        cover_asset_id: _cover,
        language: _language,
        estimated_duration_minutes: _duration,
        ...fields
    } = f.course;

    const data = {

        ...fields,

        title: fields.title.trim(),

        category: fields.category?.trim() ?? null,

        learning_objectives:
            fields.learning_objectives
                .map(x => x.trim())
                .filter(Boolean),

        // TARGET RANKS

        target_audience: [
            ...new Set(
                fields.target_audience
                    .map(x => x.trim())
                    .filter(Boolean)
            )
        ],

        // TARGET SHIP TYPES

        ship_types: [
            ...new Set(
                (fields.ship_types ?? [])
                    .map(x => x.trim())
                    .filter(Boolean)
            )
        ],

        theme_config:
            defaultCourse.theme_config,

        navigation_config:
            defaultCourse.navigation_config,

        completion_config:
            defaultCourse.completion_config
    };

    const {
        cover_asset_id: _old,
        language: _oldLanguage,
        estimated_duration_minutes: _oldDuration,
        ...old
    } = baseline().course;

    // Skip unnecessary API calls.

    if (
        f.courseId &&
        same(data, old)
    ) {
        return;
    }

    // CREATE OR UPDATE COURSE

    const record = f.courseId

        ? await courseApi.update(
            f.courseId,
            data
        )

        : await courseApi.create(data);

    // UPDATE WIZARD STATE

    const apply = (x: WizardForm) => ({

        ...x,

        courseId: record.course_id,

        companyId: record.company_id,

        course: {
            ...x.course,
            ...data,

            language:
                record.language ?? "en",

            estimated_duration_minutes:
                record.estimated_duration_minutes ?? null
        }
    });

    update(apply);

    commit(apply);
}


    // =================================================
    // STEP 2 — SAVE COVER IMAGE
    // =================================================

    async function saveCover() {

        const f = current();

        const id = f.courseId!;

        let assetId = f.cover.assetId;


        // Upload new cover image if selected.

        if (f.cover.file) {

            assetId = await saveImage(

                f.cover.file,

                f.companyId
            );

            update(x => ({

                ...x,

                cover: { assetId }
            }));
        }


        // Save only if the cover reference changed.

        if (
            assetId !== baseline().course.cover_asset_id
        ) {

            await courseApi.update(id, {

                cover_asset_id: assetId
            });


            const apply = (x: WizardForm) => ({

                ...x,

                cover: { assetId },

                course: {

                    ...x.course,

                    cover_asset_id: assetId
                }
            });

            update(apply);

            commit(apply);
        }
    }


    // =================================================
    // STEP 3 — SAVE LEARNING LESSONS
    // =================================================

    async function saveLessons() {

        const f = current();

        validateLessons(f.lessons);


        // ---------------------------------------------
        // DELETE REMOVED LESSONS
        // ---------------------------------------------

        for (const old of baseline().lessons) {

            if (

                old.id &&

                !f.lessons.some(
                    l => l.key === old.key
                )

            ) {

                await lessonApi.deleteLesson(
                    old.id
                );

                commit(x => ({

                    ...x,

                    lessons: x.lessons.filter(
                        l => l.key !== old.key
                    )
                }));
            }
        }


        // ---------------------------------------------
        // CREATE OR UPDATE LESSONS
        // ---------------------------------------------

        for (const l of current().lessons) {

            const previous =
                baseline().lessons.find(
                    x => x.key === l.key
                );


            if (

                !l.id ||

                !previous ||

                l.is_mandatory !== false ||

                !same(
                    lessonPayload(l),
                    lessonPayload(previous)
                )

            ) {

                const row = l.id

                    ? await lessonApi.updateLesson(

                        l.id,

                        lessonPayload(l)
                    )

                    : await lessonApi.createLesson(

                        f.courseId!,

                        lessonPayload(l)
                    );


                const saved = {

                    ...l,

                    id: row.lesson_id,

                    is_mandatory: false
                };


                update(x =>
                    replaceLesson(x, saved)
                );


                commit(x =>

                    upsertLesson(x, {

                        ...saved,

                        blocks: previous?.blocks ?? []
                    })
                );
            }
        }


        // ---------------------------------------------
        // REORDER LESSONS
        // Keep assessment lessons after learning.
        // ---------------------------------------------

        const ids =
            current().lessons.map(
                l => l.id!
            );

        const all = [

            ...ids,

            ...(current().assessmentId

                ? [current().assessmentId!]

                : []
            ),

            ...current().legacyAssessmentIds
        ];


        await lessonApi.reorderLessons(

            f.courseId!,

            all
        );


        commit(x => ({

            ...x,

            lessons: ids.map(

                id => x.lessons.find(
                    l => l.id === id
                )!
            )
        }));
    }


    // =================================================
    // STEP 4 — SAVE LESSON CONTENT BLOCKS
    // =================================================

    async function saveBlocks() {

        const f = current();


        // ---------------------------------------------
        // VALIDATE LESSONS AND BLOCKS
        // ---------------------------------------------

        for (const l of f.lessons) {

            if (
                !l.id ||
                !l.blocks.length
            ) {

                throw new Error(
                    `Add content to ${l.title}.`
                );
            }


            for (const b of l.blocks) {

                validateBlock(b);
            }
        }


        // ---------------------------------------------
        // PROCESS EACH LESSON
        // ---------------------------------------------

        for (const l of f.lessons) {

            const old =

                baseline().lessons.find(
                    x => x.key === l.key
                )?.blocks ?? [];


            // -----------------------------------------
            // DELETE REMOVED CONTENT BLOCKS
            // -----------------------------------------

            for (const b of old) {

                if (

                    b.id &&

                    !l.blocks.some(
                        x => x.key === b.key
                    )

                ) {

                    await blockApi.deleteBlock(
                        b.id
                    );


                    commit(x => ({

                        ...x,

                        lessons: x.lessons.map(a =>

                            a.key === l.key

                                ? {

                                    ...a,

                                    blocks: a.blocks.filter(
                                        y => y.key !== b.key
                                    )
                                }

                                : a
                        )
                    }));
                }
            }


            // -----------------------------------------
            // CREATE OR UPDATE CONTENT BLOCKS
            // -----------------------------------------

            for (let b of l.blocks) {


                // =====================================
                // IMAGE ASSET MANAGEMENT
                // =====================================

                if (

                    b.image &&

                    (

                        b.image.file ||

                        !b.id ||

                        b.image.assetId !==

                            old.find(
                                x => x.key === b.key
                            )?.image?.assetId

                    )

                ) {

                    let assetId = b.image.assetId;


                    // Upload image when a new file exists.

                    if (b.image.file) {

                        assetId = await saveImage(

                            b.image.file,

                            f.companyId
                        );


                        b = {

                            ...b,

                            image: { assetId }
                        };


                        update(x =>

                            upsertBlock(
                                x,
                                l.key,
                                b
                            )
                        );
                    }


                    // Attach uploaded asset to block.

                    b = {

                        ...b,

                        assets: assetId

                            ? [

                                {
                                    asset_id: assetId,

                                    usage_role: "content",

                                    sort_order: 0
                                }

                            ]

                            : []
                    };
                }


                // =====================================
                // KNOWLEDGE CHECK FEEDBACK
                // =====================================

                if (

                    b.block_type === "knowledge_check" &&

                    b.block_variant === "mcq_single"

                ) {

                    const opts = b.content.options as {

                        id: string;

                        text: string;

                    }[];


                    const correct = opts.find(

                        o =>

                            o.id ===

                            (
                                b.content.correct_answer as string[]
                            )[0]
                    );


                    b = {

                        ...b,

                        content: {

                            ...b.content,

                            correct_feedback:
                                "Correct answer.",

                            incorrect_feedback:
                                `Correct answer: ${correct?.text ?? ""}`
                        }
                    };
                }


                // =====================================
                // COMPARE WITH SAVED BLOCK
                // =====================================

                const prev = old.find(
                    x => x.key === b.key
                );


                if (

                    !b.id ||

                    !prev ||

                    b.is_mandatory !== false ||

                    !same(
                        blockPayload(b),
                        blockPayload(prev)
                    )

                ) {

                    const row = b.id

                        ? await blockApi.updateBlock(

                            b.id,

                            blockPayload(b)
                        )

                        : await blockApi.createBlock(

                            l.id!,

                            blockPayload(b)
                        );


                    b = {

                        ...b,

                        id: row.block_id,

                        is_mandatory: false
                    };


                    update(x =>

                        upsertBlock(
                            x,
                            l.key,
                            b
                        )
                    );


                    commit(x =>

                        upsertBlock(
                            x,
                            l.key,
                            b
                        )
                    );
                }
            }


            // -----------------------------------------
            // REORDER CONTENT BLOCKS
            // -----------------------------------------

            const ids = current()

                .lessons.find(
                    x => x.key === l.key
                )!

                .blocks.map(
                    b => b.id!
                );


            await blockApi.reorderBlocks(

                l.id!,

                ids
            );


            commit(x => ({

                ...x,

                lessons: x.lessons.map(a =>

                    a.key === l.key

                        ? {

                            ...a,

                            blocks: ids.map(

                                id => a.blocks.find(
                                    b => b.id === id
                                )!
                            )
                        }

                        : a
                )
            }));
        }
    }


    // =================================================
    // STEP 5 — SAVE FINAL ASSESSMENT
    //
    // UPDATED:
    // maximum_attempts = null
    // show_feedback = true
    // =================================================

    async function saveAssessment() {

        const f = current();


        // ---------------------------------------------
        // VALIDATE ASSESSMENT
        // ---------------------------------------------

        validateAssessment(f);


        // ---------------------------------------------
        // PREPARE ASSESSMENT LESSON
        // ---------------------------------------------

        const fields = {

            title: f.assessmentTitle.trim(),

            lesson_type: "assessment" as const,

            is_mandatory: true
        };


        // ---------------------------------------------
        // CREATE OR UPDATE ASSESSMENT LESSON
        // ---------------------------------------------

        if (!f.assessmentId) {

            const row =
                await assessmentApi.createLesson(

                    f.courseId!,

                    fields
                );


            const apply = (x: WizardForm) => ({

                ...x,

                assessmentId: row.lesson_id,

                assessmentTitle: fields.title
            });


            update(apply);

            commit(apply);

        } else {

            await assessmentApi.updateLesson(

                f.assessmentId,

                fields
            );
        }


        const id =
            current().assessmentId!;


        // =============================================
        // SAVE ASSESSMENT SETTINGS
        //
        // IMPORTANT CHANGE
        //
        // Unlimited assessment attempts.
        // Always enable feedback.
        // =============================================

        await assessmentApi.updateAssessmentSettings(

            id,

            {

                ...f.assessmentSettings,

                maximum_attempts: null,

                show_feedback: true
            }
        );


        // Commit saved assessment settings.

        commit(x => ({

            ...x,

            assessmentTitle:
                f.assessmentTitle,

            assessmentSettings: {

                ...f.assessmentSettings
            }
        }));


        // ---------------------------------------------
        // RETRIEVE PREVIOUSLY SAVED QUESTIONS
        // ---------------------------------------------

        const old =
            baseline().questions;


        // ---------------------------------------------
        // DELETE REMOVED QUESTIONS
        // ---------------------------------------------

        for (const q of old) {

            if (

                q.id &&

                !f.questions.some(
                    x => x.key === q.key
                )

            ) {

                await assessmentApi.deleteQuestion(
                    q.id
                );


                commit(x => ({

                    ...x,

                    questions: x.questions.filter(
                        y => y.key !== q.key
                    )
                }));
            }
        }


        // ---------------------------------------------
        // CREATE OR UPDATE QUESTIONS
        // ---------------------------------------------

        for (const q of current().questions) {

            const previous = old.find(
                x => x.key === q.key
            );


            if (

                !q.id ||

                !previous ||

                !same(
                    questionPayload(q),
                    questionPayload(previous)
                ) ||

                q.marks !== 1 ||

                q.question_type !== "mcq_single"

            ) {

                const row = q.id

                    ? await assessmentApi.updateQuestion(

                        q.id,

                        questionPayload(q)
                    )

                    : await assessmentApi.createQuestion(

                        id,

                        questionPayload(q)
                    );


                const saved = {

                    ...q,

                    id: row.question_id,

                    marks: 1,

                    question_type:
                        "mcq_single" as const
                };


                update(x =>

                    upsertQuestion(
                        x,
                        saved
                    )
                );


                commit(x =>

                    upsertQuestion(
                        x,
                        saved
                    )
                );
            }
        }


        // ---------------------------------------------
        // REORDER ASSESSMENT QUESTIONS
        // ---------------------------------------------

        const ids = current().questions.map(
            q => q.id!
        );


        await assessmentApi.reorderQuestions(

            id,

            ids
        );


        // ---------------------------------------------
        // ENSURE ASSESSMENT IS THE LAST LESSON
        // ---------------------------------------------

        await lessonApi.reorderLessons(

            f.courseId!,

            [

                ...current().lessons.map(
                    l => l.id!
                ),

                id
            ]
        );


        // ---------------------------------------------
        // COMMIT FINAL QUESTION ORDER
        // ---------------------------------------------

        commit(x => ({

            ...x,

            questions: ids.map(

                id => x.questions.find(
                    q => q.id === id
                )!
            )
        }));
    }


    // =================================================
    // STEP 6 — VALIDATE COMPLETE COURSE
    // =================================================

    async function validate() {

        const f = current();


        // Validate course information.

        validateCourseInformation(f.course);


        // Validate lessons.

        validateLessons(f.lessons);


        // Validate final assessment.

        validateAssessment(f);


        // Validate learning content.

        for (const l of f.lessons) {

            if (!l.blocks.length) {

                throw new Error(
                    `Add content to ${l.title}.`
                );
            }

            l.blocks.forEach(validateBlock);
        }


        // Request backend validation.

        const report =
            await validationApi.validateCourse(
                f.courseId!
            );


        // Save validation report in wizard state.

        update(x => ({

            ...x,

            report
        }));


        // Prevent continuing if invalid.

        if (!report.valid) {

            throw new Error(
                "Course validation failed. Review the errors."
            );
        }
    }


    // =================================================
    // SAVE ORCHESTRATOR
    // =================================================

    async function run(step: WizardStep) {

        // Prevent multiple simultaneous saves.

        if (lock.current) {

            return false;
        }


        lock.current = true;

        setSaving(true);

        setError(null);


        try {

            switch (step) {


                // COURSE INFORMATION

                case 1:

                    await saveCourse();

                    break;


                // COVER IMAGE

                case 2:

                    await saveCover();

                    break;


                // LEARNING LESSONS

                case 3:

                    await saveLessons();

                    break;


                // LESSON CONTENT

                case 4:

                    await saveBlocks();

                    break;


                // FINAL ASSESSMENT

                case 5:

                    await saveAssessment();

                    break;


                // REVIEW AND VALIDATE
                // FINISH

                case 6:

                case 7:

                    await saveCourse();

                    await saveCover();

                    await saveLessons();

                    await saveBlocks();

                    await saveAssessment();

                    await validate();

                    break;
            }


            return true;

        } catch (e) {

            setError(errorText(e));

            return false;

        } finally {

            lock.current = false;

            setSaving(false);
        }
    }


    // =================================================
    // RETURN HOOK INTERFACE
    // =================================================

    return {

        save: run,

        saving,

        error
    };
}