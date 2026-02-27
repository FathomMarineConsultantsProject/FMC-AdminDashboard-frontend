// src/features/training/pages/CreateCourseForm.tsx
import React, { useState } from 'react';

    interface CourseModule{
        id: string;
        title: string;
        description: string;
        contentType: string;
        file: File | null;
    };

const CreateCourseForm = () => {
    const [courseForm, setCourseForm] = useState({
        title: '',
        description: '',
        department: '',
        predefinedCourse: ''
    });
    //Course module file type
    

    const [modules, setModules] = useState<CourseModule[]>([
        { id: crypto.randomUUID(), title: '', description: '', contentType: '', file:null }
    ]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setCourseForm(prev => ({ ...prev, [name]: value }));
    };
    //Module fiile uploads
    const handleModuleFileChange = (id: string, e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files && e.target.files.length > 0 ? e.target.files[0] : null;
        setModules(prev => prev.map(mod => 
            mod.id === id ? { ...mod, file: file } : mod
        ));
    };

    const handleModuleChange = (id: string, field: string, value: string) => {
        setModules(prev => prev.map(mod => 
            mod.id === id ? { ...mod, [field]: value } : mod
        ));
    };

    const addModule = () => {
        setModules(prev => [
            ...prev, 
            { id: crypto.randomUUID(), title: '', description: '', contentType: '' , file: null }
        ]);
    };

    const removeModule = (id: string) => {
        setModules(prev => prev.filter(mod => mod.id !== id));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const payload = { ...courseForm, modules };
        console.log("Submitting Course:", payload);

        //Log files to verify they are attached
        modules.forEach((mod, index)=>{
            console.log(`Module ${index + 1} Attached File:`, mod.file?.name || "No file");
        });
       // alert("Course Created Successfully! (Check console)");
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-5 animate-in fade-in">
            {/* Course Title */}
            <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Course Title</label>
                <input 
                    type="text" 
                    name="title"
                    placeholder="Enter course title"
                    value={courseForm.title}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm"
                    required
                />
            </div>

            {/* Course Description */}
            <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Course Description</label>
                <textarea 
                    name="description"
                    placeholder="Enter course description"
                    value={courseForm.description}
                    onChange={handleChange}
                    rows={3}
                    className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none transition-all resize-y text-sm"
                />
            </div>

            {/* Department */}
            <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Select Department</label>
                <select 
                    name="department" 
                    value={courseForm.department} 
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none bg-white text-sm"
                    required
                >
                    <option value="" disabled>Select Department</option>
                    <option value="Navigation">Navigation</option>
                    <option value="Deck">Deck</option>
                    <option value="Engine">Engine</option>
                    <option value="Galley">Galley</option>
                    <option value="Shore">Shore</option>
                    <option value="Others">Others</option>
                </select>
            </div>

            {/* Predefined Course Title */}
            <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Select Predefined Course Title (Optional)</label>
                <select 
                    name="predefinedCourse" 
                    value={courseForm.predefinedCourse} 
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none bg-white text-sm"
                >
                    <option value="">Select Predefined Course Title</option>
                    <option value="Dual Fuel Training">Dual Fuel Training</option>
                    <option value="Ship Board Operation Series">Ship Board Operation Series</option>
                    <option value="Ship Safety Series">Ship Safety Series</option>
                    <option value="Personal Safety Series">Personal Safety Series</option>
                    <option value="Environment Protection Series">Environment Protection Series</option>
                    <option value="ISMS Series">ISMS Series</option>
                </select>
            </div>

            {/* Course Modules Section */}
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-5 mt-6 space-y-4">
                <h3 className="font-bold text-slate-800 flex items-center gap-2 border-b border-slate-200 pb-3">
                    <span>📋</span> Course Modules
                </h3>

                <div className="space-y-4">
                    {modules.map((module, index) => (
                        <div key={module.id} className="bg-white border border-slate-200 rounded-lg p-5 space-y-4 relative group">
                            {/* Module Header */}
                            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                                <span className="text-sm font-bold text-slate-900">Module {index + 1}</span>
                                {modules.length > 1 && (
                                    <button 
                                        type="button"
                                        onClick={() => removeModule(module.id)}
                                        className="text-xs text-red-500 hover:text-red-700 font-semibold flex items-center gap-1"
                                    >
                                        <span>🗑️</span> Remove
                                    </button>
                                )}
                            </div>

                            {/* Module Title */}
                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Module Title</label>
                                <input 
                                    type="text" 
                                    placeholder="Enter module title"
                                    value={module.title}
                                    onChange={(e) => handleModuleChange(module.id, 'title', e.target.value)}
                                    className="w-full px-3 py-2 rounded-md border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                                    required
                                />
                            </div>

                            {/* Module Description */}
                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Module Description</label>
                                <textarea 
                                    placeholder="Enter module description"
                                    value={module.description}
                                    onChange={(e) => handleModuleChange(module.id, 'description', e.target.value)}
                                    rows={2}
                                    className="w-full px-3 py-2 rounded-md border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none resize-y text-sm"
                                />
                            </div>

                            {/* Module Content Type */}
                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Select Content Type</label>
                                <select 
                                    value={module.contentType}
                                    onChange={(e) => handleModuleChange(module.id, 'contentType', e.target.value)}
                                    className="w-full px-3 py-2 rounded-md border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none bg-white text-sm"
                                    required
                                >
                                    <option value="" disabled>Select Content Type</option>
                                    <option value="Youtube Video">Youtube Video</option>
                                    <option value="Document">Document</option>
                                    <option value="Video File">Video File</option>
                                </select>
                            </div>
                            {/**Upload file input for module */}
                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Upload Module File</label>
                                <input 
                                    type="file" 
                                    onChange={(e) => handleModuleFileChange(module.id, e)}
                                    accept=".pdf,.doc,.docx,.ppt,.pptx,audio/*,video/*"
                                    className="w-full text-sm text-slate-500 border border-slate-300 rounded-md bg-white
                                        file:mr-4 file:py-2 file:px-4
                                        file:rounded-l-md file:border-0
                                        file:text-sm file:font-semibold
                                        file:bg-slate-100 file:text-slate-700
                                        hover:file:bg-slate-200 cursor-pointer transition-all"
                                />
                            </div>
                        </div>
                    ))}
                </div>

                <button 
                    type="button"
                    onClick={addModule}
                    className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-md text-sm font-semibold shadow-sm transition-colors flex items-center gap-1 mt-2"
                >
                    + Add Module
                </button>
            </div>

            <div className="pt-4">
                <button 
                    type="submit"
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg font-semibold shadow-sm transition-all flex items-center gap-2 text-sm"
                >
                    🎓 Create Course
                </button>
            </div>
        </form>
    );
};

export default CreateCourseForm;