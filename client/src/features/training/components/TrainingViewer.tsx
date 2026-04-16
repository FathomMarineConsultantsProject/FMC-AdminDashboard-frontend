// src/features/training/pages/TrainingViewer.tsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchCourseById, markCourseCompletionStatus , getCourseCompletionStatus } from '../api';
import TrainingSidebar from '../helper/TrainingSidebar';
import TrainingContentArea from '../helper/TrainingContentArea';
import { RawBackendContent } from '../types';

interface ViewerCourseData {
    id: string;
    title: string;
    content_mode: string;
    contents: RawBackendContent[];
}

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
                    // Based on your Postman screenshot, the backend returns { completed: true }
                    if (statusRes && statusRes.completed) {
                        setIsCompleted(true);
                    }
                } catch (statusError) {
                    console.error("Could not fetch completion status:", statusError);
                    // We don't want to crash the whole page if just the status check fails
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
        return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>;
    }

    if (!course) return null;

    // Find the full object for the active ID
    const activeContent = course.contents.find((c) => c.id === activeContentId);

    return (
        <div className="h-screen bg-slate-100 flex flex-col overflow-hidden">
            {/* TOP NAVBAR */}
            <div className="bg-slate-900 text-white p-4 shadow-md flex justify-between items-center z-10 shrink-0">
                <div>
                    <button onClick={() => navigate(-1)} className="text-slate-400 hover:text-white mr-4 transition-colors">
                        ← Back
                    </button>
                    <span className="font-bold text-lg">{course.title}</span>
                </div>

                <div>
                    {isCompleted ? (
                        <div className="flex items-center gap-2 bg-emerald-500/20 text-emerald-400 px-4 py-2 rounded-lg font-bold border border-emerald-500/30">
                            <span>✅</span> Course Completed
                        </div>
                    ) : (
                        <button 
                            onClick={handleCompleteCourse}
                            disabled={isCompleting}
                            className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-2 rounded-lg font-bold transition-colors disabled:opacity-50 shadow-sm flex items-center gap-2"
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
            <div className="flex flex-1 overflow-hidden">
                <TrainingSidebar 
                    courseTitle={course.title}
                    contentMode={course.content_mode}
                    contents={course.contents}
                    activeId={activeContentId}
                    onSelectContent={setActiveContentId} // The parent hands down the state-changer!
                />
                
                <TrainingContentArea 
                    activeContent={activeContent} 
                />
            </div>
        </div>
    );
};

export default TrainingViewer;