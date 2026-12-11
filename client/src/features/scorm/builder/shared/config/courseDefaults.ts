import type {
    AssessmentSettings,
    CourseFields
} from "../api/builderApi.types";

export const COURSE_DEFAULTS = {
    learningLessonMandatory: false,
    contentBlockMandatory: false,
    assessmentMandatory: true,
    questionType: "mcq_single",
    optionsPerQuestion: 4,
    marksPerQuestion: 1,
    passingPercentage: 60,
    maximumAttempts: null,
    navigationMode: "free"
} as const;

export const defaultAssessment: AssessmentSettings = {
    passing_percentage: 60,
    maximum_attempts: null,
    time_limit_minutes: null,
    shuffle_questions: true,
    shuffle_options: true,
    show_feedback: true
};

export const defaultCourse: CourseFields = {
    title: "",
    description: null,

    // Department
    category: null,

    learning_objectives: [],

    // Target Ranks
    target_audience: [],

    // Target Ship Types
    ship_types: [],

    // Internal defaults
    language: "en",
    estimated_duration_minutes: null,

    cover_asset_id: null,

    theme_config: {},

    navigation_config: {
        mode: "free",
        previous_navigation_enabled: true,
        continue_gating_enabled: false,
        search_enabled: true,
        sidebar_enabled: true
    },

    completion_config: {}
};