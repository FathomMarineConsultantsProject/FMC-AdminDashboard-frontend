import {scormBuilderApi as api} from "../../shared/api/builderHttp";
export const assessmentApi = { createLesson:api.createLesson, updateLesson:api.updateLesson, deleteLesson:api.deleteLesson, createQuestion:api.createQuestion, updateQuestion:api.updateQuestion, deleteQuestion:api.deleteQuestion, reorderQuestions:api.reorderQuestions, updateAssessmentSettings:api.updateAssessmentSettings };
