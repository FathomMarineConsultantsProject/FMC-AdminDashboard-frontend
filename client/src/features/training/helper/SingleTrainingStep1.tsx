// src/features/training/components/SingleTrainingStep1.tsx
import React, { useState } from 'react';
import { createTrainingOutline } from '../api';
import { CoursePayload } from '../types';

const departmentList = ["Navigation", "Deck", "Engine", "Galley", "Shore", "Others"];

interface Props {
    // Added courseId to the success callback
    onSuccess: (courseId: string, contentId: string, title: string, contentType: string) => void;
}

const SingleTrainingStep1: React.FC<Props> = ({ onSuccess }) => {
    const [isPosting, setIsPosting] = useState(false);
    const [formData, setFormData] = useState({
        title: '', description: '', department: '', predefinedCourseTitle: '', contentType: 'video_file'
    });

    const handlePostDescription = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsPosting(true);
        
        try {
            const payload: CoursePayload = {
                title: formData.title, 
                description: formData.description, 
                department: formData.department,
                predefined_course_title: formData.predefinedCourseTitle || null, 
                content_mode: "single_training",
                contents: [{
                    content_title: formData.title, 
                    content_description: formData.description,
                    content_type: formData.contentType, 
                    sort_order: 1
                }]
            };

            const response = await createTrainingOutline(payload);
            
            // Extract BOTH IDs from the backend response
            const createdCourseId = response.course?.id || response.data?.course?.id;
            const createdContentId = response.course?.contents?.[0]?.id || response.data?.course?.contents?.[0]?.id;
            
            if (createdCourseId && createdContentId) {
                // Pass both IDs up to the Parent
                onSuccess(createdCourseId, createdContentId, formData.title, formData.contentType);
            } else {
                throw new Error("Missing IDs from backend response");
            }
        } catch (error) {
            console.error("Error", error);
            alert("Error creating training outline.");
        } finally {
            setIsPosting(false);
        }
    };

    return (
        <form onSubmit={handlePostDescription} className="space-y-4 animate-in fade-in bg-white p-6 rounded-xl border shadow-sm">
            <div>
                <label className="text-sm font-bold text-slate-700">Training Title</label>
                <input className="w-full border p-2.5 rounded-lg mt-1 outline-none focus:ring-2 focus:ring-blue-500" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} required />
            </div>
            <div>
                <label className="text-sm font-bold text-slate-700">Description</label>
                <textarea className="w-full border p-2.5 rounded-lg mt-1 outline-none focus:ring-2 focus:ring-blue-500" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} rows={3} required />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label className="text-sm font-bold text-slate-700">Department</label>
                    <select className="w-full border p-2.5 rounded-lg mt-1 bg-white outline-none focus:ring-2 focus:ring-blue-500" value={formData.department} onChange={e => setFormData({...formData, department: e.target.value})} required>
                        <option value="">Select Department</option>
                        {departmentList.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                </div>
                <div>
                    <label className="text-sm font-bold text-slate-700">Content Type</label>
                    <select className="w-full border p-2.5 rounded-lg mt-1 bg-white outline-none focus:ring-2 focus:ring-blue-500" value={formData.contentType} onChange={e => setFormData({...formData, contentType: e.target.value})}>
                        <option value="video_file">🎬 Video File</option>
                        <option value="document">📄 Document / PDF</option>
                        <option value="ppt">📊 Presentation</option>
                        <option value="image">🖼️ Image</option>
                        <option value="youtube">🔗 YouTube / URL</option>
                    </select>
                </div>
            </div>
            <button type="submit" disabled={isPosting} className="w-full bg-slate-900 text-white py-3.5 rounded-xl font-bold hover:bg-black disabled:opacity-50 mt-4 shadow-md transition-colors">
                {isPosting ? "Creating..." : "Save & Continue ➔"}
            </button>
        </form>
    );
};

export default SingleTrainingStep1;