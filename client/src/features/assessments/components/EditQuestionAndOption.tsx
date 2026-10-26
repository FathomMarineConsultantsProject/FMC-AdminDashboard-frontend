import React, { useState } from 'react';
import axios from 'axios';
import { AssessmentQuestionDetail, AssessmentQuestionPayload, AssessmentOptionPayload } from '../types'
import {
    updateAssessmentQuestions,
    updateQuestionOptions,
    deleteAssessmentQuestion,
    deleteAssessmentOption,
    regenerateAssessmentQuestion
} from '../api';
import { AssessmentOptionDetail } from '../types';

interface EditQuestionAndOptionProps {
    assessmentId: string;
    assessmentType: 'mcq_single' | 'mcq_multiple' | 'subjective';
    initialQuestions: AssessmentQuestionDetail[];
    context: { title: string; description: string; difficulty_level: string; category: string };
}

const EditQuestionAndOption: React.FC<EditQuestionAndOptionProps> = ({
    assessmentId,
    assessmentType,
    initialQuestions,
    context
}) => {
    const [questions, setQuestions] = useState<AssessmentQuestionDetail[]>(initialQuestions || []);
    const [isSaving, setIsSaving] = useState(false);
    const [regenerating, setRegenerating] = useState<number[]>([]);
    const [regenerateError, setRegenerateError] = useState<{ index: number; text: string } | null>(null);
    const [message, setMessage] = useState<{ text: string, type: 'success' | 'error' } | null>(null);

    const showMessage = (text: string, type: 'success' | 'error') => {
        setMessage({ text, type });
        setTimeout(() => setMessage(null), 4000);
    };

    const handleRegenerate = async (qIndex: number) => {
        const current = questions[qIndex];
        setRegenerating(previous => [...previous, qIndex]);
        setRegenerateError(null);
        try {
            const generated = await regenerateAssessmentQuestion({
                ...context,
                assessment_type: assessmentType,
                current_question: current.question_text
            });
            setQuestions(previous => previous.map(q => q !== current ? q : {
                ...q,
                question_text: generated.question_text,
                options: assessmentType === 'subjective' ? [] : (generated.options || []).map((option, optionIndex) => ({
                    option_id: '', question_id: q.question_id, option_text: option.option_text,
                    is_correct: option.is_correct, option_order: optionIndex + 1
                }))
            }));
        } catch (error) {
            const serverError = axios.isAxiosError(error) ? error.response?.data?.error : null;
            setRegenerateError({ index: qIndex, text: typeof serverError === 'string' ? serverError : 'Could not regenerate this question.' });
        } finally {
            setRegenerating(previous => previous.filter(index => index !== qIndex));
        }
    };

    // --- 1. EDITING STATE ---
    const handleQuestionChange = (qIndex: number, field: 'question_text' | 'marks', value: string) => {
        const updatedQuestions = [...questions];
        if (field === 'marks') {
            updatedQuestions[qIndex].marks = value;
        } else {
            updatedQuestions[qIndex][field] = value;
        }
        setQuestions(updatedQuestions);
    };

    const handleOptionChange = (qIndex: number, optIndex: number, newText: string) => {
        const updatedQuestions = [...questions];
        if (updatedQuestions[qIndex].options) {
            updatedQuestions[qIndex].options![optIndex].option_text = newText;
            setQuestions(updatedQuestions);
        }
    };

    const toggleCorrectOption = (qIndex: number, optIndex: number) => {
        const updatedQuestions = [...questions];
        const options = updatedQuestions[qIndex].options;

        if (!options) return;

        if (assessmentType === 'mcq_single') {
            options.forEach((opt: AssessmentOptionDetail, idx: number) => {
                opt.is_correct = (idx === optIndex);
            });
        } else if (assessmentType === 'mcq_multiple') {
            options[optIndex].is_correct = !options[optIndex].is_correct;
        }
        setQuestions(updatedQuestions);
    };

    // --- 2. ADD FUNCTIONALITY ---
    const addQuestion = () => {
        const newQuestion: AssessmentQuestionDetail = {
            question_id: '',
            assessment_id: assessmentId,
            question_text: '',
            question_type: assessmentType,
            marks: '1',
            question_order: questions.length + 1,
            explanation: '',
            is_required: true,
            options: assessmentType === 'subjective' ? [] : [
                { option_id: '', question_id: '', option_text: 'Option 1', is_correct: true, option_order: 1 },
                { option_id: '', question_id: '', option_text: 'Option 2', is_correct: false, option_order: 2 }
            ]
        };
        setQuestions([...questions, newQuestion]);
        setTimeout(() => window.scrollTo(0, document.body.scrollHeight), 100);
    };

    const addOption = (qIndex: number) => {
        const updatedQuestions = [...questions];
        if (!updatedQuestions[qIndex].options) updatedQuestions[qIndex].options = [];

        const currentOptions = updatedQuestions[qIndex].options!;
        currentOptions.push({
            option_id: '',
            question_id: updatedQuestions[qIndex].question_id,
            option_text: `New Option`,
            option_order: currentOptions.length + 1,
            is_correct: false
        });
        setQuestions(updatedQuestions);
    };

    // --- 3. DELETE FUNCTIONALITY ---
    const removeQuestion = async (qIndex: number, questionId: string) => {
        if (!window.confirm("Are you sure you want to delete this question? This cannot be undone.")) return;

        if (questionId) {
            try {
                await deleteAssessmentQuestion(questionId);
                showMessage("Question deleted from server.", "success");
            } catch (error) {
                console.error(error);
                showMessage("Failed to delete question.", "error");
                return;
            }
        }
        const updatedQuestions = questions.filter((_, idx) => idx !== qIndex);
        setQuestions(updatedQuestions);
    };

    const removeOption = async (qIndex: number, optIndex: number, optionId: string) => {
        if (questions[qIndex].options && questions[qIndex].options!.length <= 1) {
            alert("An MCQ question must have at least one option.");
            return;
        }

        if (optionId) {
            try {
                await deleteAssessmentOption(optionId);
                showMessage("Option deleted from server.", "success");
            } catch (error) {
                console.error(error);
                showMessage("Failed to delete option.", "error");
                return;
            }
        }
        const updatedQuestions = [...questions];
        updatedQuestions[qIndex].options?.splice(optIndex, 1);
        setQuestions(updatedQuestions);
    };

    // --- 4. SAVE FUNCTIONALITY (The Option Updates) ---


    const handleSaveSpecificOptions = async (qIndex: number, questionId: string) => {
        if (!questionId) return; // Failsafe

        const question = questions[qIndex];
        if (!question.options || question.options.length === 0) return;

        setIsSaving(true);
        try {
            const payload: AssessmentOptionPayload[] = question.options.map((opt, idx) => ({
                option_text: opt.option_text,
                is_correct: opt.is_correct,
                option_order: idx + 1
            }));

            await updateQuestionOptions(questionId, payload);
            showMessage("Question options updated successfully!", "success");
        } catch (error) {
            console.error(error);
            showMessage("Failed to update options.", "error");
        } finally {
            setIsSaving(false);
        }
    };

    //  Save ALL questions (Bulk update)
    const handleSaveAllQuestions = async () => {
        const invalidQuestion = questions.find(q => !q.question_text.trim());
        if (invalidQuestion) {
            showMessage("All questions must have text.", "error");
            return;
        }

        setIsSaving(true);
        setMessage(null);

        try {

            const payload: AssessmentQuestionPayload[] = questions.map((q, qIndex) => ({
                // Keep the ID for existing questions.
                ...(q.question_id ? { question_id: q.question_id } : {}),

                assessment_id: assessmentId,
                question_text: q.question_text.trim(),
                question_type: assessmentType,
                marks: Number(q.marks) || 1,
                question_order: qIndex + 1,
                explanation: q.explanation ?? "",
                is_required: q.is_required ?? true,

                options:
                    assessmentType === "subjective"
                        ? []
                        : (q.options ?? []).map((opt, optIndex) => ({
                            // Keep the ID for existing options.
                            ...(opt.option_id ? { option_id: opt.option_id } : {}),

                            option_text: opt.option_text.trim(),
                            is_correct: opt.is_correct,
                            option_order: optIndex + 1,
                        })),
            }));


            await updateAssessmentQuestions(assessmentId, payload);
            showMessage("All questions saved successfully!", "success");
        } catch (error) {
            console.error(error);
            showMessage("Failed to save questions.", "error");
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="w-full max-w-4xl bg-white rounded-xl shadow-sm border border-slate-200 p-6 md:p-8 mb-8 relative">

            {message && (
                <div className={`fixed top-4 left-1/2 -translate-x-1/2 p-4 rounded-lg shadow-xl font-bold z-50 ${message.type === 'success' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
                    {message.type === 'error' ? '⚠️ ' : '✅ '}{message.text}
                </div>
            )}

            <div className="flex justify-between items-center mb-8 border-b border-slate-100 pb-4 mt-2">
                <h2 className="text-2xl font-bold text-slate-900">Assessment Questions</h2>
                <div className="flex items-center gap-2">
                    <span className="text-sm text-slate-500 font-medium uppercase tracking-wider">{assessmentType.replace('_', ' ')}</span>
                    <span className="bg-blue-100 text-blue-800 text-xs font-bold px-3 py-1 rounded-full">
                        Total: {questions.length}
                    </span>
                </div>
            </div>

            <div className="flex flex-col gap-8">
                {questions.length === 0 && (
                    <div className="text-center py-16 bg-slate-50 rounded-xl border-2 border-dashed border-slate-200 text-slate-500">
                        No questions added yet. Click "Add New Question" below.
                    </div>
                )}

                {questions.map((q, qIndex) => (
                    <div key={q.question_id || `new-${qIndex}`} className="bg-slate-50 border border-slate-200 rounded-xl p-6 relative group transition-all hover:shadow-md hover:border-slate-300">

                        <div className="flex justify-between items-center mb-5">
                            <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
                                <span className="bg-slate-200 text-slate-700 w-7 h-7 rounded-full flex items-center justify-center text-sm">{qIndex + 1}</span>
                                Question Editor
                            </h3>
                            <div className="flex items-center gap-2">
                                <button type="button" onClick={() => handleRegenerate(qIndex)} disabled={regenerating.includes(qIndex)}
                                    className="text-sm font-semibold text-blue-700 px-3 py-1.5 rounded-lg hover:bg-blue-50 disabled:opacity-50">
                                    {regenerating.includes(qIndex) ? 'Regenerating...' : 'Regenerate'}
                                </button>
                                <button
                                    onClick={() => removeQuestion(qIndex, q.question_id)}
                                    className="text-slate-400 hover:text-red-600 transition-colors p-1.5 rounded-lg hover:bg-red-50"
                                    title="Delete Question"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                </button>
                            </div>
                        </div>

                        {regenerateError?.index === qIndex && <p role="alert" className="text-sm text-red-600 mb-4">{regenerateError.text}</p>}

                        <div className="flex flex-col md:flex-row gap-5 mb-6">
                            <div className="flex-1">
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Question Text</label>
                                <textarea
                                    value={q.question_text}
                                    onChange={(e) => handleQuestionChange(qIndex, 'question_text', e.target.value)}
                                    rows={2}
                                    className="w-full bg-white border border-slate-300 rounded-lg px-4 py-2.5 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                                    placeholder="Enter your question here..."
                                />
                            </div>
                            <div className="w-full md:w-32">
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Marks</label>
                                <input
                                    type="number"
                                    min="1"
                                    value={q.marks}
                                    onChange={(e) => handleQuestionChange(qIndex, 'marks', e.target.value)}
                                    className="w-full bg-white border border-slate-300 rounded-lg px-4 py-2.5 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                                />
                            </div>
                        </div>

                        {assessmentType !== 'subjective' && (
                            <div className="mt-6 pt-6 border-t border-slate-200 ml-2 md:ml-6 pl-4 md:pl-6 border-l-2">

                                <div className="flex justify-between items-center mb-4">
                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                                        Options <span className="text-slate-400 font-normal">(Select correct answer)</span>
                                    </label>

                                    {/* NEW: Dedicated Save Options Button (Only shows if question exists in DB) */}
                                    {q.question_id && (
                                        <button
                                            onClick={() => handleSaveSpecificOptions(qIndex, q.question_id)}
                                            disabled={isSaving}
                                            className="text-xs font-bold text-emerald-700 bg-emerald-100 hover:bg-emerald-200 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1 disabled:opacity-50"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                                            Save Options
                                        </button>
                                    )}
                                </div>

                                <div className="flex flex-col gap-3.5">
                                    {q.options?.map((opt, optIndex) => (
                                        <div key={opt.option_id || `opt-${qIndex}-${optIndex}`} className="flex items-center gap-3.5 group/option">

                                            <div className="flex items-center justify-center w-6 h-6">
                                                {assessmentType === 'mcq_single' ? (
                                                    <input
                                                        type="radio"
                                                        name={`question-${qIndex}-correct`}
                                                        checked={opt.is_correct}
                                                        onChange={() => toggleCorrectOption(qIndex, optIndex)}
                                                        className="w-5 h-5 text-blue-600 focus:ring-blue-500 border-slate-300 cursor-pointer"
                                                    />
                                                ) : (
                                                    <input
                                                        type="checkbox"
                                                        checked={opt.is_correct}
                                                        onChange={() => toggleCorrectOption(qIndex, optIndex)}
                                                        className="w-5 h-5 text-blue-600 focus:ring-blue-500 border-slate-300 rounded cursor-pointer"
                                                    />
                                                )}
                                            </div>

                                            <input
                                                type="text"
                                                value={opt.option_text}
                                                onChange={(e) => handleOptionChange(qIndex, optIndex, e.target.value)}
                                                className={`flex-1 bg-white border rounded-lg px-4 py-2 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 ${opt.is_correct ? 'border-emerald-400 ring-1 ring-emerald-100 bg-emerald-50/30' : 'border-slate-300'}`}
                                            />

                                            <button
                                                onClick={() => removeOption(qIndex, optIndex, opt.option_id)}
                                                className="text-slate-400 hover:text-red-500 p-1.5 rounded-lg hover:bg-red-50 md:opacity-0 group-hover/option:opacity-100"
                                            >
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                                            </button>
                                        </div>
                                    ))}
                                </div>

                                <button
                                    onClick={() => addOption(qIndex)}
                                    className="mt-5 text-sm font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1.5 transition-colors bg-blue-50 px-3 py-1.5 rounded-lg hover:bg-blue-100"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
                                    Add Option
                                </button>
                            </div>
                        )}
                    </div>
                ))}
            </div>

            <div className="mt-12 pt-8 border-t border-slate-200 flex flex-col sm:flex-row justify-between items-center gap-5 bg-white">

                <button
                    onClick={addQuestion}
                    className="w-full sm:w-auto flex items-center justify-center gap-2.5 px-8 py-3.5 border-2 border-dashed border-blue-300 text-blue-700 bg-blue-50 hover:bg-blue-100 hover:border-blue-400 font-bold rounded-xl"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
                    Add New Question
                </button>

                <button
                    onClick={handleSaveAllQuestions}
                    disabled={isSaving || questions.length === 0}
                    className="w-full sm:w-auto flex items-center justify-center gap-2.5 px-10 py-3.5 bg-blue-600 text-white font-bold rounded-xl shadow-lg hover:bg-blue-700 disabled:opacity-50"
                >
                    {isSaving ? "Saving Changes..." : "Save All Questions"}
                </button>
            </div>

        </div>
    );
};

export default EditQuestionAndOption;
