import type {CourseFields,LessonFields,BlockFields,BlockAssetInput,QuestionFields,AssessmentSettings,ValidationReport} from "../api/builderApi.types";
export interface ImageValue { assetId: string|null; file?: File; url?: string; }
export interface BlockForm extends BlockFields { key:string; id?:string; assets:BlockAssetInput[]; image?:ImageValue; }
export interface LessonForm extends LessonFields { key:string; id?:string; blocks:BlockForm[]; }
export interface QuestionForm extends QuestionFields { key:string; id?:string; }
export interface WizardForm { courseId?:string; companyId:string|null; course:CourseFields; cover:ImageValue; lessons:LessonForm[]; assessmentId?:string; assessmentTitle:string; assessmentSettings:AssessmentSettings; questions:QuestionForm[]; legacyAssessmentIds:string[]; report?:ValidationReport; }
export type WizardStep=1|2|3|4|5|6|7;
export const newKey=()=>globalThis.crypto.randomUUID();
