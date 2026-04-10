// src/features/training/components/SingleTrainingStep1.tsx
import React, { useState } from 'react';
import { createTrainingOutline } from '../api';
import { CoursePayload } from '../types';

const departmentList = ["Navigation", "Deck", "Engine", "Galley", "Shore", "All Departments"];

interface Props {
    onSuccess: (courseId: string, contentId: string, title: string, contentType: string) => void;
}

const SingleTrainingStep1: React.FC<Props> = ({ onSuccess }) => {
    const [isPosting, setIsPosting] = useState(false);
    const [formData, setFormData] = useState({
        title: '', 
        description: '', 
        department: '', 
        predefinedCourseTitle: '', 
        contentType: 'video_file',
        youtubeUrl: '' // State to hold the URL
    });

    const isYoutube = formData.contentType === 'youtube';

    const handlePostDescription = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (isYoutube && !formData.youtubeUrl) {
            alert("Please enter a valid YouTube/URL link.");
            return;
        }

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
                    sort_order: 1,
                    // Send URL directly to backend if it's a youtube link!
                    ...(isYoutube && { youtube_url: formData.youtubeUrl }) 
                }]
            };

            const response = await createTrainingOutline(payload);
            
            // Extract BOTH IDs cleanly using optional chaining
            const createdCourseId = response?.course?.id;
            const createdContentId = response?.course?.contents?.[0]?.id;
            
            if (createdCourseId && createdContentId) {
                //  Success! Both IDs generated. Move to Step 2.
                onSuccess(createdCourseId, createdContentId, formData.title, formData.contentType);
            } else if (createdCourseId) {
                //  Warning: Course created, but contents array failed to generate.
                alert("Training framework created, but there was an issue loading the upload screen. Please edit it from the dashboard.");
                window.location.href = '/training';
            } else {
                //  Error: Completely failed to create the course.
                throw new Error("Missing IDs from backend response");
            }
        } catch (error) {
            console.error("Error", error);
            alert("Error creating training outline. Please check your connection.");
        } finally {
            setIsPosting(false);
        }
    };

    return (
        <form onSubmit={handlePostDescription} className="space-y-4 animate-in fade-in bg-white p-6 rounded-xl border shadow-sm">
            <div>
                <label className="text-sm font-bold text-slate-700">Training Title</label>
                <input className="w-full border border-slate-300 p-2.5 rounded-lg mt-1 outline-none focus:ring-2 focus:ring-blue-500" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} required />
            </div>
            
            <div>
                <label className="text-sm font-bold text-slate-700">Description</label>
                <textarea className="w-full border border-slate-300 p-2.5 rounded-lg mt-1 outline-none focus:ring-2 focus:ring-blue-500" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} rows={3} required />
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label className="text-sm font-bold text-slate-700">Department</label>
                    <select className="w-full border border-slate-300 p-2.5 rounded-lg mt-1 bg-white outline-none focus:ring-2 focus:ring-blue-500" value={formData.department} onChange={e => setFormData({...formData, department: e.target.value})} required>
                        <option value="">Select Department</option>
                        {departmentList.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                </div>
                <div>
                    <label className="text-sm font-bold text-slate-700">Content Type</label>
                    <select className="w-full border border-slate-300 p-2.5 rounded-lg mt-1 bg-white outline-none focus:ring-2 focus:ring-blue-500" value={formData.contentType} onChange={e => setFormData({...formData, contentType: e.target.value})}>
                        <option value="video_file">🎬 Video File</option>
                        <option value="document">📄 Document / PDF</option>
                        <option value="ppt">📊 Presentation</option>
                        <option value="image">🖼️ Image</option>
                        <option value="youtube">🔗 YouTube / URL</option>
                    </select>
                </div>
            </div>

            {/* DYNAMIC URL INPUT */}
            {isYoutube && (
                <div className="pt-2">
                    <label className="text-sm font-bold text-slate-700">Video Link / URL</label>
                    <div className="relative mt-1">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">🔗</span>
                        <input 
                            type="url" 
                            placeholder="https://www.youtube.com/watch?v=..."
                            className="w-full border border-slate-300 p-2.5 pl-10 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" 
                            value={formData.youtubeUrl} 
                            onChange={e => setFormData({...formData, youtubeUrl: e.target.value})} 
                            required={isYoutube} 
                        />
                    </div>
                </div>
            )}

            <button type="submit" disabled={isPosting} className="w-full bg-slate-900 text-white py-3.5 rounded-xl font-bold hover:bg-black disabled:opacity-50 mt-4 shadow-md transition-colors">
                {isPosting ? "Saving..." : (isYoutube ? "Save & Complete Training ➔" : "Save & Continue to Upload ➔")}
            </button>
        </form>
    );
};

export default SingleTrainingStep1;