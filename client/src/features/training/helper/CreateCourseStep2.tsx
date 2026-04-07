// src/features/training/components/CreateCourseStep2.tsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { uploadCourseMedia, saveContentUrl } from '../api'; 
import { CreatedContent } from '../types';

interface Props {
    contents: CreatedContent[]; 
}

const CreateCourseStep2: React.FC<Props> = ({ contents }) => {
    const navigate = useNavigate();
    
    const [uploadStatuses, setUploadStatuses] = useState<Record<string, 'pending' | 'uploading' | 'success' | 'error'>>(
        contents.reduce((acc, content) => ({ ...acc, [content.id]: 'pending' }), {})
    );
    
    const [selectedFiles, setSelectedFiles] = useState<Record<string, File | null>>({});
    const [enteredUrls, setEnteredUrls] = useState<Record<string, string>>({});

    const handleFileUpload = async (courseId: string, contentId: string) => {
        const fileToUpload = selectedFiles[contentId];
        if (!fileToUpload) return;

        setUploadStatuses(prev => ({ ...prev, [contentId]: 'uploading' }));
        try {
            await uploadCourseMedia(courseId, contentId, [fileToUpload]); 
            setUploadStatuses(prev => ({ ...prev, [contentId]: 'success' }));
        } catch {
            setUploadStatuses(prev => ({ ...prev, [contentId]: 'error' }));
        }
    };

    const handleUrlSave = async (courseId: string, contentId: string) => {
        const urlToSave = enteredUrls[contentId];
        if (!urlToSave) return;

        setUploadStatuses(prev => ({ ...prev, [contentId]: 'uploading' }));
        try {
            await saveContentUrl(courseId, contentId, urlToSave); 
            setUploadStatuses(prev => ({ ...prev, [contentId]: 'success' }));
        } catch {
            setUploadStatuses(prev => ({ ...prev, [contentId]: 'error' }));
        }
    };

    const getAcceptedFileTypes = (type: string) => {
        if (type === 'video_file') return "video/mp4,video/mkv,video/webm";
        if (type === 'ppt') return ".ppt,.pptx";
        if (type === 'image') return "image/jpeg,image/png,image/gif";
        return ".pdf,.doc,.docx";
    };

    const allComplete = contents.length > 0 && contents.every(content => uploadStatuses[content.id] === 'success');

    const groupedContents = contents.reduce((acc, content) => {
        const match = content.content_title?.match(/\[(.*?)\]/);
        const moduleName = match ? match[1] : 'Course Module';
        
        if (!acc[moduleName]) acc[moduleName] = [];
        acc[moduleName].push(content);
        return acc;
    }, {} as Record<string, CreatedContent[]>);

    return (
        <div className="space-y-6 animate-in fade-in">
            <div className="bg-blue-50 p-5 rounded-xl text-center border border-blue-200 shadow-sm">
                <h3 className="font-bold text-blue-900 text-lg">Course Framework Created!</h3>
                <p className="text-sm text-blue-700">Please attach the physical file or enter the URL for each slot below.</p>
            </div>

            {Object.entries(groupedContents).map(([moduleName, moduleContents], modIdx) => (
                <div key={moduleName} className="p-5 border-2 border-slate-200 rounded-xl bg-slate-50 shadow-sm space-y-4">
                    
                    <div className="border-b border-slate-200 pb-2 mb-4">
                        <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">Module {modIdx + 1}</span>
                        <h2 className="font-bold text-xl text-slate-800">{moduleName}</h2>
                    </div>

                    {moduleContents.map((content, slotIdx) => {
                        const status = uploadStatuses[content.id];
                        const selectedFile = selectedFiles[content.id]; 
                        const url = enteredUrls[content.id] || '';
                        const isUrlSlot = content.content_type === 'youtube' || content.content_type === 'url';

                        return (
                            <div key={content.id} className={`p-5 border rounded-xl shadow-sm space-y-3 ${status === 'success' ? 'bg-green-50 border-green-200' : 'bg-white'}`}>
                                
                                <div className="flex justify-between items-center">
                                    <div className="pr-4">
                                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                                            Slot {slotIdx + 1} ({content.content_type?.replace('_', ' ')})
                                        </p>
                                    </div>
                                    
                                    {status === 'success' && <span className="text-green-700 font-bold bg-green-100 px-3 py-1 rounded text-xs shrink-0">✅ Saved</span>}
                                    {status === 'error' && <span className="text-red-600 font-bold bg-red-100 px-3 py-1 rounded text-xs shrink-0">❌ Failed</span>}
                                </div>

                                {status !== 'success' && (
                                    <div className="pt-2 border-t border-slate-100">
                                        
                                        {isUrlSlot ? (
                                            <div className="flex flex-col sm:flex-row gap-3">
                                                <div className="flex-1 relative">
                                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">🔗</span>
                                                    <input 
                                                        type="url" 
                                                        placeholder="https://www.youtube.com/watch?v=..."
                                                        value={url}
                                                        onChange={e => setEnteredUrls(prev => ({...prev, [content.id]: e.target.value}))}
                                                        disabled={status === 'uploading'}
                                                        className="w-full border border-slate-300 py-2.5 pl-9 pr-3 rounded-lg text-sm outline-none focus:border-blue-500"
                                                    />
                                                </div>
                                                <button 
                                                    onClick={() => handleUrlSave(content.course_id, content.id)} 
                                                    disabled={status === 'uploading' || !url} 
                                                    className="bg-slate-900 text-white sm:w-48 py-2.5 rounded-lg font-bold text-sm disabled:opacity-50 hover:bg-slate-800 flex justify-center items-center"
                                                >
                                                    {status === 'uploading' ? <span className="animate-pulse">Saving...</span> : `Save URL`}
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="space-y-3">
                                                {/* FIX: Comment is now safely inside the div! */}
                                                
                                                {selectedFile && (
                                                    <div className="flex justify-between items-center bg-slate-50 p-3 border rounded-lg text-sm text-slate-700 shadow-sm">
                                                        <div className="flex items-center gap-2 truncate pr-4 font-semibold">
                                                            <span className="text-lg">📄</span>
                                                            <span className="truncate">{selectedFile.name}</span>
                                                        </div>
                                                        <button 
                                                            onClick={() => setSelectedFiles(prev => ({...prev, [content.id]: null}))} 
                                                            className="text-slate-400 hover:text-red-500 font-bold px-2 transition-colors"
                                                            title="Remove file"
                                                        >
                                                            ✕
                                                        </button>
                                                    </div>
                                                )}

                                                <div className="flex flex-col sm:flex-row gap-3">
                                                    <div className="flex-1 relative">
                                                        <input 
                                                            type="file" 
                                                            accept={getAcceptedFileTypes(content.content_type)}
                                                            onChange={e => setSelectedFiles(prev => ({...prev, [content.id]: e.target.files?.[0] || null}))} 
                                                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed" 
                                                            disabled={status === 'uploading'}
                                                        />
                                                        <div className={`border-2 border-dashed py-2.5 rounded-lg text-center font-bold text-sm transition-colors ${selectedFile ? 'border-slate-300 bg-slate-100 text-slate-500' : 'border-blue-300 bg-blue-50 text-blue-600 hover:bg-blue-100'}`}>
                                                            {selectedFile ? 'Change File' : '+ Browse File'}
                                                        </div>
                                                    </div>

                                                    <button 
                                                        onClick={() => handleFileUpload(content.course_id, content.id)} 
                                                        disabled={status === 'uploading' || !selectedFile} 
                                                        className="bg-slate-900 text-white sm:w-48 py-2.5 rounded-lg font-bold text-sm disabled:opacity-50 hover:bg-slate-800 flex justify-center items-center"
                                                    >
                                                        {status === 'uploading' ? <span className="animate-pulse">Uploading...</span> : `Upload File`}
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            ))}

            <button 
                onClick={() => navigate('/training')} 
                disabled={!allComplete} 
                className="w-full bg-green-600 text-white font-bold py-4 rounded-xl disabled:bg-slate-200 disabled:text-slate-400 mt-8 shadow-md transition-colors"
            >
                {allComplete ? "🎉 Finish & Return to Dashboard" : "Waiting for all uploads to complete..."}
            </button>
        </div>
    );
};

export default CreateCourseStep2;