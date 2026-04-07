// src/features/training/components/EditCourseForm.tsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { updateCourseOutline } from '../api';
import { CoursePayload, CreatedContent } from '../types';

const departmentList = ["Navigation", "Deck", "Engine", "Galley", "Shore", "Others"];

interface Props {
    initialData: {
        id: string;
        content_mode: string; // Used to identify if it's a single training
        title: string;
        description: string;
        department: string;
        predefined_course_title: string | null;
        contents: CreatedContent[];
    };
}

const EditCourseForm: React.FC<Props> = ({ initialData }) => {
    const navigate = useNavigate();
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Identify if this is a Single Training
    const isSingleTraining = initialData.content_mode === 'single_training';

    // 1. Course Details State
    const [courseData, setCourseData] = useState({
        title: initialData.title || '',
        description: initialData.description || '',
        department: initialData.department || '',
        predefinedCourseTitle: initialData.predefined_course_title || ''
    });

    // 2. Content Slots State
    const [contents, setContents] = useState<CreatedContent[]>(initialData.contents || []);

    // --- HANDLERS ---
    const handleContentChange = (index: number, field: keyof CreatedContent, value: string) => {
        const updated = [...contents];
        updated[index] = { ...updated[index], [field]: value };
        setContents(updated);
    };

    const handleRemoveContent = (index: number) => {
        if (window.confirm("Are you sure you want to remove this slot? You cannot undo this once saved.")) {
            setContents(contents.filter((_, i) => i !== index));
        }
    };

    // NEW: Add an empty slot (Only available for Courses)
    const addContentSlot = () => {
        setContents([
            ...contents, 
            {
                id: '', // Empty ID tells the backend this is a NEW insert!
                course_id: initialData.id,
                content_title: '',
                content_description: '',
                content_type: 'video_file'
            }
        ]);
    };

    // --- SUBMISSION ---
    const handleSaveChanges = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            const payload: CoursePayload = {
                title: courseData.title,
                description: courseData.description,
                department: courseData.department,
                predefined_course_title: courseData.predefinedCourseTitle || null,
                content_mode: initialData.content_mode,
                
                // Map the slots and pass the ID if it exists!
                contents: contents.map((slot, index) => ({
                    id: slot.id || undefined, // CRITICAL: Pass the ID for existing slots
                    content_title: slot.content_title,
                    content_description: slot.content_description || '',
                    content_type: slot.content_type,
                    sort_order: index + 1
                })) 
            };

            await updateCourseOutline(initialData.id, payload);
            alert("✅ Training content updated successfully!");
            navigate('/training'); 
        } catch (error) {
            console.error(error);
            alert("Failed to update training content.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSaveChanges} className="space-y-6 animate-in fade-in">
            {/* --- COURSE / TRAINING DETAILS --- */}
            <div className="p-6 border border-slate-200 rounded-xl bg-white space-y-4 shadow-sm">
                <h2 className="font-bold text-lg border-b pb-2 text-slate-800">
                    {isSingleTraining ? "Training Information" : "Course Information"}
                </h2>
                
                <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Title</label>
                    <input className="border border-slate-300 p-2.5 w-full rounded-lg outline-none focus:ring-2 focus:ring-blue-500" value={courseData.title} onChange={e => setCourseData({...courseData, title: e.target.value})} required />
                </div>
                
                <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Description</label>
                    <textarea className="border border-slate-300 p-2.5 w-full rounded-lg outline-none focus:ring-2 focus:ring-blue-500" value={courseData.description} onChange={e => setCourseData({...courseData, description: e.target.value})} rows={3} required />
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1">Department</label>
                        <select className="border border-slate-300 p-2.5 w-full rounded-lg bg-white outline-none focus:ring-2 focus:ring-blue-500" value={courseData.department} onChange={e => setCourseData({...courseData, department: e.target.value})} required>
                            <option value="">Select Department</option>
                            {departmentList.map(d => <option key={d} value={d}>{d}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1">Series</label>
                        <select className="border border-slate-300 p-2.5 w-full rounded-lg bg-white outline-none focus:ring-2 focus:ring-blue-500" value={courseData.predefinedCourseTitle} onChange={e => setCourseData({...courseData, predefinedCourseTitle: e.target.value})}>
                            <option value="">Standalone (No Series)</option>
                            <option value="Ship Board Operation Series">Ship Board Operation Series</option>
                            <option value="Safety Series">Safety Series</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* --- CONTENT SLOTS --- */}
            <div className="p-6 border border-slate-200 rounded-xl bg-white space-y-5 shadow-sm">
                <h2 className="font-bold text-lg border-b pb-2 text-slate-800">
                    {isSingleTraining ? "Training Media Details" : "Course Modules & Content"}
                </h2>
                
                <div className="space-y-4">
                    {contents.map((slot, idx) => {
                        const isNew = !slot.id; // Check if this is a newly added slot
                        
                        return (
                            <div key={slot.id || idx} className={`p-4 border rounded-xl relative flex flex-col md:flex-row gap-4 ${isNew ? 'bg-blue-50 border-blue-200' : 'bg-slate-50 border-slate-200'}`}>
                                
                                {/* ONLY allow removal if it's NOT a single training */}
                                {!isSingleTraining && (
                                    <button type="button" onClick={() => handleRemoveContent(idx)} className="absolute top-2 right-2 md:relative md:top-0 md:right-0 text-slate-400 hover:text-red-500 font-bold px-2 shrink-0">
                                        ✕
                                    </button>
                                )}

                                <div className="shrink-0 pt-2">
                                    <span className={`${isNew ? 'bg-blue-200 text-blue-800' : 'bg-slate-200 text-slate-600'} font-bold px-2.5 py-1 rounded text-xs uppercase`}>
                                        {isSingleTraining ? "Media" : `Slot ${idx + 1}`} {isNew && "(New)"}
                                    </span>
                                </div>

                                <div className="flex-1 space-y-3">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <div>
                                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Title</label>
                                            <input className="border border-slate-300 p-2.5 w-full rounded-lg text-sm outline-none focus:border-blue-500" value={slot.content_title} onChange={e => handleContentChange(idx, 'content_title', e.target.value)} required />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Content Type</label>
                                            <select className="border border-slate-300 p-2.5 w-full rounded-lg bg-white text-sm outline-none focus:border-blue-500" value={slot.content_type} onChange={e => handleContentChange(idx, 'content_type', e.target.value)}>
                                                <option value="video_file">🎬 Video File</option>
                                                <option value="document">📄 PDF/Document</option>
                                                <option value="ppt">📊 Presentation</option>
                                                <option value="image">🖼️ Image</option>
                                                <option value="youtube">🔗 YouTube / URL</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Description</label>
                                        <textarea className="border border-slate-300 p-2 w-full rounded-lg text-sm outline-none focus:border-blue-500" value={slot.content_description || ''} onChange={e => handleContentChange(idx, 'content_description', e.target.value)} rows={1} />
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* NEW: ONLY render the Add button if it is a Multi-Module Course */}
                {!isSingleTraining && (
                    <button 
                        type="button" 
                        onClick={addContentSlot} 
                        className="w-full py-3.5 border-2 border-dashed border-slate-300 text-slate-600 font-bold rounded-xl hover:bg-slate-50 transition-colors mt-2"
                    >
                        + Add New Content Slot
                    </button>
                )}
            </div>

            <button type="submit" disabled={isSubmitting} className="w-full bg-blue-600 text-white font-bold py-4 rounded-xl disabled:opacity-50 hover:bg-blue-700 transition-colors shadow-md">
                {isSubmitting ? "Saving Changes..." : "💾 Save Changes"}
            </button>
        </form>
    );
};

export default EditCourseForm;