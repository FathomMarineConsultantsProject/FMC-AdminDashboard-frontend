import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import {
    startAssessmentAttempt,
    getAssessmentAttemptQuestions,
    checkAssessmentAttemptAnswer,
    submitAssessmentAttempt
} from '../api';

import {
    AssessmentAttemptQuestion,
    CandidateAssessmentInfo
} from '../types';

type AnswerValue = string | string[];

interface AnswerResult {
    is_correct: boolean | null;
    correct_option_ids: string[];
}

const StartAssessment = () => {
    const navigate = useNavigate();

    const { assessment_id } =
        useParams<{ assessment_id: string }>();

    const initialized = useRef(false);

    // -----------------------------
    // Assessment
    // -----------------------------

    const [assessmentInfo, setAssessmentInfo] =
        useState<CandidateAssessmentInfo | null>(null);

    const [questions, setQuestions] =
        useState<AssessmentAttemptQuestion[]>([]);

    const [attemptId, setAttemptId] =
        useState<string | null>(null);

    // -----------------------------
    // Current question
    // -----------------------------

    const [currentIndex, setCurrentIndex] =
        useState(0);

    const [answers, setAnswers] =
        useState<Record<string, AnswerValue>>({});

    const [answerResult, setAnswerResult] =
        useState<AnswerResult | null>(null);

    // -----------------------------
    // UI
    // -----------------------------

    const [isLoading, setIsLoading] =
        useState(true);

    const [isSaving, setIsSaving] =
        useState(false);

    const [isSubmitting, setIsSubmitting] =
        useState(false);

    const [error, setError] =
        useState<string | null>(null);

    // -----------------------------
    // Start assessment
    // -----------------------------

    useEffect(() => {
    if (!assessment_id || initialized.current) {
        return;
    }

    initialized.current = true;

    const initializeAssessment = async () => {
        console.log(
            "========== START ASSESSMENT DEBUG =========="
        );

        console.log(
            "📍 Current URL:",
            window.location.href
        );

        console.log(
            "📍 assessment_id from route:",
            assessment_id
        );

        try {
            setIsLoading(true);
            setError(null);

            // -----------------------------------------
            // 1. Validate assessment ID
            // -----------------------------------------

            if (!assessment_id) {
                console.error(
                    "❌ assessment_id is missing"
                );

                setError(
                    "Assessment ID is missing from the URL."
                );

                return;
            }

            console.log(
                "✅ Assessment ID exists:",
                assessment_id
            );

            // -----------------------------------------
            // 2. Create assessment attempt
            // -----------------------------------------

            console.log(
                "➡️ Calling startAssessmentAttempt()"
            );

            console.log(
                "➡️ Assessment ID being sent:",
                assessment_id
            );

            const attemptResponse =
                await startAssessmentAttempt(
                    assessment_id
                );

            console.log(
                "✅ startAssessmentAttempt() response:",
                attemptResponse
            );

            // -----------------------------------------
            // 3. Get attempt ID
            // -----------------------------------------

            const newAttemptId =
                attemptResponse?.data?.attempt_id;

            console.log(
                "🆔 New attempt ID:",
                newAttemptId
            );

            if (!newAttemptId) {
                console.error(
                    "❌ No attempt_id returned from backend"
                );

                setError(
                    "Assessment attempt could not be created."
                );

                return;
            }

            setAttemptId(newAttemptId);

            // -----------------------------------------
            // 4. Get questions for this attempt
            // -----------------------------------------

            console.log(
                "➡️ Calling getAssessmentAttemptQuestions()"
            );

            console.log(
                "➡️ Assessment ID:",
                assessment_id
            );

            console.log(
                "➡️ Attempt ID:",
                newAttemptId
            );

            const questionData =
                await getAssessmentAttemptQuestions(
                    assessment_id,
                    newAttemptId
                );

            console.log(
                "✅ getAssessmentAttemptQuestions() response:",
                questionData
            );

            // -----------------------------------------
            // 5. Backend returns `attempt`
            //    and `questions`
            // -----------------------------------------

            console.log(
                "📋 Attempt information:",
                questionData?.attempt
            );

            console.log(
                "❓ Questions received:",
                questionData?.questions
            );

            console.log(
                "❓ Number of questions:",
                questionData?.questions?.length
            );

            // -----------------------------------------
            // 6. Validate attempt information
            // -----------------------------------------

            const attempt =
                questionData?.attempt;

            if (!attempt) {
                console.error(
                    "❌ Attempt information is missing from backend response"
                );

                setError(
                    "Assessment information could not be loaded."
                );

                return;
            }

            // -----------------------------------------
            // 7. Convert backend attempt data
            //    into CandidateAssessmentInfo
            // -----------------------------------------

            const assessmentInfo = {
                assessment_id:
                    attempt.assessment_id,

                title:
                    attempt.title,

                assessment_type:
                    attempt.assessment_type,

                duration_minutes:
                    attempt.duration_minutes,

                instructions:
                    attempt.instructions,

                randomize_questions:
                    false
            };

            console.log(
                "📋 Constructed assessment information:",
                assessmentInfo
            );

            // -----------------------------------------
            // 8. Store assessment and questions
            // -----------------------------------------

            setAssessmentInfo(
                assessmentInfo
            );

            setQuestions(
                questionData.questions
            );

            console.log(
                "🎉 Assessment initialized successfully"
            );

            console.log(
                "========== END ASSESSMENT DEBUG =========="
            );

        } catch (err: any) {

            console.error(
                "❌❌❌ FAILED TO INITIALIZE ASSESSMENT ❌❌❌"
            );

            console.error(
                "Full error:",
                err
            );

            console.error(
                "Error message:",
                err?.message
            );

            console.error(
                "Backend error:",
                err?.response?.data
            );

            console.error(
                "Backend message:",
                err?.response?.data?.message
            );

            console.error(
                "Error status:",
                err?.response?.status
            );

            console.error(
                "Error response:",
                err?.response
            );

            console.error(
                "Assessment ID when error occurred:",
                assessment_id
            );

            setError(
                err?.response?.data?.message ||
                err?.message ||
                "Failed to start assessment."
            );

        } finally {

            console.log(
                "⏹️ initializeAssessment finished"
            );

            setIsLoading(false);
        }
    };

    initializeAssessment();

}, [assessment_id]);

    // -----------------------------
    // Current question
    // -----------------------------

    const currentQuestion =
        questions[currentIndex];

    const isLastQuestion =
        currentIndex === questions.length - 1;

    const currentAnswer =
        currentQuestion
            ? answers[currentQuestion.question_id]
            : undefined;

    // -----------------------------
    // Select single option
    // -----------------------------

    const handleSingleChoice = (
        optionId: string
    ) => {
        if (!currentQuestion || answerResult) {
            return;
        }

        setAnswers(prev => ({
            ...prev,
            [currentQuestion.question_id]:
                optionId
        }));
    };

    // -----------------------------
    // Select multiple options
    // -----------------------------

    const handleMultipleChoice = (
        optionId: string,
        checked: boolean
    ) => {
        if (!currentQuestion || answerResult) {
            return;
        }

        setAnswers(prev => {
            const existing =
                Array.isArray(
                    prev[currentQuestion.question_id]
                )
                    ? prev[
                        currentQuestion.question_id
                    ] as string[]
                    : [];

            if (checked) {
                return {
                    ...prev,
                    [currentQuestion.question_id]:
                        [...existing, optionId]
                };
            }

            return {
                ...prev,
                [currentQuestion.question_id]:
                    existing.filter(
                        id => id !== optionId
                    )
            };
        });
    };

    // -----------------------------
    // Subjective answer
    // -----------------------------

    const handleSubjectiveAnswer = (
        value: string
    ) => {
        if (!currentQuestion || answerResult) {
            return;
        }

        setAnswers(prev => ({
            ...prev,
            [currentQuestion.question_id]:
                value
        }));
    };

    // -----------------------------
    // Validate answer
    // -----------------------------

    const hasAnswer = () => {
        if (!currentQuestion) {
            return false;
        }

        const answer =
            answers[currentQuestion.question_id];

        // Subjective
        if (
            currentQuestion.question_type ===
            'subjective'
        ) {
            return (
                typeof answer === 'string' &&
                answer.trim().length > 0
            );
        }

        // Multiple choice
        if (
            currentQuestion.question_type ===
            'mcq_multiple'
        ) {
            return (
                Array.isArray(answer) &&
                answer.length > 0
            );
        }

        // Single choice
        return (
            typeof answer === 'string' &&
            answer.length > 0
        );
    };

    // -----------------------------
    // Save & Next / Save & Submit
    // -----------------------------

    const handleSaveAndNext = async () => {
        if (
            !assessment_id ||
            !attemptId ||
            !currentQuestion
        ) {
            return;
        }

        if (!hasAnswer()) {
            setError(
                'Please select or enter an answer before continuing.'
            );

            return;
        }

        try {
            setIsSaving(true);
            setError(null);

            const answer =
                answers[currentQuestion.question_id];

            let payload: {
                question_id: string;
                selected_option_id?: string;
                selected_option_ids?: string[];
                answer_text?: string;
            };

            // Multiple choice
            if (
                currentQuestion.question_type ===
                'mcq_multiple'
            ) {
                payload = {
                    question_id:
                        currentQuestion.question_id,

                    selected_option_ids:
                        answer as string[]
                };

            // Single choice
            } else if (
                currentQuestion.question_type ===
                'mcq_single'
            ) {
                payload = {
                    question_id:
                        currentQuestion.question_id,

                    selected_option_id:
                        answer as string
                };

            // Subjective
            } else {
                payload = {
                    question_id:
                        currentQuestion.question_id,

                    answer_text:
                        answer as string
                };
            }

            // -----------------------------
            // Save answer + evaluate
            // -----------------------------

            const response =
                await checkAssessmentAttemptAnswer(
                    assessment_id,
                    attemptId,
                    payload
                );

            const result =
                response.data;

            setAnswerResult({
                is_correct:
                    result.is_correct,

                correct_option_ids:
                    result.correct_option_ids || []
            });

        } catch (err: any) {
            console.error(
                'Failed to save answer:',
                err
            );

            setError(
                err?.response?.data?.message ||
                err?.message ||
                'Failed to save answer.'
            );

        } finally {
            setIsSaving(false);
        }
    };

    // -----------------------------
    // Move to next question
    // -----------------------------

    const handleNext = async () => {
        if (!answerResult) {
            return;
        }

        // -----------------------------
        // Last question
        // -----------------------------

        if (isLastQuestion) {
            if (!assessment_id || !attemptId) {
                return;
            }

            try {
                setIsSubmitting(true);
                setError(null);

                await submitAssessmentAttempt(
                    assessment_id,
                    attemptId
                );

                navigate(
                    `/assessment`
                );

            } catch (err: any) {
                console.error(
                    'Failed to submit assessment:',
                    err
                );

                setError(
                    err?.response?.data?.message ||
                    err?.message ||
                    'Failed to submit assessment.'
                );

            } finally {
                setIsSubmitting(false);
            }

            return;
        }

        // -----------------------------
        // Move to next question
        // -----------------------------

        setCurrentIndex(prev => prev + 1);

        setAnswerResult(null);
    };

    // -----------------------------
    // Loading
    // -----------------------------

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="text-slate-600 font-semibold">
                    Starting assessment...
                </div>
            </div>
        );
    }

    // -----------------------------
    // Error
    // -----------------------------

    if (error && !currentQuestion) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
                <div className="bg-white p-8 rounded-xl shadow-sm border border-red-200 max-w-lg w-full text-center">

                    <h2 className="text-xl font-bold text-slate-900 mb-3">
                        Unable to start assessment
                    </h2>

                    <p className="text-red-600 font-medium">
                        {error}
                    </p>

                    <button
                        onClick={() =>
                            navigate('/assessment')
                        }
                        className="mt-6 px-5 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700"
                    >
                        Back to Assessments
                    </button>

                </div>
            </div>
        );
    }

    // -----------------------------
    // No assessment / question
    // -----------------------------

    if (
        !assessmentInfo ||
        !currentQuestion
    ) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
                <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200 max-w-lg w-full text-center">

                    <h2 className="text-xl font-bold text-slate-900 mb-3">
                        Assessment could not be loaded
                    </h2>

                    <p className="text-slate-600">
                        No assessment questions are available.
                    </p>

                    <button
                        onClick={() =>
                            navigate('/assessment')
                        }
                        className="mt-6 px-5 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700"
                    >
                        Back to Assessments
                    </button>

                </div>
            </div>
        );
    }

    // -----------------------------
    // Render
    // -----------------------------

    return (
        <div className="min-h-screen bg-slate-50 p-6 md:p-10">

            <div className="max-w-3xl mx-auto">

                {/* Header */}

                <div className="bg-white rounded-xl border border-slate-200 p-6 mb-6">

                    <h1 className="text-2xl font-bold text-slate-900">
                        {assessmentInfo.title}
                    </h1>

                    <div className="flex justify-between items-center mt-3">

                        <span className="text-sm text-slate-500">
                            Question {currentIndex + 1} of{' '}
                            {questions.length}
                        </span>

                        <span className="text-sm text-slate-500">
                            {currentQuestion.marks} Marks
                        </span>

                    </div>

                    {/* Progress */}

                    <div className="w-full bg-slate-200 h-2 rounded-full mt-4">

                        <div
                            className="bg-blue-600 h-2 rounded-full transition-all"
                            style={{
                                width: `${(
                                    ((currentIndex + 1) /
                                        questions.length) *
                                    100
                                )}%`
                            }}
                        />

                    </div>

                </div>

                {/* Error */}

                {error && (
                    <div className="mb-4 p-4 bg-red-100 border border-red-200 text-red-700 rounded-lg">
                        {error}
                    </div>
                )}

                {/* Question */}

                <div className="bg-white rounded-xl border border-slate-200 p-6 md:p-8">

                    <div className="mb-6">

                        <span className="text-sm font-semibold text-blue-600">
                            Question {currentIndex + 1}
                        </span>

                        <h2 className="text-xl font-bold text-slate-900 mt-2">
                            {currentQuestion.question_text}
                        </h2>

                        {currentQuestion.is_required && (
                            <span className="text-xs text-red-500">
                                * Required
                            </span>
                        )}

                    </div>

                    {/* MCQ */}

                    {currentQuestion.question_type !==
                        'subjective' && (

                        <div className="space-y-3">

                            {currentQuestion.options.map(
                                option => {

                                    const isSelected =
                                        currentQuestion.question_type ===
                                        'mcq_single'
                                            ? currentAnswer ===
                                            option.option_id
                                            : Array.isArray(
                                                currentAnswer
                                            ) &&
                                            currentAnswer.includes(
                                                option.option_id
                                            );

                                    const isCorrect =
                                        answerResult?.correct_option_ids.includes(
                                            option.option_id
                                        );

                                    return (
                                        <label
                                            key={
                                                option.option_id
                                            }
                                            className={`
                                                flex items-center gap-3 p-4 rounded-lg border cursor-pointer
                                                transition-colors
                                                ${
                                                    answerResult &&
                                                    isCorrect
                                                        ? 'border-green-500 bg-green-50'
                                                        : answerResult &&
                                                            isSelected &&
                                                            !answerResult.is_correct
                                                            ? 'border-red-500 bg-red-50'
                                                            : 'border-slate-200 hover:bg-slate-50'
                                                }
                                            `}
                                        >

                                            <input
                                                type={
                                                    currentQuestion.question_type ===
                                                    'mcq_single'
                                                        ? 'radio'
                                                        : 'checkbox'
                                                }
                                                name={
                                                    currentQuestion.question_id
                                                }
                                                disabled={
                                                    !!answerResult
                                                }
                                                checked={
                                                    isSelected
                                                }
                                                onChange={e => {

                                                    if (
                                                        currentQuestion.question_type ===
                                                        'mcq_single'
                                                    ) {
                                                        handleSingleChoice(
                                                            option.option_id
                                                        );
                                                    } else {
                                                        handleMultipleChoice(
                                                            option.option_id,
                                                            e.target.checked
                                                        );
                                                    }

                                                }}
                                                className="w-5 h-5"
                                            />

                                            <span className="font-medium text-slate-700">
                                                {option.option_text}
                                            </span>

                                            {answerResult &&
                                                isCorrect && (

                                                    <span className="ml-auto text-green-600 font-semibold">
                                                        Correct answer
                                                    </span>

                                                )}

                                        </label>
                                    );
                                }
                            )}

                        </div>
                    )}

                    {/* Subjective */}

                    {currentQuestion.question_type ===
                        'subjective' && (

                        <textarea
                            rows={7}
                            disabled={!!answerResult}
                            value={
                                typeof currentAnswer ===
                                'string'
                                    ? currentAnswer
                                    : ''
                            }
                            onChange={e =>
                                handleSubjectiveAnswer(
                                    e.target.value
                                )
                            }
                            placeholder="Type your answer here..."
                            className="w-full border border-slate-300 rounded-lg p-4 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100"
                        />

                    )}

                    {/* Result */}

                    {answerResult && (

                        <div
                            className={`
                                mt-6 p-5 rounded-lg border
                                ${
                                    answerResult.is_correct ===
                                    true
                                        ? 'bg-green-50 border-green-200'
                                        : answerResult.is_correct ===
                                            false
                                            ? 'bg-red-50 border-red-200'
                                            : 'bg-yellow-50 border-yellow-200'
                                }
                            `}
                        >

                            {/* Correct */}

                            {answerResult.is_correct ===
                                true && (

                                <div>

                                    <p className="text-lg font-bold text-green-700">
                                        ✅ Correct
                                    </p>

                                    <p className="text-green-700 mt-1">
                                        Your answer is correct.
                                    </p>

                                </div>

                            )}

                            {/* Wrong */}

                            {answerResult.is_correct ===
                                false && (

                                <div>

                                    <p className="text-lg font-bold text-red-700">
                                        ❌ Wrong
                                    </p>

                                    <p className="text-red-700 mt-2 font-semibold">
                                        Correct answer:
                                    </p>

                                    <div className="mt-1 text-red-700">

                                        {currentQuestion.options
                                            .filter(option =>
                                                answerResult.correct_option_ids.includes(
                                                    option.option_id
                                                )
                                            )
                                            .map(option => (

                                                <div
                                                    key={
                                                        option.option_id
                                                    }
                                                >
                                                    • {option.option_text}
                                                </div>

                                            ))}

                                    </div>

                                </div>

                            )}

                            {/* Subjective */}

                            {answerResult.is_correct ===
                                null && (

                                <div>

                                    <p className="text-lg font-bold text-yellow-700">
                                        ✓ Answer Submitted
                                    </p>

                                    <p className="text-yellow-700 mt-1">
                                        Your answer has been submitted for review.
                                    </p>

                                </div>

                            )}

                        </div>

                    )}

                    {/* Button */}

                    <div className="mt-8 flex justify-end">

                        {!answerResult ? (

                            <button
                                onClick={
                                    handleSaveAndNext
                                }
                                disabled={isSaving}
                                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg disabled:opacity-50"
                            >
                                {isSaving
                                    ? 'Saving...'
                                    : isLastQuestion
                                        ? 'Save & Submit'
                                        : 'Save & Next'}
                            </button>

                        ) : (

                            <button
                                onClick={handleNext}
                                disabled={isSubmitting}
                                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg disabled:opacity-50"
                            >
                                {isSubmitting
                                    ? 'Submitting...'
                                    : isLastQuestion
                                        ? 'Submit Assessment'
                                        : 'Next'}
                            </button>

                        )}

                    </div>

                </div>

            </div>

        </div>
    );
};

export default StartAssessment;