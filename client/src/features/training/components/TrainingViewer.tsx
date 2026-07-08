import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchCourseById, markCourseCompletionStatus , getCourseCompletionStatus } from '../api';
import TrainingSidebar from '../helper/TrainingSidebar';
import TrainingContentArea from '../helper/TrainingContentArea';
import { RawBackendContent } from '../types';

interface ViewerCourseData {
    id: string;
    title: string;
    description:string;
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

    useEffect(() => {
        const loadCourse = async () => {
            if (!id) return;
            try {
                const data = await fetchCourseById(id);
                const courseData = data.course || data;
                setCourse(courseData);
                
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
            alert("Congratulations! Course marked as completed.");
        } catch (error) {
            console.error("Error marking complete:", error);
            alert("Failed to mark course as complete. Please try again.");
        } finally {
            setIsCompleting(false);
        }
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
                        <div className="bg-white border-t border-slate-200 px-8 py-5 shrink-0 shadow-sm z-10 max-h-64 overflow-y-auto">
                            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Course Overview</h2>
                            <div 
                                className="text-slate-700 text-sm leading-relaxed max-w-4xl [&>p]:mb-2 [&>ul]:list-disc [&>ul]:pl-6 [&>ul]:mb-2 [&>ol]:list-decimal [&>ol]:pl-6 [&>ol]:mb-2 [&_strong]:font-bold [&_em]:italic [&_u]:underline"
                                dangerouslySetInnerHTML={{ __html: decodeHTML(course.description) }}
                            />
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
        </div>
    );
};

export default TrainingViewer;