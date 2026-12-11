import type { WizardForm } from "../../shared/types/wizard.types";
import { validOptions } from "../step04-lesson-content/block.validation";
export function validateAssessment(f: WizardForm) { const s = f.assessmentSettings; if (f.legacyAssessmentIds.length)
    throw new Error("This legacy course has multiple assessments. Resolve them in the backend before converting to a single final assessment."); if (!f.assessmentTitle.trim() || !f.questions.length)
    throw new Error("Add a final assessment with at least one question."); if (!Number.isFinite(s.passing_percentage) || s.passing_percentage <= 0 || s.passing_percentage > 100)
    throw new Error("Passing score must be above 0 and at most 100."); if (s.maximum_attempts !== null && (!Number.isInteger(s.maximum_attempts) || s.maximum_attempts < 1 || s.maximum_attempts > 100))
    throw new Error("Attempt limit must be 1–100 or unlimited."); if (s.time_limit_minutes !== null && (!Number.isInteger(s.time_limit_minutes) || s.time_limit_minutes < 1 || s.time_limit_minutes > 1440))
    throw new Error("Time limit must be 1–1440 minutes or unlimited."); for (const q of f.questions) {
    if (!q.question_text.trim())
        throw new Error("Enter every assessment question.");
    validOptions(q.options, q.correct_answer);
} }
