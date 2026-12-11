export type UUID=string;export type LessonType="learning"|"assessment";export type QuestionType="mcq_single"|"mcq_multiple"|"true_false";export type BlockType="text"|"image"|"list"|"interactive"|"knowledge_check"|"divider"|"media";
export type JsonObject=Record<string,unknown>;
export interface ScormAsset {asset_id:UUID;asset_type:string;original_filename:string;mime_type:string;view_url?:string|null;path?:string;expires_in?:number|null;authoring?:{display_name?:string;description?:string;alt_text?:string;tags?:string[]};metadata?:JsonObject;}
export interface BlockAsset {asset_id:UUID;usage_role?:string;sort_order?:number;}
export interface ScormBlock {block_id:UUID;block_type:BlockType;block_variant:string;schema_version:number;sort_order:number;content:JsonObject;settings:JsonObject;styles:JsonObject;is_mandatory:boolean;assets:BlockAsset[];}
export interface AssessmentSettings {passing_percentage?:number;maximum_attempts?:number|null;shuffle_questions?:boolean;shuffle_options?:boolean;show_feedback?:boolean;time_limit_minutes?:number|null;}
export interface QuestionOption {id:string;text:string;asset_id?:UUID|null;}
export interface ScormQuestion {question_id:UUID;question_type:QuestionType;question_text:string;options:QuestionOption[];marks:number|string;image_asset_id?:UUID|null;settings?:{image_asset_id?:UUID|null;shuffle_options?:boolean;show_feedback?:boolean};sort_order?:number;}
export interface AuthoringQuestion extends ScormQuestion {correct_answer:string[];correct_feedback?:string|null;incorrect_feedback?:string|null;}
export interface ScormLesson {lesson_id:UUID;title:string;description:string|null;lesson_type:LessonType;sort_order:number;is_mandatory:boolean;estimated_duration_minutes:number|null;settings:AssessmentSettings&JsonObject;total_questions?:number;blocks:ScormBlock[];}
export interface ScormCourse {course_id:UUID;title:string;description:string|null;category:string|null;language:string;learning_objectives:string[];target_audience:string[];cover_asset_id:UUID|null;estimated_duration_minutes:number|null;schema_version:number;theme_config:JsonObject;navigation_config:JsonObject;completion_config:JsonObject;lessons:ScormLesson[];assets:ScormAsset[];}
export interface AuthoringLesson extends ScormLesson {questions:AuthoringQuestion[];}
export interface AuthoringCourse extends Omit<ScormCourse,"lessons"> {lessons:AuthoringLesson[];}
export interface ExportedScormCourse extends AuthoringCourse {assets:(ScormAsset&{path:string})[];}
