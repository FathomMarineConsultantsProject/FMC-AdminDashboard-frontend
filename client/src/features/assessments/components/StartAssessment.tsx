import { useEffect, useState, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    getAssessmentQuestionsForCandidate,
    startAssessment,
    submitAssessment
} from '../api';
import {
    CandidateQuestion,
    CandidateAssessmentInfo,
    SubmitAnswerPayload
} from '../types';

const StartAssessment = () => {
    const navigate = useNavigate();
    const { assessment_id } = useParams<{ assessment_id: string }>();

    // --- Core State ---
    const [assessmentInfo, setAssessmentInfo] = useState<CandidateAssessmentInfo | null>(null);
    const [questions, setQuestions] = useState<CandidateQuestion[]>([]);

    // --- User Inputs ---
    const [answers, setAnswers] = useState<Record<string, string | string[]>>({});

    // --- UI State ---
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState<{ text: string, type: 'success' | 'error' } | null>(null);

    const hasInitialized = useRef(false);

    // 1. ONLY fetch questions on load. Do NOT start the assessment yet.
    useEffect(() => {
        const fetchQuestions = async () => {
            if (!assessment_id) return;
            setIsLoading(true);
            try {
                const data = await getAssessmentQuestionsForCandidate(assessment_id);
                setAssessmentInfo(data.assessment);
                setQuestions(data.questions);
            } catch (error: unknown) {
                console.error(error);

                let errorMessage = "Failed to load the assessment.";
                if (error instanceof Error) {
                    errorMessage = error.message;
                } else if (typeof error === 'object' && error !== null && 'message' in error) {
                    errorMessage = String((error as { message: string }).message);
                }

                setMessage({ text: errorMessage, type: "error" });
            } finally {
                setIsLoading(false);
            }
        };

        if (!hasInitialized.current) {
            hasInitialized.current = true;
            fetchQuestions();
        }
    }, [assessment_id]);

    // 2. Start AND Submit Assessment happening together
    const handleFinalSubmit = async () => {
        if (!assessment_id) return;

        // --- 1. Frontend Validation ---
        // Check if any REQUIRED questions are missing an answer
        const missingRequired = questions.find(q => {
            if (!q.is_required) return false;
            const ans = answers[q.question_id];
            // Fails if undefined, empty string, or empty array
            return !ans || (Array.isArray(ans) && ans.length === 0);
        });

        if (missingRequired) {
            setMessage({ text: "Please answer all required questions before submitting.", type: "error" });
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }

        if (!window.confirm("Are you sure you want to submit your assessment?")) return;

        setIsSubmitting(true);
        setMessage(null);

        try {
            // STEP A: Start the attempt
            const startData = await startAssessment(assessment_id);
            const generatedAttemptId = startData.data.attempt_id;

            // STEP B: Format answers (Sending EVERY question, even if blank)
            const payloadAnswers: SubmitAnswerPayload[] = questions.map((q) => {
                const userAnswer = answers[q.question_id];

                if (q.question_type === 'subjective') {
                    return {
                        question_id: q.question_id,
                        answer_text: (userAnswer as string) || ""
                    };
                } else if (q.question_type === 'mcq_multiple') {
                    return {
                        question_id: q.question_id,
                        selected_option_ids: (userAnswer as string[]) || []
                    };
                } else {
                    // mcq_single
                    // We send BOTH the singular and plural keys to prevent backend crashes!
                    return {
                        question_id: q.question_id,
                        selected_option_ids: userAnswer ? [(userAnswer as string)] : [],
                        selected_option_id: (userAnswer as string) || ""
                    };
                }
            });

            // STEP C: Submit
            await submitAssessment(assessment_id, {
                attempt_id: generatedAttemptId,
                answers: payloadAnswers
            });

            navigate('/assessment');

        }  catch (error: unknown) {
                console.error(error);

                let errorMessage = "Failed to load the assessment.";
                if (error instanceof Error) {
                    errorMessage = error.message;
                } else if (typeof error === 'object' && error !== null && 'message' in error) {
                    errorMessage = String((error as { message: string }).message);
                }

                setMessage({ text: errorMessage, type: "error" });
            }
    };

    // --- Input Handlers ---
    const handleSingleChoice = (questionId: string, optionId: string) => {
        setAnswers(prev => ({ ...prev, [questionId]: optionId }));
    };

    const handleMultipleChoice = (questionId: string, optionId: string, isChecked: boolean) => {
        setAnswers(prev => {
            const currentAnswers = Array.isArray(prev[questionId]) 
                ? (prev[questionId] as string[]) 
                : [];
                
            if (isChecked) {
                return { ...prev, [questionId]: [...currentAnswers, optionId] };
            } else {
                return { ...prev, [questionId]: currentAnswers.filter((id) => id !== optionId) };
            }
        });
    };

    const handleSubjectiveInput = (questionId: string, text: string) => {
        setAnswers(prev => ({ ...prev, [questionId]: text }));
    };

    // --- Render Logic ---
    if (isLoading) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
                <svg className="animate-spin h-10 w-10 text-blue-600 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                <div className="text-slate-500 font-bold text-lg">Loading your assessment...</div>
            </div>
        );
    }

    if (!assessmentInfo) {
        return <div className="min-h-screen flex items-center justify-center text-red-500 font-bold bg-slate-50">Assessment could not be loaded.</div>;
    }

    return (
        <div className="min-h-screen bg-slate-50 p-6 md:p-10 font-sans text-slate-800">

            <div className="max-w-3xl mx-auto">
                {message && (
                    <div className={`mb-6 p-4 rounded-lg font-bold shadow-sm ${message.type === 'error' ? 'bg-red-100 text-red-800' : 'bg-emerald-100 text-emerald-800'}`}>
                        {message.text}
                    </div>
                )}

                {/* --- Assessment Info Header --- */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 mb-8 border-t-8 border-t-blue-600">
                    <h1 className="text-3xl font-bold text-slate-900 mb-2">{assessmentInfo.title}</h1>
                    <div className="flex gap-4 text-sm font-semibold text-slate-500 uppercase tracking-wider mb-6 pb-6 border-b border-slate-100">
                        <span className="bg-slate-100 px-3 py-1 rounded-md">{assessmentInfo.assessment_type.replace('_', ' ')}</span>

                        <span className="bg-slate-100 px-3 py-1 rounded-md">📝 {questions.length} Questions</span>
                    </div>

                    <h3 className="font-bold text-slate-700 mb-2">Instructions:</h3>
                    <p className="text-slate-600">{assessmentInfo.instructions || "Please read all questions carefully before submitting."}</p>
                </div>

                {/* --- Questions Form --- */}
                <div className="space-y-8 animate-in fade-in duration-500">
                    {questions.map((q, index) => (
                        <div key={q.question_id} className="bg-white p-6 md:p-8 rounded-xl shadow-sm border border-slate-200">

                            <div className="flex gap-4 items-start mb-6">
                                <div className="w-8 h-8 shrink-0 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center font-bold">
                                    {index + 1}
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-slate-900">{q.question_text}</h3>
                                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1 block">
                                        {q.marks} Marks {q.is_required && <span className="text-red-500 ml-1">*Required</span>}
                                    </span>
                                </div>
                            </div>

                            <div className="pl-12">
                                {q.question_type === 'subjective' ? (
                                    <textarea
                                        rows={4}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-4 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
                                        placeholder="Type your answer here..."
                                        value={answers[q.question_id] || ""}
                                        onChange={(e) => handleSubjectiveInput(q.question_id, e.target.value)}
                                    />
                                ) : (
                                    <div className="flex flex-col gap-3">
                                        {q.options.map((opt) => (
                                            <label key={opt.option_id} className="flex items-center gap-3 p-3 rounded-lg border border-slate-100 hover:bg-slate-50 cursor-pointer transition-colors group">

                                                {q.question_type === 'mcq_single' ? (
                                                    <input
                                                        type="radio"
                                                        name={q.question_id}
                                                        className="w-5 h-5 text-blue-600 focus:ring-blue-500 border-slate-300"
                                                        checked={answers[q.question_id] === opt.option_id}
                                                        onChange={() => handleSingleChoice(q.question_id, opt.option_id)}
                                                    />
                                                ) : (
                                                    <input
                                                        type="checkbox"
                                                        className="w-5 h-5 text-blue-600 focus:ring-blue-500 border-slate-300 rounded"
                                                        checked={(answers[q.question_id] || []).includes(opt.option_id)}
                                                        onChange={(e) => handleMultipleChoice(q.question_id, opt.option_id, e.target.checked)}
                                                    />
                                                )}

                                                <span className="text-slate-700 font-medium group-hover:text-slate-900">{opt.option_text}</span>
                                            </label>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}

                    {/* Submit Button */}
                    <div className="pt-6 pb-12">
                        <button
                            onClick={handleFinalSubmit}
                            disabled={isSubmitting}
                            className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xl rounded-xl transition-colors disabled:opacity-50 shadow-lg hover:shadow-xl active:scale-95 flex justify-center items-center gap-3"
                        >
                            {isSubmitting ? (
                                <>
                                    <svg className="animate-spin h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                    Submitting...
                                </>
                            ) : "Submit Assessment"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StartAssessment;