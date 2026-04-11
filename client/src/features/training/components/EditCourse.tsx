import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchCourseById } from '../api';
import EditCourseForm from '../helper/EditCourseForm'; // Imports the form below!
import { CreatedContent } from '../types';

interface EditInitialData {
    id: string;
    content_mode: string;
    title: string;
    description: string;
    department: string;
    predefined_course_title: string | null;
    contents: CreatedContent[];
}

const EditCourse = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    
    const [isLoading, setIsLoading] = useState(true);
    const [initialData, setInitialData] = useState<EditInitialData | null>(null);

    useEffect(() => {
        const loadCourse = async () => {
            if (!id) return;
            try {
                const data = await fetchCourseById(id);
                setInitialData(data.course || data); 
            } catch (error) {
                alert("Failed to load course data.");
                console.error("Error", error);
                navigate('/training');
            } finally {
                setIsLoading(false);
            }
        };
        loadCourse();
    }, [id, navigate]);

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 p-6 md:p-8">
            <div className="max-w-4xl mx-auto">
                <div className="flex items-center justify-between mb-6">
                    <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                        ✏️ Edit Training Content
                    </h1>
                    <button 
                        onClick={() => navigate(-1)}
                        className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
                    >
                        ← Cancel
                    </button>
                </div>

                {/* This renders the form and passes the data into it! */}
                {initialData && <EditCourseForm initialData={initialData} />}
            </div>
        </div>
    );
};

export default EditCourse;