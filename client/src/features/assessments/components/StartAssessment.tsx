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

    // ============================================================
    // ASSESSMENT
    // ============================================================

    const [assessmentInfo, setAssessmentInfo] =
        useState<CandidateAssessmentInfo | null>(null);

    const [questions, setQuestions] =
        useState<AssessmentAttemptQuestion[]>([]);

    const [attemptId, setAttemptId] =
        useState<string | null>(null);

    // ============================================================
    // CURRENT QUESTION
    // ============================================================

    const [currentIndex, setCurrentIndex] =
        useState(0);

    const [answers, setAnswers] =
        useState<Record<string, AnswerValue>>({});

    const [answerResult, setAnswerResult] =
        useState<AnswerResult | null>(null);

    // ============================================================
    // UI
    // ============================================================

    const [isLoading, setIsLoading] =
        useState(true);

    const [isSaving, setIsSaving] =
        useState(false);

    const [isSubmitting, setIsSubmitting] =
        useState(false);

    const [error, setError] =
        useState<string | null>(null);

    // ============================================================
    // START ASSESSMENT
    // ============================================================

    useEffect(() => {
        if (!assessment_id || initialized.current) {
            return;
        }

        initialized.current = true;

        const initializeAssessment = async () => {
            try {
                setIsLoading(true);
                setError(null);

                // ------------------------------------------------
                // 1. Validate assessment ID
                // ------------------------------------------------

                if (!assessment_id) {
                    setError(
                        'Assessment ID is missing from the URL.'
                    );

                    return;
                }

                // ------------------------------------------------
                // 2. Start new attempt
                // ------------------------------------------------

                const attemptResponse =
                    await startAssessmentAttempt(
                        assessment_id
                    );

                /*
                 * Backend response:
                 *
                 * {
                 *     success: true,
                 *     data: {
                 *         attempt_id: "..."
                 *     }
                 * }
                 */

                const newAttemptId =
                    attemptResponse?.data?.attempt_id ??
                    attemptResponse?.attempt_id;

                if (!newAttemptId) {
                    setError(
                        'Assessment attempt could not be created.'
                    );

                    return;
                }

                setAttemptId(newAttemptId);

                // ------------------------------------------------
                // 3. Get questions for this attempt
                // ------------------------------------------------

                const questionData =
                    await getAssessmentAttemptQuestions(
                        assessment_id,
                        newAttemptId
                    );

                // ------------------------------------------------
                // 4. Validate attempt
                // ------------------------------------------------

                const attempt =
                    questionData?.attempt;

                if (!attempt) {
                    setError(
                        'Assessment information could not be loaded.'
                    );

                    return;
                }

                // ------------------------------------------------
                // 5. Construct assessment information
                // ------------------------------------------------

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

                setAssessmentInfo(
                    assessmentInfo
                );

                // ------------------------------------------------
                // 6. Store questions
                // ------------------------------------------------

                /*
                 * IMPORTANT:
                 *
                 * Do NOT shuffle questions or options here.
                 *
                 * The backend has already created the attempt
                 * and persisted the question order.
                 *
                 * AI-generated questions also continue using
                 * their database question_id / option_id values.
                 */

                setQuestions(
                    questionData.questions
                );

            } catch (err: any) {
                console.error(
                    'Failed to initialize assessment:',
                    err
                );

                setError(
                    err?.message ||
                    err?.response?.data?.message ||
                    'Failed to start assessment.'
                );

            } finally {
                setIsLoading(false);
            }
        };

        initializeAssessment();

    }, [assessment_id]);

    // ============================================================
    // CURRENT QUESTION
    // ============================================================

    const currentQuestion =
        questions[currentIndex];

    const isLastQuestion =
        currentIndex === questions.length - 1;

    const currentAnswer =
        currentQuestion
            ? answers[currentQuestion.question_id]
            : undefined;

    // ============================================================
    // SINGLE CHOICE
    // ============================================================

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

    // ============================================================
    // MULTIPLE CHOICE
    // ============================================================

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

    // ============================================================
    // SUBJECTIVE
    // ============================================================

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

    // ============================================================
    // CHECK WHETHER USER ANSWERED
    // ============================================================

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

    // ============================================================
    // SAVE ANSWER
    // ============================================================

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

            // ------------------------------------------------
            // MULTIPLE CHOICE
            // ------------------------------------------------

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
            }

            // ------------------------------------------------
            // SINGLE CHOICE
            // ------------------------------------------------

            else if (
                currentQuestion.question_type ===
                'mcq_single'
            ) {
                payload = {
                    question_id:
                        currentQuestion.question_id,

                    selected_option_id:
                        answer as string
                };
            }

            // ------------------------------------------------
            // SUBJECTIVE
            // ------------------------------------------------

            else {
                payload = {
                    question_id:
                        currentQuestion.question_id,

                    answer_text:
                        answer as string
                };
            }

            // ------------------------------------------------
            // SAVE + EVALUATE ANSWER
            // ------------------------------------------------

            const response =
                await checkAssessmentAttemptAnswer(
                    assessment_id,
                    attemptId,
                    payload
                );

            /*
             * IMPORTANT:
             *
             * checkAssessmentAttemptAnswer() returns:
             *
             * response.data
             *
             * which is the backend response:
             *
             * {
             *     success: true,
             *     data: {
             *         is_correct: false,
             *         correct_option_ids: [...]
             *     }
             * }
             *
             * Therefore:
             *
             * response.data
             *
             * is the actual evaluation object.
             */

            const result =
                response?.data;

            if (!result) {
                throw new Error(
                    'Answer evaluation response is missing.'
                );
            }

            // ------------------------------------------------
            // NORMALIZE CORRECT OPTION IDS
            // ------------------------------------------------

            let correctOptionIds: string[] = [];

            if (
                Array.isArray(
                    result.correct_option_ids
                )
            ) {
                correctOptionIds =
                    result.correct_option_ids.map(
                        (id: unknown) =>
                            String(id)
                    );
            }

            /*
             * Fallback:
             *
             * If backend returns:
             *
             * correct_option_id
             *
             * instead of:
             *
             * correct_option_ids
             */

            else if (
                result.correct_option_id
            ) {
                correctOptionIds = [
                    String(
                        result.correct_option_id
                    )
                ];
            }

            // ------------------------------------------------
            // STORE RESULT
            // ------------------------------------------------

            setAnswerResult({
                is_correct:
                    typeof result.is_correct ===
                    'boolean'
                        ? result.is_correct
                        : null,

                correct_option_ids:
                    correctOptionIds
            });

        } catch (err: any) {
            console.error(
                'Failed to save answer:',
                err
            );

            setError(
                err?.message ||
                err?.response?.data?.message ||
                'Failed to save answer.'
            );

        } finally {
            setIsSaving(false);
        }
    };

    // ============================================================
    // NEXT / SUBMIT
    // ============================================================

    const handleNext = async () => {
        if (!answerResult) {
            return;
        }

        // ------------------------------------------------
        // LAST QUESTION
        // ------------------------------------------------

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

                navigate('/assessment');

            } catch (err: any) {
                console.error(
                    'Failed to submit assessment:',
                    err
                );

                setError(
                    err?.message ||
                    err?.response?.data?.message ||
                    'Failed to submit assessment.'
                );

            } finally {
                setIsSubmitting(false);
            }

            return;
        }

        // ------------------------------------------------
        // NEXT QUESTION
        // ------------------------------------------------

        setCurrentIndex(
            prev => prev + 1
        );

        setAnswerResult(null);
    };

    // ============================================================
    // LOADING
    // ============================================================

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">

                <div className="text-slate-600 font-semibold">
                    Starting assessment...
                </div>

            </div>
        );
    }

    // ============================================================
    // INITIALIZATION ERROR
    // ============================================================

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

    // ============================================================
    // NO QUESTION
    // ============================================================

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

    // ============================================================
    // UI
    // ============================================================

    return (
        <div className="min-h-screen bg-slate-50 p-6 md:p-10">

            <div className="max-w-3xl mx-auto">

                {/* =================================================
                    HEADER
                ================================================= */}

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

                {/* =================================================
                    ERROR
                ================================================= */}

                {error && (
                    <div className="mb-4 p-4 bg-red-100 border border-red-200 text-red-700 rounded-lg">
                        {error}
                    </div>
                )}

                {/* =================================================
                    QUESTION
                ================================================= */}

                <div className="bg-white rounded-xl border border-slate-200 p-6 md:p-8">

                    {/* Question title */}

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

                    {/* =================================================
                        MCQ OPTIONS
                    ================================================= */}

                    {currentQuestion.question_type !==
                        'subjective' && (

                        <div className="space-y-3">

                            {currentQuestion.options.map(
                                option => {

                                    // ----------------------------------
                                    // Is selected?
                                    // ----------------------------------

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

                                    // ----------------------------------
                                    // Is this the correct option?
                                    // ----------------------------------

                                    const isCorrectOption =
                                        answerResult !== null &&
                                        answerResult.correct_option_ids.includes(
                                            String(
                                                option.option_id
                                            )
                                        );

                                    // ----------------------------------
                                    // Is this selected option wrong?
                                    // ----------------------------------

                                    const isWrongSelectedOption =
                                        answerResult?.is_correct ===
                                            false &&
                                        isSelected &&
                                        !isCorrectOption;

                                    return (
                                        <label
                                            key={
                                                option.option_id
                                            }
                                            className={`flex items-center gap-3 p-4 rounded-lg border transition ${
                                                isCorrectOption
                                                    ? 'border-green-500 bg-green-50'
                                                    : isWrongSelectedOption
                                                        ? 'border-red-500 bg-red-50'
                                                        : 'border-slate-200'
                                            }`}
                                        >

                                            {/* Input */}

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

                                            {/* Option text */}

                                            <span className="font-medium text-slate-700 flex-1">
                                                {
                                                    option.option_text
                                                }
                                            </span>

                                            {/* Correct label */}

                                            {answerResult &&
                                                isCorrectOption && (
                                                    <span className="text-green-600 font-bold text-sm">
                                                        ✓ Correct
                                                    </span>
                                                )}

                                            {/* Wrong label */}

                                            {answerResult &&
                                                isWrongSelectedOption && (
                                                    <span className="text-red-600 font-bold text-sm">
                                                        ✕ Wrong
                                                    </span>
                                                )}

                                        </label>
                                    );
                                }
                            )}

                        </div>
                    )}

                    {/* =================================================
                        SUBJECTIVE
                    ================================================= */}

                    {currentQuestion.question_type ===
                        'subjective' && (

                        <textarea
                            rows={7}
                            disabled={
                                !!answerResult
                            }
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

                    {/* =================================================
                        RESULT
                    ================================================= */}

                    {answerResult && (

                        <div className="mt-6">

                            {/* ==========================================
                                CORRECT
                            ========================================== */}

                            {answerResult.is_correct === true && (

                                <div className="p-5 rounded-lg border border-green-200 bg-green-50">

                                    <p className="text-lg font-bold text-green-700">
                                        ✓ Correct
                                    </p>

                                    <p className="mt-1 text-sm text-green-700">
                                        Your answer is correct.
                                    </p>

                                </div>

                            )}

                            {/* ==========================================
                                WRONG
                            ========================================== */}

                            {answerResult.is_correct === false && (

                                <div className="p-5 rounded-lg border border-red-200 bg-red-50">

                                    <p className="text-lg font-bold text-red-700">
                                        ✕ Wrong
                                    </p>

                                    <p className="mt-1 text-sm text-red-700">
                                        Your answer is incorrect.
                                    </p>

                                    {/* Correct answer */}

                                    {currentQuestion.question_type !==
                                        'subjective' && (

                                        <div className="mt-4">

                                            <p className="font-semibold text-slate-800">
                                                Correct answer:
                                            </p>

                                            <div className="mt-2 space-y-2">

                                                {currentQuestion.options
                                                    .filter(
                                                        option =>
                                                            answerResult.correct_option_ids.includes(
                                                                String(
                                                                    option.option_id
                                                                )
                                                            )
                                                    )
                                                    .map(
                                                        option => (
                                                            <div
                                                                key={
                                                                    option.option_id
                                                                }
                                                                className="p-3 bg-green-100 border border-green-200 rounded-lg text-green-800 font-medium"
                                                            >
                                                                ✓{' '}
                                                                {
                                                                    option.option_text
                                                                }
                                                            </div>
                                                        )
                                                    )}

                                            </div>

                                        </div>

                                    )}

                                </div>

                            )}

                            {/* ==========================================
                                SUBJECTIVE
                            ========================================== */}

                            {answerResult.is_correct === null && (

                                <div className="p-5 rounded-lg border border-blue-200 bg-blue-50">

                                    <p className="text-lg font-bold text-blue-700">
                                        ✓ Answer submitted
                                    </p>

                                    <p className="mt-1 text-sm text-blue-700">
                                        Your answer has been submitted
                                        for review.
                                    </p>

                                </div>

                            )}

                        </div>

                    )}

                    {/* =================================================
                        BUTTON
                    ================================================= */}

                    <div className="mt-8 flex justify-end">

                        {/* Save & Next */}

                        {!answerResult ? (

                            <button
                                onClick={
                                    handleSaveAndNext
                                }
                                disabled={
                                    isSaving
                                }
                                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg disabled:opacity-50"
                            >

                                {isSaving
                                    ? 'Saving...'
                                    : isLastQuestion
                                        ? 'Save & Submit'
                                        : 'Save & Next'}

                            </button>

                        ) : (

                            /* Next / Submit */

                            <button
                                onClick={
                                    handleNext
                                }
                                disabled={
                                    isSubmitting
                                }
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