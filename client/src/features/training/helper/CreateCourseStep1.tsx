// src/features/training/components/CreateCourseStep1.tsx
import React, { useState } from 'react';
import { createTrainingOutline } from '../api'; 
import { CreatedContent } from '../types';

const departmentList = ["All Departments", "Navigation", "Deck", "Engine", "Galley", "Shore"];

// Added url to the local UI state
interface UIFileSlot {
    contentType: 'video_file' | 'ppt' | 'image' | 'document' | 'youtube';
    url?: string; 
}

interface UIModule {
    moduleTitle: string;
    slots: UIFileSlot[];
}

interface Props {
    onSuccess: (contents: CreatedContent[]) => void;
}

const CreateCourseStep1: React.FC<Props> = ({ onSuccess }) => {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [courseData, setCourseData] = useState({ title: '', description: '', department: '', predefinedCourseTitle: '' });
    
    const [modules, setModules] = useState<UIModule[]>([
        { moduleTitle: '', slots: [{ contentType: 'video_file', url: '' }] }
    ]);

    const addModule = () => {
        setModules([...modules, { moduleTitle: '', slots: [{ contentType: 'video_file', url: '' }] }]);
    };
    const removeModule = (modIdx: number) => {
        setModules(modules.filter((_, i) => i !== modIdx));
    };
    const addSlotToModule = (modIdx: number) => {
        const updated = [...modules];
        updated[modIdx].slots.push({ contentType: 'video_file', url: '' });
        setModules(updated);
    };
    const removeSlotFromModule = (modIdx: number, slotIdx: number) => {
        const updated = [...modules];
        updated[modIdx].slots = updated[modIdx].slots.filter((_, i) => i !== slotIdx);
        setModules(updated);
    };

    const handleCreateOutline = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            let sortCounter = 1;
            const flatContents = modules.flatMap(mod => 
                mod.slots.map(slot => {
                    const isUrl = slot.contentType === 'youtube';
                    return {
                        content_title: `[${mod.moduleTitle}] - Pending Upload`,
                        content_description: "", 
                        content_type: slot.contentType,
                        sort_order: sortCounter++,
                        // Only attach youtube_url if it's a URL slot!
                        ...(isUrl && { youtube_url: slot.url })
                    };
                })
            );

            const payload = {
                title: courseData.title,
                description: courseData.description,
                department: courseData.department,
                predefined_course_title: courseData.predefinedCourseTitle || null,
                content_mode: 'course',
                contents: flatContents 
            };
            
            const res = await createTrainingOutline(payload);

            if (!res) throw new Error("No response received from the backend.");

            const createdContents = res.course?.contents || res.data?.course?.contents || [];
            onSuccess(createdContents); 
        } catch (error) {
            console.error("Framework Error:", error);
            alert("Failed to create course framework.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleCreateOutline} className="space-y-6 animate-in fade-in">
            {/* 1. COURSE DETAILS */}
            <div className="p-6 border border-slate-200 rounded-xl bg-white space-y-4 shadow-sm">
                <h2 className="font-bold text-lg border-b pb-2">Course Information</h2>
                <input className="border border-slate-300 p-2.5 w-full rounded-lg outline-none focus:ring-2 focus:ring-blue-500" placeholder="Course Title" value={courseData.title} onChange={e => setCourseData({...courseData, title: e.target.value})} required />
                <textarea className="border border-slate-300 p-2.5 w-full rounded-lg outline-none focus:ring-2 focus:ring-blue-500" placeholder="Course Description" value={courseData.description} onChange={e => setCourseData({...courseData, description: e.target.value})} rows={3} required />
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <select className="border border-slate-300 p-2.5 w-full rounded-lg bg-white outline-none focus:ring-2 focus:ring-blue-500" value={courseData.department} onChange={e => setCourseData({...courseData, department: e.target.value})} required>
                        <option value="">Select Department</option>
                        {departmentList.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                    <select className="border border-slate-300 p-2.5 w-full rounded-lg bg-white outline-none focus:ring-2 focus:ring-blue-500" value={courseData.predefinedCourseTitle} onChange={e => setCourseData({...courseData, predefinedCourseTitle: e.target.value})}>
                        <option value="">Select Predefined Course Title (optional)</option>
                        <option value="Ship Board Operation Series">Ship Board Operation Series</option>
                        <option value="Dual Fuel Training">Dual Fuel Training</option>
                        <option value="Ship Safety Series">Ship Safety Series</option>
                        <option value="Personal Safety Series">Personal Safety Series</option>
                        <option value="Environmental Protection Series">Environmental Protection Series</option>
                        <option value="ISMS Series">ISMS Series</option>
                    </select>
                </div>
            </div>

            {/* 2. NESTED MODULES BUILDER */}
            <div className="space-y-6">
                {modules.map((mod, modIdx) => (
                    <div key={modIdx} className="p-5 border-2 border-slate-200 rounded-xl bg-slate-50 space-y-4 relative shadow-sm">
                        {modules.length > 1 && <button type="button" onClick={() => removeModule(modIdx)} className="absolute top-4 right-4 text-red-500 font-bold hover:underline text-sm">✕ Remove Module</button>}
                        
                        <h3 className="font-bold text-slate-800 text-lg">Module {modIdx + 1}</h3>
                        <input className="border border-slate-300 p-2.5 w-full rounded-lg outline-none focus:ring-2 focus:ring-blue-500" placeholder="Module Title (e.g. Navigation Basics)" value={mod.moduleTitle} onChange={e => {
                            const updated = [...modules]; updated[modIdx].moduleTitle = e.target.value; setModules(updated);
                        }} required />

                        <div className="space-y-3 pt-3 pl-4 border-l-4 border-blue-200">
                            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Content Slots</h4>
                            
                            {mod.slots.map((slot, slotIdx) => (
                                <div key={slotIdx} className="bg-white p-4 rounded-lg border border-slate-200 relative flex flex-col gap-3">
                                    {mod.slots.length > 1 && <button type="button" onClick={() => removeSlotFromModule(modIdx, slotIdx)} className="absolute top-2 right-2 text-slate-400 hover:text-red-500 font-bold px-2">✕</button>}
                                    
                                    <select className="border border-slate-300 p-2.5 rounded-lg bg-slate-50 text-sm font-semibold w-full md:w-1/2 outline-none focus:ring-2 focus:ring-blue-500" value={slot.contentType} onChange={e => {
                                        const updated = [...modules]; 
                                        updated[modIdx].slots[slotIdx].contentType = e.target.value as UIFileSlot['contentType'];
                                        setModules(updated);
                                    }}>
                                        <option value="video_file">🎬 Video File</option>
                                        <option value="document">📄 PDF/Document</option>
                                        <option value="ppt">📊 Presentation</option>
                                        <option value="image">🖼️ Image</option>
                                        <option value="youtube">🔗 YouTube / URL</option>
                                    </select>

                                    {/* DYNAMIC URL INPUT */}
                                    {slot.contentType === 'youtube' && (
                                        <div className="relative mt-1 w-full">
                                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">🔗</span>
                                            <input 
                                                type="url" 
                                                placeholder="Paste video link here (e.g., https://youtube.com/...)" 
                                                className="w-full border border-slate-300 p-2.5 pl-10 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500"
                                                value={slot.url || ''}
                                                onChange={e => {
                                                    const updated = [...modules]; 
                                                    updated[modIdx].slots[slotIdx].url = e.target.value; 
                                                    setModules(updated);
                                                }}
                                                required
                                            />
                                        </div>
                                    )}
                                </div>
                            ))}
                            
                            <button type="button" onClick={() => addSlotToModule(modIdx)} className="text-sm font-bold text-blue-600 hover:underline mt-2 inline-block">
                                + Add another slot to Module {modIdx + 1}
                            </button>
                        </div>
                    </div>
                ))}

                <button type="button" onClick={addModule} className="w-full py-4 border-2 border-dashed border-slate-300 text-slate-600 font-bold rounded-xl hover:bg-slate-100 transition-colors">
                    + Create New Module
                </button>
            </div>

            <button type="submit" disabled={isSubmitting} className="w-full bg-slate-900 text-white font-bold py-4 rounded-xl disabled:opacity-50 hover:bg-black transition-colors shadow-md">
                {isSubmitting ? "Generating Database Records..." : "Next: Upload Physical Files ➔"}
            </button>
        </form>
    );
};

export default CreateCourseStep1;