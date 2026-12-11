import type {
    ExportedScormCourse
} from "../types/course.types";

import type {
    RuntimeAdapter
} from "../types/adapter.types";

import {
    createLocalRuntimeEngine
} from "./LocalRuntimeEngine";


// =====================================================
// STANDALONE RUNTIME ADAPTER
// =====================================================
//
// Supports downloaded E-modules without:
//
// - External LMS API
// - Internet connection
// - Backend REST API
// - Authentication token
// - Database connection
//
// All runtime state remains in memory.
//
// =====================================================

export function createStandaloneRuntime(
    course: ExportedScormCourse
): RuntimeAdapter {

    // =================================================
    // STEP 1: VALIDATE FINAL ASSESSMENT
    // =================================================

    const hasAssessment = course.lessons.some(

        lesson =>
            lesson.lesson_type === "assessment" &&
            lesson.questions.length > 0

    );

    if (!hasAssessment) {

        throw new Error(
            "A final assessment is required for standalone training."
        );
    }


    // =================================================
    // STEP 2: PREPARE LOCAL COURSE CONFIGURATION
    // =================================================
    //
    // Create a separate course configuration.
    //
    // Do not modify the original exported course.
    // Online and external LMS configurations remain
    // unaffected.
    //
    // =================================================

    const localCourse: ExportedScormCourse = {

        ...course,

        navigation_config: {

            ...course.navigation_config,

            // Allow free navigation.

            mode: "free",

            previous_navigation_enabled: true,

            // Incorrect knowledge checks must not
            // block further learning.

            continue_gating_enabled: false

        },

        lessons: course.lessons.map(lesson => ({

            ...lesson,

            // Passing the assessment is the only
            // mandatory completion requirement.

            is_mandatory:
                lesson.lesson_type === "assessment",

            settings:

                lesson.lesson_type === "assessment"

                    ? {

                        ...lesson.settings,

                        // Unlimited assessment attempts.

                        maximum_attempts: null,

                        // No assessment timeout.

                        time_limit_minutes: null,

                        // Immediate answer feedback.

                        show_feedback: true

                    }

                    : {

                        ...lesson.settings

                    }

        }))
    };


    // =================================================
    // STEP 3: INITIALIZE LOCAL RUNTIME ENGINE
    // =================================================
    //
    // Reuse the existing in-memory runtime engine.
    //
    // "preview" is used internally because the existing
    // engine supports local execution in this mode.
    //
    // The public adapter mode remains "standalone".
    //
    // No external LMS initialization is performed.
    //
    // =================================================

    const engine = createLocalRuntimeEngine(

        localCourse,

        "preview"

    );


    // =================================================
    // STEP 4: RETURN STANDALONE RUNTIME ADAPTER
    // =================================================

    return {

        mode: "standalone",


        // =============================================
        // READ-ONLY STATUS
        // =============================================

        get readOnly() {

            return engine.readOnly;

        },


        // =============================================
        // INITIALIZE TRAINING
        // =============================================

        initialize: () => {

            return engine.initialize();

        },


        // =============================================
        // RETRIEVE CURRENT LOCAL STATE
        // =============================================

        resume: () => {

            return engine.resume();

        },


        // =============================================
        // RECOVER LOCAL SESSION
        // =============================================

        reconnect: () => {

            return engine.reconnect();

        },


        // =============================================
        // UPDATE IN-MEMORY PROGRESS
        // =============================================
        //
        // No database or browser storage persistence.
        //
        // Refreshing the downloaded package starts
        // a fresh training attempt.
        //
        // =============================================

        saveProgress: payload => {

            return engine.saveProgress(payload);

        },


        // =============================================
        // START FINAL ASSESSMENT
        // =============================================

        startAssessment: lessonId => {

            return engine.startAssessment(lessonId);

        },


        // =============================================
        // SUBMIT INDIVIDUAL ASSESSMENT ANSWER
        // =============================================

        submitAssessmentAnswer: (

            assessmentId,

            questionId,

            optionIds

        ) => {

            return engine.submitAssessmentAnswer(

                assessmentId,

                questionId,

                optionIds

            );

        },


        // =============================================
        // SUBMIT FINAL ASSESSMENT
        // =============================================
        //
        // Calculate:
        //
        // - Total marks
        // - Obtained marks
        // - Correct answers
        // - Percentage
        // - Pass / Fail
        //
        // =============================================

        submitAssessment: payload => {

            return engine.submitAssessment(payload);

        },


        // =============================================
        // SUBMIT KNOWLEDGE CHECK
        // =============================================

        submitKnowledgeCheck: (

            blockId,

            selectedOptions

        ) => {

            return engine.submitKnowledgeCheck(

                blockId,

                selectedOptions

            );

        },


        // =============================================
        // HEARTBEAT
        // =============================================
        //
        // No backend heartbeat is required.
        //
        // =============================================

        heartbeat: async () => {

            // Intentionally disabled.

        },


        // =============================================
        // COMPLETE TRAINING
        // =============================================
        //
        // Completion requires passing the assessment.
        //
        // Result is available locally in memory.
        //
        // =============================================

        finish: () => {

            return engine.finish();

        },


        // =============================================
        // END TRAINING SESSION
        // =============================================

        endSession: () => {

            return engine.endSession();

        }

    };
}