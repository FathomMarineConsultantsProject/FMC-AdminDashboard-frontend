import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchCourseById, markCourseCompletionStatus , getCourseCompletionStatus, fetchCourseAssessment, generateCourseAssessment } from '../api';
import type { CourseAssessmentLink } from '../api';
import TrainingSidebar from '../helper/TrainingSidebar';
import TrainingContentArea from '../helper/TrainingContentArea';
import { RawBackendContent } from '../types';

interface ViewerCourseData {
    id: string;
    title: string;
    description:string;
    department?: string;
    content_mode: string;
    contents: RawBackendContent[];
}
const decodeHTML = (html: string) => {
    const txt = document.createElement("textarea");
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
    const [assessmentType, setAssessmentType] = useState<'mcq_single' | 'mcq_multiple' | 'subjective'>('mcq_single');
    const [questionCount, setQuestionCount] = useState(10);
    const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
    const [passingPercentage, setPassingPercentage] = useState(70);
    const [maxAttempts, setMaxAttempts] = useState(2);

    useEffect(() => {
        const loadCourse = async () => {
            if (!id) return;
            try {
                const data = await fetchCourseById(id);
                const courseData = data.course || data;
                setCourse(courseData);
                try { setAssessmentLink(await fetchCourseAssessment(id)); }
                catch (assessmentError) { console.error('Could not load course assessment:', assessmentError); }
                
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
                    console.error("Could not fetch completion status:", statusError);
                }
            } catch (error) {
                console.error("Error", error);
                alert("Failed to load training.");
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
            try { setAssessmentLink(await fetchCourseAssessment(id)); }
            catch (assessmentError) { console.error('Could not refresh course assessment:', assessmentError); }
            alert("Congratulations! Course marked as completed.");
        } catch (error) {
            console.error("Error marking complete:", error);
            alert("Failed to mark course as complete. Please try again.");
        } finally {
            setIsCompleting(false);
        }
    };

    const handleGenerateAssessment = async () => {
        if (!id || !course) return;
        if (!Number.isInteger(questionCount) || questionCount < 1 || questionCount > 30 ||
            !Number.isInteger(passingPercentage) || passingPercentage < 1 || passingPercentage > 100 ||
            !Number.isInteger(maxAttempts) || maxAttempts < 2) {
            setGenerationError('Enter 1–30 questions, a passing percentage from 1–100, and at least 2 attempts.');
            return;
        }
        setIsGenerating(true);
        setGenerationError('');
        try {
            const draft = await generateCourseAssessment(id, {
                assessment_type: assessmentType, question_count: questionCount, difficulty_level: difficulty
            });
            navigate('/assessments/create', { state: { courseAssessmentDraft: {
                courseId: id, title: `${course.title} Assessment`,
                description: `Assessment for ${course.title}.`,
                assessment_type: assessmentType, difficulty_level: difficulty,
                category: course.department || 'training',
                passing_percentage: passingPercentage, max_attempts: maxAttempts,
                questions: draft.questions
            } } });
        } catch (error: unknown) {
            const message = error && typeof error === 'object' && 'response' in error
                ? (error as { response?: { data?: { message?: string; error?: string } } }).response?.data
                : null;
            setGenerationError(message?.message || message?.error || 'Assessment generation failed. Please try again.');
        } finally { setIsGenerating(false); }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="animate-spin rounded-full h-12 w-12 border-4 border-slate-200 border-t-blue-600"></div>
                    <p className="text-slate-500 font-medium">Loading course workspace...</p>
                </div>
            </div>
        );
    }

    if (!course) return null;

    // Find the full object for the active ID
    const activeContent = course.contents.find((c) => c.id === activeContentId);

    return (
        <div className="h-screen bg-slate-100 flex flex-col overflow-hidden font-sans">
            {/* TOP NAVBAR */}
            <div className="bg-slate-900 text-white px-6 py-4 shadow-md flex justify-between items-center z-20 shrink-0">
                <div className="flex items-center gap-5">
                    <button onClick={() => navigate(-1)} 
                        className="text-slate-400 hover:text-white flex items-center gap-2 text-sm font-medium transition-colors"
                    >
                        ← Back
                    </button>
                    <div className="h-6 w-px bg-slate-700"></div>
                    <span className="font-bold text-lg tracking-wide">{course.title}</span>
                </div>
                
                <div>
                    {isCompleted ? (
                        <div className="flex items-center gap-2 bg-emerald-500/20 text-emerald-400 px-4 py-2 rounded-lg font-bold border border-emerald-500/30 shadow-inner">
                            <span>✅</span> Course Completed
                        </div>
                    ) : (
                        <button 
                            onClick={handleCompleteCourse}
                            disabled={isCompleting}
                            className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-2 rounded-lg font-bold transition-all disabled:opacity-70 disabled:cursor-not-allowed shadow-md hover:shadow-lg flex items-center gap-2"
                        >
                            {isCompleting ? (
                                <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></span>
                            ) : (
                                <span>🏆</span>
                            )}
                            Mark as Complete
                        </button>
                    )}
                </div>
            </div>
            
            {/* MAIN LAYOUT (Flexbox side-by-side) */}
            <div className="flex flex-1 overflow-hidden relative">

                {/**Left Content display */}
                <div className="flex-1 flex flex-col overflow-hidden bg-slate-50">
                    {/* Media Viewer (Video, PDF, etc.) */}
                    <div className="flex-1 overflow-y-auto relative min-h-0">
                        <TrainingContentArea activeContent={activeContent} />
                    </div>
                    {/* Course Description Banner */}
                    {course.description && (
    <div className="bg-white border-t border-slate-200 px-8 py-5 shrink-0 shadow-sm z-10 max-h-64 overflow-y-auto overflow-x-hidden">
        <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Course Overview</h2>
        <div 
            className="text-slate-700 text-sm leading-relaxed w-full max-w-none break-words whitespace-normal [&>p]:mb-2 [&>p]:break-words [&>ul]:list-disc [&>ul]:pl-6 [&>ul]:mb-2 [&>ol]:list-decimal [&>ol]:pl-6 [&>ol]:mb-2 [&_strong]:font-bold [&_em]:italic [&_u]:underline"
            dangerouslySetInnerHTML={{ __html: decodeHTML(course.description) }}
        />
    </div>
)}
                    {assessmentLink && (assessmentLink.can_generate || assessmentLink.assessment) && (
                        <div className="bg-white border-t border-slate-200 px-8 py-3 flex items-center gap-3 text-sm">
                            {assessmentLink.can_generate && <button onClick={() => setShowGenerate(true)} className="bg-blue-600 text-white px-4 py-2 rounded-md font-medium">Generate Assessment</button>}
                            {assessmentLink.assessment && assessmentLink.can_take && <button onClick={() => navigate(`/assessments/${assessmentLink.assessment!.assessment_id}/take`)} className="bg-blue-600 text-white px-4 py-2 rounded-md font-medium">Take Assessment</button>}
                            {assessmentLink.assessment && !assessmentLink.can_take && <span className="text-slate-600">{assessmentLink.locked_reason}</span>}
                            {assessmentLink.assessment && assessmentLink.can_manage && <button onClick={() => navigate(`/assessments/edit/${assessmentLink.assessment!.assessment_id}`)} className="border border-slate-300 px-4 py-2 rounded-md font-medium text-slate-700">Edit Assessment</button>}
                        </div>
                    )}
                    
                    
                </div>
                {/* RIGHT: SIDEBAR NAVIGATION */}
                <div className="w-80 lg:w-[400px] shrink-0 bg-white border-l border-slate-200 shadow-2xl z-10 overflow-hidden flex flex-col">
                    <TrainingSidebar 
                        courseTitle={course.title}
                        contentMode={course.content_mode}
                        contents={course.contents}
                        activeId={activeContentId}
                        onSelectContent={setActiveContentId} 
                    />
                </div>
                
            </div>
            {showGenerate && <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Generate Assessment">
                <div className="bg-white rounded-lg border border-slate-200 w-full max-w-md p-5 space-y-4">
                    <h2 className="text-lg font-semibold text-slate-900">Generate Assessment</h2>
                    <label className="block text-sm">Assessment Type<select className="block w-full mt-1 border rounded-md p-2" value={assessmentType} onChange={e => setAssessmentType(e.target.value as typeof assessmentType)}><option value="mcq_single">Single Choice</option><option value="mcq_multiple">Multiple Choice</option><option value="subjective">Subjective</option></select></label>
                    <label className="block text-sm">Question Count<input className="block w-full mt-1 border rounded-md p-2" type="number" min="1" max="30" value={questionCount} onChange={e => setQuestionCount(Number(e.target.value))} /></label>
                    <label className="block text-sm">Difficulty<select className="block w-full mt-1 border rounded-md p-2" value={difficulty} onChange={e => setDifficulty(e.target.value as typeof difficulty)}><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select></label>
                    <label className="block text-sm">Passing Percentage<input className="block w-full mt-1 border rounded-md p-2" type="number" min="1" max="100" value={passingPercentage} onChange={e => setPassingPercentage(Number(e.target.value))} /></label>
                    <label className="block text-sm">Maximum Attempts<input className="block w-full mt-1 border rounded-md p-2" type="number" min="2" value={maxAttempts} onChange={e => setMaxAttempts(Number(e.target.value))} /></label>
                    {generationError && <p className="text-sm text-red-700">{generationError}</p>}
                    <div className="flex justify-end gap-2"><button disabled={isGenerating} onClick={() => setShowGenerate(false)} className="border border-slate-300 px-4 py-2 rounded-md">Cancel</button><button disabled={isGenerating} onClick={handleGenerateAssessment} className="bg-blue-600 text-white px-4 py-2 rounded-md disabled:opacity-50">{isGenerating ? 'Generating...' : 'Confirm'}</button></div>
                </div>
            </div>}
        </div>
    );
};

export default TrainingViewer;
