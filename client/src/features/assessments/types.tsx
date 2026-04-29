export interface AssessmentOptionPayload {
    option_text: string;
    is_correct: boolean;
    option_order: number;
}

export interface AssessmentQuestionPayload {
    question_text: string;
    question_type: 'mcq_single' | 'mcq_multiple' | 'subjective';
    marks: number;
    question_order: number;
    options?: AssessmentOptionPayload[];
}

export interface CreateAssessmentPayload {
    title: string;
    description: string;
    assessment_type: 'mcq_single' | 'mcq_multiple' | 'subjective',
    category: string;
    difficulty_level: string;
    passing_percentage: number;
    duration_minutes?: number;
    instructions: string;
    is_published: boolean;
    allow_multiple_attempts: boolean;
    max_attempts: number;
    randomize_questions: boolean;
    show_result_immediately: boolean;
    company_id?: string;
    ship_id?: number;
    questions: AssessmentQuestionPayload[];
}

export interface FormattedQuestion {
    question_text: string;
    question_type: 'mcq_single' | 'mcq_multiple' | 'subjective';
    marks: number;
    question_order: number;
    options?: {
        option_text: string;
        is_correct: boolean;
        option_order: number;
    }[];
}

