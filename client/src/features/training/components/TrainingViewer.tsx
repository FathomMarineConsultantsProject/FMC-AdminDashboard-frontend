// src/features/training/pages/TrainingViewer.tsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchCourseById } from '../api';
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