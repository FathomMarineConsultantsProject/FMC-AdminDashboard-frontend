export type JsonObject = Record<string, unknown>;
export type LessonType = "learning" | "assessment";
export type BlockType = "text" | "image" | "list" | "interactive" | "knowledge_check" | "divider" | "media";
export type QuestionType = "mcq_single" | "mcq_multiple" | "true_false";
export interface CourseFields {
    title: string;
    description: string | null;

    // Department
    category: string | null;

    learning_objectives: string[];

    // Target Ranks
    target_audience: string[];

    // Target Ship Types
    ship_types: string[];

    // Retained internally for backward compatibility
    language: string;
    estimated_duration_minutes: number | null;

    cover_asset_id: string | null;
    theme_config: JsonObject;
    navigation_config: JsonObject;
    completion_config: JsonObject;
}
export type CreateCoursePayload = Pick<CourseFields, "title"> & Partial<Omit<CourseFields, "title">> & { company_id?: string | null };
export type UpdateCoursePayload = Partial<CourseFields>;
export interface CourseRecord extends CourseFields {
    course_id: string;
    company_id: string | null;
    schema_version: number;
    is_deleted: boolean;
    created_by: number;
    updated_by: number | null;
    created_at: string;
    updated_at: string;
}
export interface CourseCounts {
    total_lessons: number;
    total_assessments: number;
    total_blocks: number;
    total_questions: number;
    total_packages: number;
}
export interface CourseListItem extends CourseRecord, CourseCounts {
    company_name: string | null;
    created_by_name: string | null;
}
export interface CourseListQuery { page?: number; limit?: number; search?: string; category?: string; company_id?: string; }
export interface CourseListResponse {
    success: true; message: string; count: number; total: number; page: number;
    limit: number; total_pages: number; data: CourseListItem[];
}
export interface LessonFields {
    title: string;
    description: string | null;
    lesson_type: LessonType;
    settings: JsonObject;
    estimated_duration_minutes: number | null;
    is_mandatory: boolean;
}
export type CreateLessonPayload = Pick<LessonFields, "title"> & Partial<Omit<LessonFields, "title">>;
export type UpdateLessonPayload = Partial<LessonFields>;
export interface LessonRecord extends LessonFields { lesson_id: string; course_id: string; sort_order: number; }
export interface BlockAssetInput { asset_id: string; usage_role?: string; sort_order?: number; }
export interface BlockAssetRecord extends BlockAssetInput {
    block_asset_id: string; usage_role: string; sort_order: number;
    asset_type: string; original_filename: string; mime_type: string;
    file_size_bytes: number | string; metadata: JsonObject; status: string;
}
export interface BlockFields {
    block_type: BlockType;
    block_variant: string | null;
    content: JsonObject;
    settings: JsonObject;
    styles: JsonObject;
    is_mandatory: boolean;
}
export type CreateBlockPayload = Pick<BlockFields, "block_type"> & Partial<Omit<BlockFields, "block_type">> & { assets?: BlockAssetInput[] };
export type UpdateBlockPayload = Partial<BlockFields> & { assets?: BlockAssetInput[] };
export interface BlockRecord extends BlockFields { block_id: string; lesson_id: string; sort_order: number; schema_version: number; }
export interface BlockDetail extends BlockRecord { assets: BlockAssetRecord[]; }
export interface QuestionOption { id: string; text: string; asset_id?: string | null; }
export interface QuestionSettings { image_asset_id?: string | null; shuffle_options?: boolean; show_feedback?: boolean; }
export interface QuestionFields {
    question_type: QuestionType; question_text: string; options: QuestionOption[];
    correct_answer: string[]; correct_feedback: string | null; incorrect_feedback: string | null;
    marks: number; settings: QuestionSettings;
}
export type CreateQuestionPayload = Pick<QuestionFields, "question_type" | "question_text" | "options" | "correct_answer"> & Partial<Omit<QuestionFields, "question_type" | "question_text" | "options" | "correct_answer">>;
export type UpdateQuestionPayload = Partial<QuestionFields>;
export interface QuestionRecord extends Omit<QuestionFields, "marks"> {
    question_id: string; lesson_id: string; sort_order: number; marks: number | string;
}
export interface AssessmentSettings {
    passing_percentage: number; maximum_attempts: number | null; shuffle_questions: boolean;
    shuffle_options: boolean; show_feedback: boolean; time_limit_minutes: number | null;
}
export interface QuestionListResponse {
    lesson_id: string; course_id: string; title: string; settings: AssessmentSettings & JsonObject;
    total_questions: number; total_marks: number; questions: QuestionRecord[];
}
export interface LessonDetail extends LessonRecord { blocks: BlockDetail[]; questions: QuestionRecord[]; }
export interface PackageSummary {
    package_id: string; package_filename: string; scorm_standard: string; player_version: string;
    package_size_bytes: number | string; validation_status: string; generated_at: string; generated_by: number;
}
export interface CourseDetailCounts extends CourseCounts { total_asset_relationships: number; total_generated_packages: number; }
export interface CourseDetail extends CourseListItem, CourseDetailCounts {
    lessons: LessonDetail[]; packages: PackageSummary[]; summary: CourseDetailCounts;
}
export interface ValidationIssue { code: string; path: string; message: string; }
export interface ValidationReport {
    course_id: string; valid: boolean; total_errors: number; total_warnings: number;
    summary: { total_lessons: number; total_learning_lessons: number; total_assessments: number; total_blocks: number; total_questions: number; total_assets: number; };
    errors: ValidationIssue[]; warnings: ValidationIssue[];
}
export interface PackageDownload {
    package_id: string; course_id: string; package_filename: string; package_size_bytes: number | string;
    package_checksum: string; content_checksum: string; scorm_standard: "1.2"; player_version: string;
    validation_status: string; generated_at: string; download_url: string; expires_in: number;
}
export interface ScormBuilderApiOptions { basePath?: string; exportTimeoutMs?: number; }
