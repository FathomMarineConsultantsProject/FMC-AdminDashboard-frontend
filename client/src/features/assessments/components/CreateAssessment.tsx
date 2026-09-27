import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, useLocation } from 'react-router-dom';
import { createAssessment, uploadAssessmentExcel, generateAssessmentQuestions, regenerateAssessmentQuestion } from '../api';
import SingleChoice from './SingleChoice';
import MultipleChoice from './MultipleChoice';
import Subjective from './Subjective';
import { CreateAssessmentPayload, FormattedQuestion, AssessmentQuestionPayload, GeneratedAssessmentQuestion, QuestionRegenerateControls } from '../types';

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
    const location = useLocation();
    const courseDraft = (location.state as { courseAssessmentDraft?: {
        courseId: string; title: string; description: string;
        assessment_type: 'mcq_single' | 'mcq_multiple' | 'subjective';
        difficulty_level: string; passing_percentage: number;
        category: string;
        questions: GeneratedAssessmentQuestion[];
    } } | null)?.courseAssessmentDraft;

    // --- Creation Method State ---
    const [creationMethod, setCreationMethod] = useState<'manual' | 'excel'>('manual');
    const [excelFile, setExcelFile] = useState<File | null>(null);

    // --- Meta Data State ---
    const [assessmentTitle, setAssessmentTitle] = useState(courseDraft?.title || '');
    const [assessmentDescription, setAssessmentDescription] = useState(courseDraft?.description || '');

    const [settings, setSettings] = useState({
        assessment_type: courseDraft?.assessment_type || 'mcq_single',
        category: courseDraft?.category || 'navigation',
        difficulty_level: courseDraft?.difficulty_level || 'medium',
        passing_percentage: (courseDraft?.passing_percentage ?? '') as number | '',
        instructions: 'Please answer carefully.'
    });

    const [questions, setQuestions] = useState<AssessmentQuestion[]>(() => courseDraft?.questions.map(q => {
        const id = crypto.randomUUID();
        if (courseDraft.assessment_type === 'subjective') return { id, text: q.question_text };
        const options = q.options?.map(o => o.option_text) || [];
        const correct = q.options?.flatMap((o, index) => o.is_correct ? [index] : []) || [];
        return courseDraft.assessment_type === 'mcq_single'
            ? { id, text: q.question_text, options, correctOptionIndex: correct[0] ?? null }
            : { id, text: q.question_text, options, correctOptionsIndices: correct };
    }) || [{ id: crypto.randomUUID(), text: '', options: ['Option 1', 'Option 2'], correctOptionIndex: null }]);
    const [generatedQuestionIds, setGeneratedQuestionIds] = useState<Set<string>>(() =>
        new Set(courseDraft ? questions.map(q => q.id) : []));
    const [regeneratingIds, setRegeneratingIds] = useState<Set<string>>(new Set());
    const [regenerateErrors, setRegenerateErrors] = useState<Record<string, string>>({});

    const [isSaving, setIsSaving] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);
    const [questionCount, setQuestionCount] = useState<number | ''>(courseDraft?.questions.length || 10);
    const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

    const handleGenerate = async () => {
        if (!assessmentTitle.trim() || !Number.isInteger(questionCount) || Number(questionCount) < 1 || Number(questionCount) > 30) {
            setMessage({ text: 'Enter a title and a Questions value from 1 to 30.', type: 'error' });
            return;
        }
        setIsGenerating(true);
        setMessage(null);
        try {
            const generated = await generateAssessmentQuestions({
                title: assessmentTitle,
                description: assessmentDescription,
                assessment_type: settings.assessment_type as 'mcq_single' | 'mcq_multiple' | 'subjective',
                question_count: Number(questionCount),
                difficulty_level: settings.difficulty_level,
                category: settings.category
            });
            if (!Array.isArray(generated) || generated.length !== questionCount) throw new Error('Generated questions did not match the requested format.');
            const mapped: AssessmentQuestion[] = generated.map(q => {
                const id = crypto.randomUUID();
                if (settings.assessment_type === 'subjective') return { id, text: q.question_text };
                const options = q.options?.map(o => o.option_text) || [];
                const correct = q.options?.flatMap((o, index) => o.is_correct ? [index] : []) || [];
                if (options.length < 2 || (settings.assessment_type === 'mcq_single' ? correct.length !== 1 : correct.length < 1)) throw new Error('Generated questions did not match the requested format.');
                return settings.assessment_type === 'mcq_single'
                    ? { id, text: q.question_text, options, correctOptionIndex: correct[0] }
                    : { id, text: q.question_text, options, correctOptionsIndices: correct };
            });
            setQuestions(mapped);
            setGeneratedQuestionIds(new Set(mapped.map(q => q.id)));
        } catch (error) {
            const serverError = axios.isAxiosError(error) ? error.response?.data?.error : null;
            setMessage({ text: typeof serverError === 'string' ? serverError : error instanceof Error ? error.message : 'Unable to generate assessment questions.', type: 'error' });
        } finally {
            setIsGenerating(false);
        }
    };

    // --- State Reset Handler ---
    const handleTypeChange = (newType: string) => {
        setSettings({ ...settings, assessment_type: newType as 'mcq_single' | 'mcq_multiple' | 'subjective' });
        setGeneratedQuestionIds(new Set());

        if (newType === 'mcq_single') {
            setQuestions([{ id: crypto.randomUUID(), text: '', options: ['Option 1', 'Option 2'], correctOptionIndex: null }]);
        }
        else if (newType === 'mcq_multiple') {
            setQuestions([{ id: crypto.randomUUID(), text: '', options: ['Option 1', 'Option 2'], correctOptionsIndices: [] }]);
        }
        else if (newType === 'subjective') {
            setQuestions([{ id: crypto.randomUUID(), text: '' }]);
        }
    };

    const handleRegenerate = async (id: string) => {
        const current = questions.find(q => q.id === id);
        if (!current || !generatedQuestionIds.has(id) || regeneratingIds.has(id)) return;
        setRegeneratingIds(previous => new Set(previous).add(id));
        setRegenerateErrors(previous => { const next = { ...previous }; delete next[id]; return next; });
        try {
            const generated = await regenerateAssessmentQuestion({
                ...(courseDraft ? { course_id: courseDraft.courseId } : {
                    title: assessmentTitle, description: assessmentDescription, category: settings.category
                }),
                assessment_type: settings.assessment_type,
                difficulty_level: settings.difficulty_level,
                current_question: current.text
            });
            if (!generated.question_text?.trim()) throw new Error('Generated question was empty.');
            let replacement: AssessmentQuestion;
            if (settings.assessment_type === 'subjective') {
                replacement = { id, text: generated.question_text };
            } else {
                const options = generated.options || [];
                const correct = options.flatMap((option, index) => option.is_correct ? [index] : []);
                if (options.length < 2 || (settings.assessment_type === 'mcq_single' ? correct.length !== 1 : correct.length < 1))
                    throw new Error('Generated options were invalid.');
                replacement = settings.assessment_type === 'mcq_single'
                    ? { id, text: generated.question_text, options: options.map(o => o.option_text), correctOptionIndex: correct[0] }
                    : { id, text: generated.question_text, options: options.map(o => o.option_text), correctOptionsIndices: correct };
            }
            setQuestions(previous => previous.map(q => q.id === id ? replacement : q));
        } catch (error) {
            const serverError = axios.isAxiosError(error) ? error.response?.data?.error : null;
            setRegenerateErrors(previous => ({ ...previous, [id]: typeof serverError === 'string' ? serverError : error instanceof Error ? error.message : 'Could not regenerate this question.' }));
        } finally {
            setRegeneratingIds(previous => { const next = new Set(previous); next.delete(id); return next; });
        }
    };

    const regenerate: QuestionRegenerateControls = {
        available: id => generatedQuestionIds.has(id),
        loading: id => regeneratingIds.has(id),
        error: id => regenerateErrors[id],
        run: handleRegenerate
    };

    // --- THE MAGIC SUBMIT FUNCTION ---
    const handleSave = async () => {
        // Validation now applies to BOTH manual and excel methods
        if (!assessmentTitle) return setMessage({ text: "Title is required.", type: "error" });
        if (settings.passing_percentage === '') return setMessage({ text: "Passing Percentage is required.", type: "error" });

        setIsSaving(true);
        setMessage(null);

        try {
            // ==========================================
            // BRANCH 1: EXCEL UPLOAD (WITH META DATA)
            // ==========================================
            if (creationMethod === 'excel') {
                if (!excelFile) throw new Error("Please select an Excel file to upload.");

                const formData = new FormData();
                
                // 1. Append all the Metadata from the UI
                formData.append('title', assessmentTitle);
                formData.append('description', assessmentDescription);
                formData.append('assessment_type', settings.assessment_type);
                formData.append('category', settings.category);
                formData.append('difficulty_level', settings.difficulty_level);
                formData.append('passing_percentage', String(settings.passing_percentage));
                formData.append('instructions', settings.instructions);
                formData.append('is_published', 'true');
                formData.append('randomize_questions', 'false');
                formData.append('show_result_immediately', String(settings.assessment_type !== 'subjective'));

                // 2. Append the actual file
                formData.append('file', excelFile);

                await uploadAssessmentExcel(formData);
            } 
            // ==========================================
            // BRANCH 2: MANUAL CREATION
            // ==========================================
            else {
                let formattedQuestions: FormattedQuestion[] = [];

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
                else if (settings.assessment_type === 'mcq_multiple') {
                    const multiQuestions = questions as MultipleChoiceQuestion[];
                    const hasMissingAnswers = multiQuestions.some(q => q.correctOptionsIndices.length === 0);
                    if (hasMissingAnswers) throw new Error("Please select at least one correct answer for every question.");

                    formattedQuestions = multiQuestions.map((q, index) => ({
                        question_text: q.text,
                        question_type: 'mcq_multiple',
                        marks: 2, 
                        question_order: index + 1,
                        options: q.options.map((optText, optIndex) => ({
                            option_text: optText,
                            is_correct: q.correctOptionsIndices.includes(optIndex),
                            option_order: optIndex + 1
                        }))
                    }));
                }
                else if (settings.assessment_type === 'subjective') {
                    const subjectiveQuestions = questions as SubjectiveQuestion[];
                    formattedQuestions = subjectiveQuestions.map((q, index) => ({
                        question_text: q.text,
                        question_type: 'subjective',
                        marks: 5, 
                        question_order: index + 1
                    }));
                }

                const payload: CreateAssessmentPayload = {
                    title: assessmentTitle,
                    description: assessmentDescription,
                    ...settings,
                    assessment_type: settings.assessment_type as 'mcq_single' | 'mcq_multiple' | 'subjective',
                    passing_percentage: Number(settings.passing_percentage),
                    is_published: true,
                    allow_multiple_attempts: true,
                    max_attempts: null,
                    ...(courseDraft ? { course_id: courseDraft.courseId } : {}),
                    randomize_questions: false,
                    show_result_immediately: settings.assessment_type !== 'subjective',
                    questions: formattedQuestions as AssessmentQuestionPayload[],
                };

                await createAssessment(payload);
            }

            setMessage({ text: "Success! Assessment created.", type: "success" });
            setTimeout(() => courseDraft ? navigate(`/training/view/${courseDraft.courseId}`) : navigate(-1), 1500);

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
                <button onClick={handleSave} disabled={isSaving || isGenerating} className="bg-blue-600 text-white px-8 py-2.5 rounded-full font-bold shadow-md hover:bg-blue-500 disabled:opacity-50 transition-colors">
                    {isSaving ? "Saving..." : "Save Assessment"}
                </button>
            </div>

            {message && (
                <div className={`w-full max-w-4xl p-4 rounded-lg mb-4 font-bold ${message.type === 'success' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
                    {message.text}
                </div>
            )}

            {/* --- CREATION METHOD TOGGLE --- */}
            {!courseDraft && <div className="w-full max-w-4xl mb-6 flex bg-slate-200/50 p-1 rounded-xl">
                <button 
                    onClick={() => setCreationMethod('manual')}
                    className={`flex-1 py-3 text-sm font-bold rounded-lg transition-all ${creationMethod === 'manual' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                    ✍️ Create Manually
                </button>
                <button 
                    onClick={() => setCreationMethod('excel')}
                    className={`flex-1 py-3 text-sm font-bold rounded-lg transition-all ${creationMethod === 'excel' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                    📁 Upload via Excel
                </button>
            </div>}

            {/* --- ASSESSMENT META DATA (ALWAYS VISIBLE) --- */}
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

                <div className="grid grid-cols-1 md:grid-cols-5 gap-6 pt-6 border-t border-slate-100">
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Type</label>
                        <select
                            value={settings.assessment_type}
                            disabled={isGenerating}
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
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Questions</label>
                        <input type="number" min={1} max={30} value={questionCount} onChange={(e) => setQuestionCount(e.target.value === '' ? '' : Number(e.target.value))} className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2 focus:ring-2 focus:ring-blue-500" />
                    </div>
                </div>
            </div>

            {creationMethod === 'manual' && !courseDraft && (
                <div className="w-full max-w-4xl mb-6 flex justify-end">
                    <button type="button" onClick={handleGenerate} disabled={isGenerating || isSaving} className="bg-blue-600 text-white px-6 py-2.5 rounded-full font-bold disabled:opacity-50">
                        {isGenerating ? 'Generating...' : 'Generate with AI'}
                    </button>
                </div>
            )}

            {/* --- EXCEL UPLOAD ZONE --- */}
            {creationMethod === 'excel' && (
                <div className="w-full max-w-4xl bg-white rounded-xl shadow-sm border border-dashed border-slate-300 p-12 text-center flex flex-col items-center justify-center">
                    <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-4">
                        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                    </div>
                    <h3 className="text-xl font-bold text-slate-800 mb-2">Upload Excel Questionnaire</h3>
                    <p className="text-slate-500 mb-6 max-w-md">Please upload an `.xlsx` or `.csv` file containing the assessment questions.</p>
                    
                    <label className="cursor-pointer bg-blue-50 text-blue-700 hover:bg-blue-100 font-semibold py-2.5 px-6 rounded-full transition-colors border border-blue-200">
                        Select File
                        <input 
                            type="file" 
                            accept=".xlsx, .xls, .csv" 
                            className="hidden" 
                            onChange={(e) => setExcelFile(e.target.files?.[0] || null)}
                        />
                    </label>

                    {excelFile && (
                        <div className="mt-6 px-4 py-3 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg flex items-center gap-3 font-medium">
                            <span>✅</span>
                            {excelFile.name}
                        </div>
                    )}
                </div>
            )}

            {/* --- MANUAL CREATION ZONE --- */}
            {creationMethod === 'manual' && settings.assessment_type === 'mcq_single' && (
                <SingleChoice questions={questions as SingleChoiceQuestion[]} setQuestions={setQuestions as React.Dispatch<React.SetStateAction<SingleChoiceQuestion[]>>} regenerate={regenerate} />
            )}

            {creationMethod === 'manual' && settings.assessment_type === 'mcq_multiple' && (
                <MultipleChoice
                    questions={questions as MultipleChoiceQuestion[]}
                    setQuestions={setQuestions as React.Dispatch<React.SetStateAction<MultipleChoiceQuestion[]>>}
                    regenerate={regenerate}
                />
            )}

            {creationMethod === 'manual' && settings.assessment_type === 'subjective' && (
                <Subjective
                    questions={questions as SubjectiveQuestion[]}
                    setQuestions={setQuestions as React.Dispatch<React.SetStateAction<SubjectiveQuestion[]>>}
                    regenerate={regenerate}
                />
            )}

        </div>
    );
};

export default CreateAssessment;
