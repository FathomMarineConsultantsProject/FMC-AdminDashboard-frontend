import type {
    CourseDetail
} from "../api/builderApi.types";

import type {
    WizardForm
} from "../types/wizard.types";

import {
    defaultCourse,
    defaultAssessment
} from "../config/courseDefaults";


// =====================================================
// INITIAL FORM
// =====================================================

export function emptyForm(): WizardForm {

    return {
        course: {
            ...defaultCourse,
            learning_objectives: [],
            target_audience: [],
            ship_types: []
        },

        companyId: null,

        cover: {
            assetId: null
        },

        lessons: [],

        assessmentTitle: "Final Assessment",

        assessmentSettings: {
            ...defaultAssessment
        },

        questions: [],

        legacyAssessmentIds: []
    };
}


// =====================================================
// MAP EXISTING COURSE TO WIZARD
// =====================================================

export function mapCourseToForm(
    data: CourseDetail
): WizardForm {

    const ordered = [...data.lessons].sort(
        (a, b) => a.sort_order - b.sort_order
    );

    const assessments = ordered.filter(
        lesson => lesson.lesson_type === "assessment"
    );

    const assessment = assessments[0];

    return {

        ...emptyForm(),

        courseId: data.course_id,

        companyId: data.company_id,

        // COURSE INFORMATION

        course: {

            ...defaultCourse,

            title: data.title,

            description: data.description,

            category: data.category,

            learning_objectives:
                data.learning_objectives ?? [],

            target_audience:
                data.target_audience ?? [],

            ship_types:
                data.ship_types ?? [],

            language:
                data.language ?? "en",

            estimated_duration_minutes:
                data.estimated_duration_minutes ?? null,

            cover_asset_id:
                data.cover_asset_id,

            theme_config:
                data.theme_config,

            navigation_config:
                data.navigation_config,

            completion_config:
                data.completion_config
        },

        // COVER IMAGE

        cover: {
            assetId: data.cover_asset_id
        },

        // LEARNING LESSONS

        lessons: ordered

            .filter(
                lesson =>
                    lesson.lesson_type === "learning"
            )

            .map(lesson => ({

                key: lesson.lesson_id,

                id: lesson.lesson_id,

                title: lesson.title,

                description: lesson.description,

                estimated_duration_minutes:
                    lesson.estimated_duration_minutes,

                lesson_type: "learning",

                is_mandatory:
                    lesson.is_mandatory,

                settings: lesson.settings,

                // CONTENT BLOCKS

                blocks: [...lesson.blocks]

                    .sort(
                        (a, b) =>
                            a.sort_order - b.sort_order
                    )

                    .map(block => ({

                        key: block.block_id,

                        id: block.block_id,

                        block_type: block.block_type,

                        block_variant: block.block_variant,

                        content: block.content,

                        settings: block.settings,

                        styles: block.styles,

                        is_mandatory: block.is_mandatory,

                        assets: block.assets.map(({
                            asset_id,
                            usage_role,
                            sort_order
                        }) => ({
                            asset_id,
                            usage_role,
                            sort_order
                        })),

                        ...(
                            block.block_type === "image" &&
                            block.block_variant === "banner"
                                ? {
                                    image: {
                                        assetId:
                                            block.assets[0]
                                                ?.asset_id ?? null
                                    }
                                }
                                : {}
                        )
                    }))
            })),

        // FINAL ASSESSMENT

        assessmentId:
            assessment?.lesson_id,

        assessmentTitle:
            assessment?.title ?? "Final Assessment",

        assessmentSettings: {

            ...defaultAssessment,

            ...assessment?.settings,

            maximum_attempts: null,

            show_feedback: true
        },

        // ASSESSMENT QUESTIONS

        questions: [...(assessment?.questions ?? [])]

            .sort(
                (a, b) => a.sort_order - b.sort_order
            )

            .map(question => ({

                key: question.question_id,

                id: question.question_id,

                question_type: question.question_type,

                question_text: question.question_text,

                options: question.options,

                correct_answer: question.correct_answer,

                correct_feedback:
                    question.correct_feedback,

                incorrect_feedback:
                    question.incorrect_feedback,

                marks: Number(question.marks),

                settings: question.settings
            })),

        legacyAssessmentIds:

            assessments
                .slice(1)
                .map(lesson => lesson.lesson_id)
    };
}