import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createAssessment } from '../api';
import SingleChoice from './SingleChoice';
import MultipleChoice from './MultipleChoice';
import Subjective from './Subjective';
import { CreateAssessmentPayload, FormattedQuestion, AssessmentQuestionPayload } from '../types';
// --- 1. Strict TypeScript Interfaces ---
export interface SingleChoiceQuestion {
    id: string;
    text: string;
    options: string[];
    correctOptionIndex: number | null;
}

export interface MultipleChoiceQuestion {
    id: string;
    text: string;
    options: string[];
    correctOptionsIndices: number[];
}

export interface SubjectiveQuestion {
    id: string;
    text: string;
}

export type AssessmentQuestion = SingleChoiceQuestion | MultipleChoiceQuestion | SubjectiveQuestion;

const CreateAssessment = () => {
    const navigate = useNavigate();

    // --- State ---
    const [assessmentTitle, setAssessmentTitle] = useState('');
    const [assessmentDescription, setAssessmentDescription] = useState('');

    const [settings, setSettings] = useState({
        assessment_type: 'mcq_single',
        category: 'navigation',
        difficulty_level: 'medium',
        passing_percentage: '' as number | '',
        instructions: 'Please answer carefully.'
    });

    // Default load is Single Choice
    const [questions, setQuestions] = useState<AssessmentQuestion[]>([
        { id: crypto.randomUUID(), text: '', options: ['Option 1', 'Option 2'], correctOptionIndex: null }
    ]);

    const [isSaving, setIsSaving] = useState(false);
    const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

    // --- State Reset Handler ---
    const handleTypeChange = (newType: string) => {
        setSettings({ ...settings, assessment_type: newType });

        // Inject the exact correct shape of data depending on the chosen type!
        if (newType === 'mcq_single') {
            setQuestions([{
                id: crypto.randomUUID(), text: '', options: ['Option 1', 'Option 2'], correctOptionIndex: null
            }]);
        }
        else if (newType === 'mcq_multiple') {
            setQuestions([{
                id: crypto.randomUUID(), text: '', options: ['Option 1', 'Option 2'], correctOptionsIndices: []
            }]);
        }
        else if (newType === 'subjective') {
            setQuestions([{
                id: crypto.randomUUID(), text: ''
            }]);
        }
    };

    // --- THE MAGIC SUBMIT FUNCTION ---
    const handleSave = async () => {
        if (!assessmentTitle) return setMessage({ text: "Title is required.", type: "error" });
        if (settings.passing_percentage === '') return setMessage({ text: "Passing Percentage is required.", type: "error" });

        setIsSaving(true);
        setMessage(null);

        try {
            let formattedQuestions: FormattedQuestion[] = [];

            // Formatting logic for SINGLE CHOICE
            if (settings.assessment_type === 'mcq_single') {
                const singleQuestions = questions as SingleChoiceQuestion[];
                const hasMissingAnswers = singleQuestions.some(q => q.correctOptionIndex === null);
                if (hasMissingAnswers) throw new Error("Please select a correct answer for every question.");

                formattedQuestions = singleQuestions.map((q, index) => ({
                    question_text: q.text,
                    question_type: 'mcq_single',
                    marks: 1,
                    question_order: index + 1,
                    options: q.options.map((optText, optIndex) => ({
                        option_text: optText,
                        is_correct: q.correctOptionIndex === optIndex,
                        option_order: optIndex + 1
                    }))
                }));
            }
            // Formatting logic for MULTIPLE CHOICE
            else if (settings.assessment_type === 'mcq_multiple') {
                const multiQuestions = questions as MultipleChoiceQuestion[];
                const hasMissingAnswers = multiQuestions.some(q => q.correctOptionsIndices.length === 0);
                if (hasMissingAnswers) throw new Error("Please select at least one correct answer for every question.");

                formattedQuestions = multiQuestions.map((q, index) => ({
                    question_text: q.text,
                    question_type: 'mcq_multiple',
                    marks: 2, // Arbitrary default for multi-choice
                    question_order: index + 1,
                    options: q.options.map((optText, optIndex) => ({
                        option_text: optText,
                        is_correct: q.correctOptionsIndices.includes(optIndex),
                        option_order: optIndex + 1
                    }))
                }));
            }
            // Formatting logic for SUBJECTIVE
            else if (settings.assessment_type === 'subjective') {
                const subjectiveQuestions = questions as SubjectiveQuestion[];
                formattedQuestions = subjectiveQuestions.map((q, index) => ({
                    question_text: q.text,
                    question_type: 'subjective',
                    marks: 5, // Arbitrary default for written answers
                    question_order: index + 1
                    // NOTE: No options array included here!
                }));
            }

            // Assemble the final payload
            const payload: CreateAssessmentPayload = {
                title: assessmentTitle,
                description: assessmentDescription,
                ...settings,
                assessment_type: settings.assessment_type as 'mcq_single' | 'mcq_multiple' | 'subjective',
                passing_percentage: Number(settings.passing_percentage),
                is_published: true,
                allow_multiple_attempts: true,
                max_attempts: 1,
                randomize_questions: false,
                show_result_immediately: settings.assessment_type !== 'subjective',
                questions: formattedQuestions as AssessmentQuestionPayload[],
            };

            await createAssessment(payload);
            setMessage({ text: "Success! Assessment created.", type: "success" });
            setTimeout(() => navigate(-1), 1500);

        } catch (error) {
            if (error instanceof Error) {
                setMessage({ text: error.message, type: "error" });
            } else {

                setMessage({ text: "Failed to save assessment.", type: "error" });
            }
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 p-6 md:p-10 font-sans flex flex-col items-center">

            <div className="w-full max-w-4xl mt-4 mb-4 flex justify-between items-center">
                <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-500 hover:text-slate-800 font-semibold transition-colors">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                    Back
                </button>
                <button onClick={handleSave} disabled={isSaving} className="bg-blue-600 text-white px-8 py-2.5 rounded-full font-bold shadow-md hover:bg-blue-500 disabled:opacity-50 transition-colors">
                    {isSaving ? "Saving..." : "Save Assessment"}
                </button>
            </div>

            {message && (
                <div className={`w-full max-w-4xl p-4 rounded-lg mb-4 font-bold ${message.type === 'success' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
                    {message.text}
                </div>
            )}

            {/* Assessment Meta Data */}
            <div className="w-full max-w-4xl bg-white rounded-xl shadow-sm border-t-8 border-t-blue-600 border-x border-b border-slate-200 p-8 mb-6">
                <input
                    type="text" placeholder="Assessment Title"
                    value={assessmentTitle} onChange={(e) => setAssessmentTitle(e.target.value)}
                    className="w-full text-4xl font-bold text-slate-900 border-b border-transparent hover:border-slate-300 focus:border-blue-600 focus:outline-none pb-2 transition-colors placeholder:text-slate-300 mb-4"
                />
                <input
                    type="text" placeholder="Assessment Description"
                    value={assessmentDescription} onChange={(e) => setAssessmentDescription(e.target.value)}
                    className="w-full text-lg text-slate-600 border-b border-transparent hover:border-slate-300 focus:border-blue-600 focus:outline-none pb-1 transition-colors placeholder:text-slate-300 mb-8"
                />

                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 pt-6 border-t border-slate-100">
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Type</label>
                        <select
                            value={settings.assessment_type}
                            onChange={(e) => handleTypeChange(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2 focus:ring-2 focus:ring-blue-500 font-bold text-blue-700"
                        >
                            <option value="mcq_single">Single Choice</option>
                            <option value="mcq_multiple">Multiple Choice</option>
                            <option value="subjective">Subjective</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Category</label>
                        <input type="text" value={settings.category} onChange={(e) => setSettings({ ...settings, category: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2 focus:ring-2 focus:ring-blue-500" />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Difficulty</label>
                        <select value={settings.difficulty_level} onChange={(e) => setSettings({ ...settings, difficulty_level: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2 focus:ring-2 focus:ring-blue-500">
                            <option value="easy">Easy</option>
                            <option value="medium">Medium</option>
                            <option value="hard">Hard</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Passing %</label>
                        <input type="number" placeholder="80" value={settings.passing_percentage} onChange={(e) => setSettings({ ...settings, passing_percentage: e.target.value === '' ? '' : Number(e.target.value) })} className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2 focus:ring-2 focus:ring-blue-500" />
                    </div>
                </div>
            </div>

            {/* DYNAMIC QUESTIONNAIRE INJECTION */}
            {settings.assessment_type === 'mcq_single' && (
                <SingleChoice questions={questions as SingleChoiceQuestion[]} setQuestions={setQuestions as React.Dispatch<React.SetStateAction<SingleChoiceQuestion[]>>} />
            )}

            {settings.assessment_type === 'mcq_multiple' && (
                <MultipleChoice
                    questions={questions as MultipleChoiceQuestion[]}
                    setQuestions={setQuestions as React.Dispatch<React.SetStateAction<MultipleChoiceQuestion[]>>}
                />
            )}

            {settings.assessment_type === 'subjective' && (
                <Subjective
                    questions={questions as SubjectiveQuestion[]}
                    setQuestions={setQuestions as React.Dispatch<React.SetStateAction<SubjectiveQuestion[]>>}
                />
            )}

        </div>
    );
};

export default CreateAssessment;