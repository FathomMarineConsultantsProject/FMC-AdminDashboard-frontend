
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

import {
    fetchCourseById,
    markCourseCompletionStatus,
    getCourseCompletionStatus,
    fetchCourseAssessment,
    generateCourseAssessment
} from '../api';

import type { CourseAssessmentLink } from '../api';

import TrainingSidebar from '../helper/TrainingSidebar';
import TrainingContentArea from '../helper/TrainingContentArea';

import { RawBackendContent } from '../types';

interface ViewerCourseData {
    id: string;
    title: string;
    description: string;
    department?: string;
    content_mode: string;
    contents: RawBackendContent[];
}

const decodeHTML = (html: string) => {
    const txt = document.createElement('textarea');
    txt.innerHTML = html;
    return txt.value;
};

const TrainingViewer = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [isLoading, setIsLoading] = useState(true);
    const [course, setCourse] = useState<ViewerCourseData | null>(null);
    const [activeContentId, setActiveContentId] = useState<string | null>(null);

    const [isCompleted, setIsCompleted] = useState(false);
    const [isCompleting, setIsCompleting] = useState(false);
    const [assessmentLink, setAssessmentLink] = useState<CourseAssessmentLink | null>(null);

    const [showGenerate, setShowGenerate] = useState(false);
    const [generationError, setGenerationError] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);

    const [assessmentType, setAssessmentType] =
        useState<'mcq_single' | 'mcq_multiple' | 'subjective'>('mcq_single');

    const [questionCount, setQuestionCount] = useState(10);
    const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
    const [passingPercentage, setPassingPercentage] = useState(70);

    useEffect(() => {
        const loadCourse = async () => {
            if (!id) return;

            try {
                const data = await fetchCourseById(id);
                const courseData = data.course || data;

                setCourse(courseData);

                try {
                    setAssessmentLink(await fetchCourseAssessment(id));
                } catch (assessmentError) {
                    console.error('Could not load course assessment:', assessmentError);
                }

                // Auto-select the first item on load
                if (courseData.contents && courseData.contents.length > 0) {
                    setActiveContentId(courseData.contents[0].id);
                }

                try {
                    const statusRes = await getCourseCompletionStatus(id);

                    if (statusRes && statusRes.completed) {
                        setIsCompleted(true);
                    }
                } catch (statusError) {
                    console.error('Could not fetch completion status:', statusError);
                }
            } catch (error) {
                console.error('Error', error);
                alert('Failed to load training.');
                navigate('/training');
            } finally {
                setIsLoading(false);
            }
        };

        loadCourse();
    }, [id, navigate]);

    const handleCompleteCourse = async () => {
        if (!id) return;

        setIsCompleting(true);

        try {
            await markCourseCompletionStatus(id);
            setIsCompleted(true);

            try {
                setAssessmentLink(await fetchCourseAssessment(id));
            } catch (assessmentError) {
                console.error('Could not refresh course assessment:', assessmentError);
            }

            alert('Congratulations! Course marked as completed.');
        } catch (error) {
            console.error('Error marking complete:', error);
            alert('Failed to mark course as complete. Please try again.');
        } finally {
            setIsCompleting(false);
        }
    };

    const handleGenerateAssessment = async () => {
        if (!id || !course) return;

        if (
            !Number.isInteger(questionCount) ||
            questionCount < 1 ||
            questionCount > 30 ||
            !Number.isInteger(passingPercentage) ||
            passingPercentage < 1 ||
            passingPercentage > 100
        ) {
            setGenerationError(
                'Enter 1–30 questions and a passing percentage from 1–100.'
            );
            return;
        }

        setIsGenerating(true);
        setGenerationError('');

        try {
            const draft = await generateCourseAssessment(id, {
                assessment_type: assessmentType,
                question_count: questionCount,
                difficulty_level: difficulty
            });

            navigate('/assessments/create', {
                state: {
                    courseAssessmentDraft: {
                        courseId: id,
                        title: `${course.title} Assessment`,
                        description: `Assessment for ${course.title}.`,
                        assessment_type: assessmentType,
                        difficulty_level: difficulty,
                        category: course.department || 'training',
                        passing_percentage: passingPercentage,
                        questions: draft.questions
                    }
                }
            });
        } catch (error: unknown) {
            const message =
                error && typeof error === 'object' && 'response' in error
                    ? (
                        error as {
                            response?: {
                                data?: {
                                    message?: string;
                                    error?: string;
                                };
                            };
                        }
                    ).response?.data
                    : null;

            setGenerationError(
                message?.message ||
                message?.error ||
                'Assessment generation failed. Please try again.'
            );
        } finally {
            setIsGenerating(false);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="animate-spin rounded-full h-12 w-12 border-4 border-slate-200 border-t-blue-600" />
                    <p className="text-slate-500 font-medium">
                        Loading course workspace...
                    </p>
                </div>
            </div>
        );
    }

    if (!course) return null;

    const activeContent = course.contents.find(
        (c) => c.id === activeContentId
    );

    return (
        <div className="h-screen min-h-0 bg-[#f3f6fc] flex flex-col overflow-hidden font-sans text-slate-900">

            {/* TRAINING HEADER */}

            <header className="shrink-0 px-4 pt-4 pb-3 md:px-6 md:pt-5">
                <div className="
        relative
        overflow-hidden
        bg-gradient-to-r
        from-[#eaf7ff]
        via-[#edf0ff]
        to-[#f3eaff]
        border border-slate-200
        rounded-xl
        shadow-sm
        px-5 py-5
        md:px-7 md:py-6
    ">

                    {/* Subtle decorative gradient accent */}
                    <div className="
            absolute
            -right-20
            -bottom-24
            w-96
            h-48
            rounded-full
            bg-purple-200/20
            blur-3xl
            pointer-events-none
        " />

                    <div className="relative z-10 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-5">

                        {/* Training title and badge */}
                        <div className="min-w-0">
                            <h1 className="
                    text-xl md:text-2xl lg:text-[28px]
                    font-bold
                    tracking-tight
                    text-slate-900
                    break-words
                ">
                                {course.title}
                            </h1>

                            <div className="mt-3">
                                <span className="
                        inline-flex
                        items-center
                        gap-2
                        rounded-lg
                        bg-white/70
                        border border-blue-100
                        px-3 py-2
                        text-sm
                        font-semibold
                        text-blue-700
                    ">
                                    <svg
                                        className="w-4 h-4"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >
                                        <path d="M22 10v6M2 10l10-5 10 5-10 5-10-5Z" />
                                        <path d="M6 12v5c3 3 9 3 12 0v-5" />
                                    </svg>

                                    Training
                                </span>
                            </div>
                        </div>

                        {/* Header actions */}
                        <div className="
                flex
                flex-wrap
                items-center
                gap-3
                xl:justify-end
                shrink-0
            ">

                            {/* Completion action */}
                            {isCompleted ? (
                                <div className="
                        inline-flex
                        items-center
                        gap-2
                        rounded-lg
                        bg-emerald-50
                        border border-emerald-200
                        px-5 py-3
                        text-sm
                        font-semibold
                        text-emerald-700
                    ">
                                    <svg
                                        className="w-5 h-5"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2.5"
                                    >
                                        <path d="m5 12 4 4L19 6" />
                                    </svg>

                                    Course Completed
                                </div>
                            ) : (
                                <button
                                    onClick={handleCompleteCourse}
                                    disabled={isCompleting}
                                    className="
                            inline-flex
                            items-center
                            justify-center
                            gap-2
                            rounded-lg
                            border border-emerald-600
                            bg-emerald-50
                            hover:bg-emerald-100
                            px-5 py-3
                            text-sm
                            font-semibold
                            text-emerald-800
                            transition-colors
                            disabled:opacity-60
                            disabled:cursor-not-allowed
                        "
                                >
                                    {isCompleting ? (
                                        <span className="
                                animate-spin
                                h-4 w-4
                                border-2
                                border-emerald-700
                                border-t-transparent
                                rounded-full
                            " />
                                    ) : (
                                        <svg
                                            className="w-5 h-5"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2.5"
                                        >
                                            <path d="m5 12 4 4L19 6" />
                                        </svg>
                                    )}

                                    {isCompleting
                                        ? 'Processing...'
                                        : 'Mark as Completed'}
                                </button>
                            )}

                            {/* Assessment actions */}
                            {assessmentLink && (
                                <>
                                    {assessmentLink.can_generate && (
                                        <button
                                            onClick={() => setShowGenerate(true)}
                                            className="
                                    inline-flex
                                    items-center
                                    justify-center
                                    gap-2
                                    rounded-lg
                                    bg-blue-700
                                    hover:bg-blue-800
                                    px-5 py-3
                                    text-sm
                                    font-semibold
                                    text-white
                                    shadow-sm
                                    transition-colors
                                "
                                        >
                                            <svg
                                                className="w-5 h-5"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="1.8"
                                            >
                                                <path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z" />
                                                <path d="m19 16 .9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9L19 16Z" />
                                            </svg>

                                            Generate Assessment
                                        </button>
                                    )}

                                    {assessmentLink.assessment &&
                                        assessmentLink.can_take && (
                                            <button
                                                onClick={() =>
                                                    navigate(
                                                        `/assessments/${assessmentLink.assessment!.assessment_id}/take`
                                                    )
                                                }
                                                className="
                                        inline-flex
                                        items-center
                                        justify-center
                                        gap-2
                                        rounded-lg
                                        bg-blue-700
                                        hover:bg-blue-800
                                        px-5 py-3
                                        text-sm
                                        font-semibold
                                        text-white
                                        transition-colors
                                    "
                                            >
                                                Take Assessment
                                            </button>
                                        )}

                                    {assessmentLink.assessment &&
                                        !assessmentLink.can_take && (
                                            <span className="text-sm text-slate-500">
                                                {assessmentLink.locked_reason}
                                            </span>
                                        )}

                                    {assessmentLink.assessment &&
                                        assessmentLink.can_manage && (
                                            <button
                                                onClick={() =>
                                                    navigate(
                                                        `/assessments/edit/${assessmentLink.assessment!.assessment_id}`
                                                    )
                                                }
                                                className="
                                        inline-flex
                                        items-center
                                        justify-center
                                        rounded-lg
                                        border border-slate-300
                                        bg-white/80
                                        hover:bg-white
                                        px-5 py-3
                                        text-sm
                                        font-semibold
                                        text-slate-700
                                        transition-colors
                                    "
                                            >
                                                Edit Assessment
                                            </button>
                                        )}
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </header>


            {/* LEARNING WORKSPACE */}
            <main className="flex-1 min-h-0 px-4 pb-4 md:px-6 md:pb-6">
                <div className="h-full min-h-0 grid grid-cols-1 lg:grid-cols-[minmax(260px,30%)_minmax(0,1fr)] gap-4">

                    {/* LEFT: COURSE CONTENTS */}
                    <aside className="
                        min-w-0
                        min-h-0
                        w-full
                        h-full
                        bg-white
                        border border-slate-200
                        rounded-xl
                        shadow-sm
                        overflow-hidden
                        flex flex-col
                    ">
                        <div className="w-full h-full min-w-0 min-h-0 overflow-y-auto">
                            <TrainingSidebar
                                courseTitle={course.title}
                                contentMode={course.content_mode}
                                contents={course.contents}
                                activeId={activeContentId}
                                onSelectContent={setActiveContentId}
                            />
                        </div>
                    </aside>


                    {/* RIGHT: VIEWER AND DESCRIPTION */}
                    <section className="
    min-w-0
    min-h-0
    bg-white
    border border-slate-200
    rounded-xl
    shadow-sm
    overflow-y-auto
    overflow-x-hidden
    flex flex-col
">

                        {/* Viewer area */}
                        <div className="
        w-full
        shrink-0
        p-4 md:p-5 lg:p-6
    ">
                            <TrainingContentArea activeContent={activeContent} />
                        </div>

                        {/* Course description */}
                        {course.description && (
                            <div className="
            shrink-0
            border-t border-slate-200
            bg-white
            p-4 md:px-6 md:py-5
        ">
                                <div className="
                rounded-lg
                border border-blue-100
                bg-[#f7f9ff]
                p-4
            ">

                                    <h2 className="
                    flex items-center gap-2
                    text-base font-bold
                    text-slate-900
                    mb-3
                ">
                                        <svg
                                            className="w-5 h-5 text-blue-600 shrink-0"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                        >
                                            <circle cx="12" cy="12" r="10" />
                                            <path d="M12 16v-4M12 8h.01" />
                                        </svg>

                                        Course Description
                                    </h2>

                                    <div
                                        className="
                        text-sm
                        leading-6
                        text-slate-700
                        break-words
                        whitespace-normal
                        [&>p]:mb-2
                        [&>ul]:list-disc
                        [&>ul]:pl-6
                        [&>ul]:mb-2
                        [&>ol]:list-decimal
                        [&>ol]:pl-6
                        [&>ol]:mb-2
                        [&_strong]:font-bold
                        [&_em]:italic
                        [&_u]:underline
                    "
                                        dangerouslySetInnerHTML={{
                                            __html: decodeHTML(course.description)
                                        }}
                                    />

                                </div>
                            </div>
                        )}

                    </section>

                </div>
            </main>

            {/* GENERATE ASSESSMENT MODAL */}
            {showGenerate && (
                <div
                    className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Generate Assessment"
                >
                    <div className="bg-white rounded-xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">

                        <div className="px-6 py-5 border-b border-slate-100">
                            <h2 className="text-xl font-bold text-slate-900">
                                Generate Assessment
                            </h2>
                            <p className="text-sm text-slate-500 mt-1">
                                Configure the assessment for this training.
                            </p>
                        </div>

                        <div className="p-6 space-y-4">

                            <label className="block text-sm font-medium text-slate-700">
                                Assessment Type
                                <select
                                    className="block w-full mt-2 border border-slate-300 rounded-lg px-3 py-2.5 bg-white outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    value={assessmentType}
                                    onChange={e =>
                                        setAssessmentType(
                                            e.target.value as typeof assessmentType
                                        )
                                    }
                                >
                                    <option value="mcq_single">Single Choice</option>
                                    <option value="mcq_multiple">Multiple Choice</option>
                                    <option value="subjective">Subjective</option>
                                </select>
                            </label>

                            <label className="block text-sm font-medium text-slate-700">
                                Question Count
                                <input
                                    className="block w-full mt-2 border border-slate-300 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    type="number"
                                    min="1"
                                    max="30"
                                    value={questionCount}
                                    onChange={e =>
                                        setQuestionCount(Number(e.target.value))
                                    }
                                />
                            </label>

                            <label className="block text-sm font-medium text-slate-700">
                                Difficulty
                                <select
                                    className="block w-full mt-2 border border-slate-300 rounded-lg px-3 py-2.5 bg-white outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    value={difficulty}
                                    onChange={e =>
                                        setDifficulty(
                                            e.target.value as typeof difficulty
                                        )
                                    }
                                >
                                    <option value="easy">Easy</option>
                                    <option value="medium">Medium</option>
                                    <option value="hard">Hard</option>
                                </select>
                            </label>

                            <label className="block text-sm font-medium text-slate-700">
                                Passing Percentage
                                <input
                                    className="block w-full mt-2 border border-slate-300 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    type="number"
                                    min="1"
                                    max="100"
                                    value={passingPercentage}
                                    onChange={e =>
                                        setPassingPercentage(Number(e.target.value))
                                    }
                                />
                            </label>

                            {generationError && (
                                <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
                                    {generationError}
                                </p>
                            )}
                        </div>

                        <div className="flex justify-end gap-3 px-6 py-4 bg-slate-50 border-t border-slate-100">
                            <button
                                disabled={isGenerating}
                                onClick={() => setShowGenerate(false)}
                                className="border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 px-5 py-2.5 rounded-lg text-sm font-semibold disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                disabled={isGenerating}
                                onClick={handleGenerateAssessment}
                                className="bg-blue-700 hover:bg-blue-800 text-white px-5 py-2.5 rounded-lg text-sm font-semibold disabled:opacity-50"
                            >
                                {isGenerating ? 'Generating...' : 'Confirm'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TrainingViewer;
