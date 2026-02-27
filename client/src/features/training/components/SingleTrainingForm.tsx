// src/features/training/pages/SingleTrainingForm.tsx
import React, { useState } from 'react';

const SingleTrainingForm = () => {
    const [singleForm, setSingleForm] = useState({
        title: '',
        description: '',
        department: '',
        courseTitle: '',
        platform: ''
    });
    const [selectedFile, setSelectedFile] = useState<File | null>(null);

    //handle file uploads
    const handleFileChange = (e:React.ChangeEvent<HTMLInputElement>)=>{
        if(e.target.files && e.target.files.length > 0)
        {
            setSelectedFile(e.target.files[0]);
        }
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setSingleForm(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        console.log("Submitting Single Training Data:", singleForm);
        console.log("Attached File:", selectedFile?.name || "No file attached");
        alert("Single Training Uploaded! (Check console for details)");
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-5 animate-in fade-in">
            {/* Training Title */}
            <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Training Title</label>
                <input 
                    type="text" 
                    name="title"
                    placeholder="Enter training title"
                    value={singleForm.title}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm"
                    required
                />
            </div>

            {/* Training Description */}
            <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Training Description</label>
                <textarea 
                    name="description"
                    placeholder="Enter training description"
                    value={singleForm.description}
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
                    value={singleForm.department} 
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

            {/* Course Title */}
            <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Select Course Title (Optional)</label>
                <select 
                    name="courseTitle" 
                    value={singleForm.courseTitle} 
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none bg-white text-sm"
                >
                    <option value="">Select Course Title(Optional)</option>
                    <option value="Dual Fuel Training">Dual Fuel Training</option>
                    <option value="Ship Board Operation Series">Ship Board Operation Series</option>
                    <option value="Ship Safety Series">Ship Safety Series</option>
                    <option value="Personal Safety Series">Personal Safety Series</option>
                    <option value="Environment Protection Series">Environment Protection Series</option>
                    <option value="ISMS Series">ISMS Series</option>
                </select>
            </div>

            {/* Platform */}
            <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Select Platform</label>
                <select 
                    name="platform" 
                    value={singleForm.platform} 
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none bg-white text-sm"
                    required
                >
                    <option value="" disabled>Select Platform</option>
                    <option value="YouTube">YouTube</option>
                    <option value="Document">Document</option>
                    <option value="Internal File">Internal File</option>
                </select>
            </div>
            {/**File Upload */}
            <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Upload File</label>
                <input 
                    type="file" 
                    onChange={handleFileChange}
                    // Accepts standard docs, presentations, audio, and video files
                    accept=".pdf,.doc,.docx,.ppt,.pptx,audio/*,video/*"
                    className="w-full text-sm text-slate-500 border border-slate-300 rounded-lg bg-white
                        file:mr-4 file:py-2.5 file:px-4
                        file:rounded-l-lg file:border-0
                        file:text-sm file:font-semibold
                        file:bg-slate-100 file:text-slate-700
                        hover:file:bg-slate-200 cursor-pointer transition-all"
                />
                <p className="mt-1.5 text-xs text-slate-500">Supported formats: PDF, DOCX, PPT, Audio, Video</p>
            </div>
            <div className="pt-2">
                <button 
                    type="submit"
                    className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2.5 rounded-lg font-semibold shadow-sm transition-all flex items-center gap-2 text-sm"
                >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                    Upload Training
                </button>
            </div>
        </form>
    );
};

export default SingleTrainingForm;