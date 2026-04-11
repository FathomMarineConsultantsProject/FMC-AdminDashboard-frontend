// src/features/training/components/CreateCourseStep2.tsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { uploadCourseMedia } from '../api';
import { CreatedContent } from '../types';

interface Props {
    contents: CreatedContent[];
}

const CreateCourseStep2: React.FC<Props> = ({ contents }) => {
    const navigate = useNavigate();

    // Automatically mark URL slots as "success" since they saved in Step 1
    const [uploadStatuses, setUploadStatuses] = useState<Record<string, 'pending' | 'uploading' | 'success' | 'error'>>(
        contents.reduce((acc, content) => {
            const isUrl = content.content_type === 'url' || content.content_type === 'youtube';
            acc[content.id] = isUrl ? 'success' : 'pending';
            return acc;
        }, {} as Record<string, 'pending' | 'uploading' | 'success' | 'error'>)
    );

    const [selectedFiles, setSelectedFiles] = useState<Record<string, File | null>>({});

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

    const getAcceptedFileTypes = (type: string) => {
        if (type === 'video_file') return "video/mp4,video/mkv,video/webm";
        if (type === 'ppt') return ".ppt,.pptx";
        if (type === 'image') return "image/jpeg,image/png,image/gif";
        return ".pdf,.doc,.docx";
    };

    const allComplete = contents.length > 0 && contents.every(content => uploadStatuses[content.id] === 'success');

    // Group contents by their Module Name (or fallback to "Training Media" for Single Trainings)
    const groupedContents = contents.reduce((acc, content) => {
        const match = content.content_title?.match(/\[(.*?)\]/);
        const moduleName = match ? match[1] : 'Training Media';

        if (!acc[moduleName]) acc[moduleName] = [];
        acc[moduleName].push(content);
        return acc;
    }, {} as Record<string, CreatedContent[]>);

    return (
        <div className="space-y-6 animate-in fade-in pb-10">
            <div className={`p-5 rounded-xl text-center border shadow-sm ${allComplete ? 'bg-green-50 border-green-200' : 'bg-blue-50 border-blue-200'}`}>
                <h3 className={`font-bold text-lg ${allComplete ? 'text-green-800' : 'text-blue-900'}`}>
                    {allComplete ? "🎉 All media attached!" : "Framework Created Successfully!"}
                </h3>
                <p className={`text-sm mt-1 ${allComplete ? 'text-green-700' : 'text-blue-700'}`}>
                    {allComplete ? "You can now finish and return to the dashboard." : "Please attach the exact files for the remaining slots below."}
                </p>
            </div>

            {Object.entries(groupedContents).map(([moduleName, moduleContents], modIdx) => (
                <div key={moduleName} className="p-6 border-2 border-slate-200 rounded-2xl bg-slate-50 shadow-sm space-y-5">

                    {/* MODULE HEADER */}
                    <div className="border-b-2 border-slate-200 pb-3 mb-2">
                        {moduleName !== 'Training Media' && (
                            <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">Module {modIdx + 1}</span>
                        )}
                        <h2 className="font-bold text-2xl text-slate-800">{moduleName}</h2>
                    </div>

                    {moduleContents.map((content, slotIdx) => {
                        const status = uploadStatuses[content.id];
                        const selectedFile = selectedFiles[content.id];
                        const isUrlSlot = content.content_type === 'url' || content.content_type === 'youtube';

                        // Strip the "[Module Name] - " prefix so we just show the clean file name
                        const cleanTitle = content.content_title?.replace(/^\[.*?\]\s*-\s*/, '') || "Untitled Slot";

                        return (
                            <div key={content.id} className={`p-5 border rounded-xl shadow-sm space-y-4 transition-colors ${status === 'success' ? 'bg-green-50/50 border-green-200' : 'bg-white border-slate-200'}`}>

                                {/* SLOT CONTEXT HEADER: Shows Title & Description */}
                                <div className="flex justify-between items-start gap-4">
                                    <div className="flex-1">
                                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                                            Slot {slotIdx + 1} &nbsp;•&nbsp; {content.content_type?.replace('_', ' ')}
                                        </p>
                                        <h3 className="font-bold text-slate-800 text-lg leading-tight">{cleanTitle}</h3>
                                        
                                        {/* Show Description if it exists */}
                                        {content.content_description && (
                                            <p className="text-sm text-slate-600 mt-2 bg-slate-50 p-3 rounded-lg border border-slate-100 leading-relaxed">
                                                {content.content_description}
                                            </p>
                                        )}
                                    </div>

                                    {/* STATUS BADGE */}
                                    <div className="shrink-0 mt-1">
                                        {status === 'success' && <span className="text-green-700 font-bold bg-green-100 border border-green-200 px-3 py-1.5 rounded-lg text-xs shadow-sm">{isUrlSlot ? '✅ Link Saved' : '✅ Uploaded'}</span>}
                                        {status === 'error' && <span className="text-red-600 font-bold bg-red-100 border border-red-200 px-3 py-1.5 rounded-lg text-xs shadow-sm">❌ Failed</span>}
                                    </div>
                                </div>

                                {/* UPLOAD CONTROLS */}
                                {isUrlSlot ? (
                                    // READ-ONLY DISPLAY FOR URLS
                                    <div className="bg-white/60 p-3 rounded-lg border border-green-100 mt-2">
                                        <p className="text-xs font-bold text-green-700 uppercase tracking-wider mb-1">Attached YouTube Link</p>
                                        <a href={content.youtube_url || undefined} target="_blank" rel="noreferrer" className="text-sm text-blue-600 hover:underline font-medium break-all flex items-center gap-2">
                                            <span>🔗</span> {content.youtube_url || "Link attached"}
                                        </a>
                                    </div>
                                ) : (
                                    // FILE UPLOADER FOR PHYSICAL FILES
                                    status !== 'success' && (
                                        <div className="pt-3 border-t border-slate-100 mt-2">
                                            <div className="space-y-3">
                                                {selectedFile && (
                                                    <div className="flex justify-between items-center bg-slate-50 p-3 border rounded-lg text-sm text-slate-700 shadow-sm">
                                                        <div className="flex items-center gap-2 truncate pr-4 font-semibold">
                                                            <span className="text-lg">📄</span>
                                                            <span className="truncate">{selectedFile.name}</span>
                                                        </div>
                                                        <button
                                                            onClick={() => setSelectedFiles(prev => ({ ...prev, [content.id]: null }))}
                                                            className="text-slate-400 hover:text-red-500 font-bold px-2 transition-colors text-lg"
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
                                                            onChange={e => setSelectedFiles(prev => ({ ...prev, [content.id]: e.target.files?.[0] || null }))}
                                                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                                                            disabled={status === 'uploading'}
                                                        />
                                                        <div className={`border-2 border-dashed py-3 rounded-lg text-center font-bold text-sm transition-colors ${selectedFile ? 'border-slate-300 bg-slate-100 text-slate-500' : 'border-blue-300 bg-blue-50 text-blue-600 hover:bg-blue-100'}`}>
                                                            {selectedFile ? 'Change Selected File' : '+ Browse to Attach File'}
                                                        </div>
                                                    </div>

                                                    <button
                                                        onClick={() => handleFileUpload(content.course_id, content.id)}
                                                        disabled={status === 'uploading' || !selectedFile}
                                                        className="bg-slate-900 text-white sm:w-48 py-3 rounded-lg font-bold text-sm disabled:opacity-50 hover:bg-black flex justify-center items-center shadow-md transition-colors"
                                                    >
                                                        {status === 'uploading' ? <span className="animate-pulse">Uploading...</span> : `Upload File ➔`}
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    )
                                )}
                            </div>
                        );
                    })}
                </div>
            ))}

            <button
                onClick={() => navigate('/training')}
                disabled={!allComplete}
                className="w-full bg-green-600 text-white font-bold py-5 rounded-xl disabled:bg-slate-200 disabled:text-slate-400 mt-8 shadow-lg transition-all text-lg"
            >
                {allComplete ? "🎉 Finish & Return to Dashboard" : "Waiting for all uploads to complete..."}
            </button>
        </div>
    );
};

export default CreateCourseStep2;