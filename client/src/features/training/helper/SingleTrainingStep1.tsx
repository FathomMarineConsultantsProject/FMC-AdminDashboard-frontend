// src/features/training/components/SingleTrainingStep1.tsx
import React, { useState } from 'react';
import { createTrainingOutline } from '../api';
import { CoursePayload } from '../types';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';

const departmentList = [ "All Departments","Navigation", "Deck", "Safety", "Engine", "Galley", "Shore", "Safety", "Environment", "Human", "Cyber Security", "General Induction", "Catering Galley", "Cargo"];

interface Props {
    onSuccess: (courseId: string, contentId: string, title: string, description: string, contentType: string) => void;
}
const quillModules = {
    toolbar: [
        // 1. Headers & Fonts
        [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
        [{ 'font': [] }],
        [{ 'size': ['small', false, 'large', 'huge'] }],

        // 2. Text Styling
        ['bold', 'italic', 'underline', 'strike'],        
        [{ 'color': [] }, { 'background': [] }],          
        [{ 'script': 'sub'}, { 'script': 'super' }],      

        // 3. Paragraph Formatting
        [{ 'align': [] }],
        [{ 'list': 'ordered'}, { 'list': 'bullet' }],
        [{ 'indent': '-1'}, { 'indent': '+1' }],          

        // 4. Clear Formatting
        ['clean']                                         
    ]
};
const SingleTrainingStep1: React.FC<Props> = ({ onSuccess }) => {
    const [isPosting, setIsPosting] = useState(false);
    const [formData, setFormData] = useState({
        // Overall Training Details
        title: '', 
        description: '', 
        department: '', 
        customDepartment:'',
        predefinedCourseTitle: '', 
        
        // Specific Media/File Details
        fileTitle: '',
        fileDescription: '',
        contentType: 'video_file',
        youtubeUrl: '' 
    });

    const isYoutube = formData.contentType === 'youtube';
    const isCustomDepartment = formData.department === 'Other';

    const handlePostDescription = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (isYoutube && !formData.youtubeUrl) {
            alert("Please enter a valid YouTube/URL link.");
            return;
        }

        if(isCustomDepartment && !formData.customDepartment.trim())
        {
            alert("Please enter a custom department name");
            return;
        }
        setIsPosting(true);
        
        try {
            const finalDepartment = isCustomDepartment ? formData.customDepartment: formData.department;
            const payload: CoursePayload = {
                title: formData.title, 
                description: formData.description, 
                department: finalDepartment,
                predefined_course_title: formData.predefinedCourseTitle || null, 
                content_mode: "single_training",
                contents: [{
                    // Use the specific file inputs here!
                    content_title: formData.fileTitle, 
                    content_description: formData.fileDescription,
                    content_type: formData.contentType, 
                    sort_order: 1,
                    // Send URL directly to backend if it's a youtube link
                    ...(isYoutube && { youtube_url: formData.youtubeUrl }) 
                }]
            };

            const response = await createTrainingOutline(payload);
            
            // Extract BOTH IDs cleanly using optional chaining
            const createdCourseId = response?.course?.id;
            const createdContentId = response?.course?.contents?.[0]?.id;
            
            if (createdCourseId && createdContentId) {
                // Success! Both IDs generated. Move to Step 2.
                onSuccess(createdCourseId, createdContentId, formData.fileTitle, formData.fileDescription, formData.contentType);

            } else if (createdCourseId) {
                // Warning: Course created, but contents array failed to generate.
                alert("Training framework created, but there was an issue loading the upload screen. Please edit it from the dashboard.");
                window.location.href = '/training';
            } else {
                // Error: Completely failed to create the course.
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
        <form onSubmit={handlePostDescription} className="space-y-6 animate-in fade-in bg-white p-6 rounded-xl border shadow-sm">
            
            {/* --- OVERALL TRAINING DETAILS --- */}
            <div className="space-y-4">
                <h3 className="font-bold text-lg text-slate-800 border-b pb-2">Training Information</h3>
                
                <div>
                    <label className="text-sm font-bold text-slate-700">Training Title</label>
                    <input className="w-full border border-slate-300 p-2.5 rounded-lg mt-1 outline-none focus:ring-2 focus:ring-blue-500" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} required />
                </div>
                
                <div>
    <label className="block text-sm font-semibold text-slate-700 mb-1">Overall Description</label>
    <ReactQuill 
        theme="snow"
        modules={quillModules}
        value={formData.description} 
        onChange={(content) => setFormData({...formData, description: content})} 
        className="bg-white rounded-lg mt-1"
    />
</div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label className="text-sm font-bold text-slate-700">Department</label>
                        <select className="w-full border border-slate-300 p-2.5 rounded-lg mt-1 bg-white outline-none focus:ring-2 focus:ring-blue-500" value={formData.department} onChange={e => setFormData({...formData, department: e.target.value})} required>
                            <option value="">Select Department</option>
                            {departmentList.map(d => <option key={d} value={d}>{d}</option>)}
                            <option value="Other">Other (Specify)</option>
                        </select>
                        {/**Conditionally render the text input if "Other" is selcted */}
                        {isCustomDepartment && (
                            <input
                                type='text'
                                placeholder='Enter custom department'
                                className="w-full border border-slate-300 p-2.5 rounded-lg mt-2 outline-none focus:ring-2 focus:ring-blue-500 animate-in fade-in slide-in-from-top-1"
                                value={formData.customDepartment}
                                onChange={e => setFormData({...formData, customDepartment: e.target.value})}
                                required={isCustomDepartment}
                            />
                        )}
                    </div>
                    <div>
                        <label className="text-sm font-bold text-slate-700">Series (Optional)</label>
                        <select className="w-full border border-slate-300 p-2.5 rounded-lg mt-1 bg-white outline-none focus:ring-2 focus:ring-blue-500" value={formData.predefinedCourseTitle} onChange={e => setFormData({...formData, predefinedCourseTitle: e.target.value})}>
                            <option value="">Standalone (No Series)</option>
                            <option value="Ship Board Operation Series">Ship Board Operation Series</option>
                            <option value="Dual Fuel Training">Dual Fuel Training</option>
                            <option value="Ship Safety Series">Ship Safety Series</option>
                            <option value="Personal Safety Series">Personal Safety Series</option>
                            <option value="Environmental Protection Series">Environmental Protection Series</option>
                            <option value="ISMS Series">ISMS Series</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* --- SPECIFIC MEDIA FILE DETAILS --- */}
            <div className="space-y-4 pt-4 border-t border-slate-200">
                <h3 className="font-bold text-lg text-slate-800 border-b pb-2">Media File Details</h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label className="text-sm font-bold text-slate-700">File Title</label>
                        <input 
                            className="w-full border border-slate-300 p-2.5 rounded-lg mt-1 outline-none focus:ring-2 focus:ring-blue-500" 
                            placeholder="e.g. Intro Video"
                            value={formData.fileTitle} 
                            onChange={e => setFormData({...formData, fileTitle: e.target.value})} 
                            required 
                        />
                    </div>
                    <div>
                        <label className="text-sm font-bold text-slate-700">Content Type</label>
                        <select className="w-full border border-slate-300 p-2.5 rounded-lg mt-1 bg-slate-50 outline-none focus:ring-2 focus:ring-blue-500" value={formData.contentType} onChange={e => setFormData({...formData, contentType: e.target.value})}>
                            <option value="video_file">🎬 Video File</option>
                            <option value="document">📄 Document / PDF</option>
                            <option value="ppt">📊 Presentation</option>
                            <option value="image">🖼️ Image</option>
                            <option value="youtube">🔗 YouTube / URL</option>
                        </select>
                    </div>
                </div>

                <div>
                    <label className="text-sm font-bold text-slate-700">File Description</label>
                    <textarea 
                        className="w-full border border-slate-300 p-2.5 rounded-lg mt-1 outline-none focus:ring-2 focus:ring-blue-500" 
                        placeholder="Briefly describe what this specific file contains..."
                        value={formData.fileDescription} 
                        onChange={e => setFormData({...formData, fileDescription: e.target.value})} 
                        rows={2} 
                        required 
                    />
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
            </div>

            <button type="submit" disabled={isPosting} className="w-full bg-slate-900 text-white py-3.5 rounded-xl font-bold hover:bg-black disabled:opacity-50 mt-6 shadow-md transition-colors">
                {isPosting ? "Saving..." : (isYoutube ? "Save & Complete Training ➔" : "Save & Continue to Upload ➔")}
            </button>
        </form>
    );
};

export default SingleTrainingStep1;