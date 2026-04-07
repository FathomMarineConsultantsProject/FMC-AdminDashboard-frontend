import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { fetchSingleTraining, updateSingleTraining } from '@/features/training/api';

const departmentList = ["Navigation", "Deck", "Engine", "Galley", "Shore", "Others"];

const EditTraining = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [formData, setFormData] = useState({
        title: '', description: '', department: '', courseTitle: '', platform: 'shore'
    });
    const [currentFileUrl, setCurrentFileUrl] = useState<string | null>(null);
    const [newFile, setNewFile] = useState<File | null>(null);

    useEffect(() => {
        const loadData = async () => {
            if (!id) return;
            try {
                const data = await fetchSingleTraining(id);
                setFormData({
                    title: data.title || '',
                    description: data.description || '',
                    department: data.department || '',
                    courseTitle: data.courseTitle || '',
                    platform: data.platform || 'shore'
                });
                setCurrentFileUrl(data.file_url || null);
            } catch (error) {
                console.error("Failed to load training", error);
            } finally {
                setIsLoading(false);
            }
        };
        loadData();
    }, [id]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!id) return;
        setIsSubmitting(true);
        try {
            await updateSingleTraining(id, formData, newFile);
            alert("Training updated successfully!");
            navigate('/training');
        } catch (error) {
            console.error(error);
            alert("Failed to update training.");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isLoading) return <div className="p-10 text-center">Loading Training...</div>;

    return (
        <div className="min-h-screen bg-slate-50 p-6 md:p-8">
            <div className="max-w-3xl mx-auto">
                <div className="flex items-center justify-between mb-6">
                    <h1 className="text-2xl font-bold text-slate-900">✏️ Edit Training</h1>
                    <button onClick={() => navigate(-1)} className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50">Cancel</button>
                </div>

                <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-5">
                    {/* Standard Text Fields */}
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1.5">Training Title</label>
                        <input type='text' value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full px-4 py-2.5 rounded-lg border focus:ring-2 focus:ring-blue-500 outline-none text-sm" required />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1.5">Description</label>
                        <textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} rows={3} className="w-full px-4 py-2.5 rounded-lg border focus:ring-2 focus:ring-blue-500 outline-none text-sm" required />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Department</label>
                            <select value={formData.department} onChange={e => setFormData({...formData, department: e.target.value})} className="w-full px-4 py-2.5 rounded-lg border focus:ring-2 focus:ring-blue-500 outline-none text-sm" required>
                                {departmentList.map(dpt => <option key={dpt} value={dpt.toLowerCase()}>{dpt}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Platform</label>
                            <select value={formData.platform} onChange={e => setFormData({...formData, platform: e.target.value})} className="w-full px-4 py-2.5 rounded-lg border outline-none text-sm">
                                <option value="video_file">Video File</option>
                                <option value="document">Document</option>
                                <option value="image">Image</option>
                                <option value="ppt">Presentation</option>
                                <option value="youtube">Video URL</option>
                            </select>
                        </div>
                    </div>

                    {/* FILE HANDLING SECTION */}
                    <div className="pt-4 border-t border-slate-100">
                        <label className="block text-sm font-semibold text-slate-700 mb-1.5">Training Material / File</label>
                        
                        {currentFileUrl && !newFile && (
                            <div className="mb-3 p-3 bg-blue-50 border border-blue-100 rounded-lg text-sm flex items-center justify-between">
                                <span className="text-blue-700 truncate pr-4">📄 Current File: Attached</span>
                                <a href={currentFileUrl} target="_blank" rel="noreferrer" className="text-blue-600 font-semibold hover:underline shrink-0">View File</a>
                            </div>
                        )}

                        <input 
                            type="file" 
                            onChange={(e) => setNewFile(e.target.files ? e.target.files[0] : null)} 
                            className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer" 
                        />
                        <p className="text-xs text-slate-500 mt-1">Select a new file only if you want to replace the current one.</p>
                    </div>

                    <button type="submit" disabled={isSubmitting} className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-bold transition-colors disabled:opacity-50">
                        {isSubmitting ? "Saving Changes..." : "Update Training"}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default EditTraining;