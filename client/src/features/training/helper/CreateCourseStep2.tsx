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

    const groupedContents = contents.reduce((acc, content) => {
        const match = content.content_title?.match(/\[(.*?)\]/);
        const moduleName = match ? match[1] : 'Course Module';

        if (!acc[moduleName]) acc[moduleName] = [];
        acc[moduleName].push(content);
        return acc;
    }, {} as Record<string, CreatedContent[]>);

    return (
        <div className="space-y-6 animate-in fade-in">
            <div className={`p-5 rounded-xl text-center border shadow-sm ${allComplete ? 'bg-green-50 border-green-200' : 'bg-blue-50 border-blue-200'}`}>
                <h3 className={`font-bold text-lg ${allComplete ? 'text-green-800' : 'text-blue-900'}`}>
                    {allComplete ? "All media attached!" : "Course Framework Created!"}
                </h3>
                <p className={`text-sm ${allComplete ? 'text-green-700' : 'text-blue-700'}`}>
                    {allComplete ? "You can now finish and return to the dashboard." : "Please attach the physical files for the remaining slots below."}
                </p>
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
                        const isUrlSlot = content.content_type === 'url' || content.content_type === 'youtube';

                        return (
                            <div key={content.id} className={`p-5 border rounded-xl shadow-sm space-y-3 ${status === 'success' ? 'bg-green-50 border-green-200' : 'bg-white'}`}>

                                <div className="flex justify-between items-start">
                                    <div className="pr-4">
                                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                                            Slot {slotIdx + 1} ({content.content_type?.replace('_', ' ')})
                                        </p>
                                        <h3 className="font-bold text-slate-800 text-lg mt-1">{content.content_title.replace(' - Pending Upload', '')}</h3>
                                    </div>

                                    {status === 'success' && <span className="text-green-700 font-bold bg-green-100 px-3 py-1 rounded text-xs shrink-0">{isUrlSlot ? '✅ Link Saved' : '✅ Uploaded'}</span>}
                                    {status === 'error' && <span className="text-red-600 font-bold bg-red-100 px-3 py-1 rounded text-xs shrink-0">❌ Failed</span>}
                                </div>

                                {isUrlSlot ? (
                                    // READ-ONLY DISPLAY FOR URLS
                                    <div className="mt-3 bg-white/50 p-3 rounded-lg border border-green-100">
                                        <p className="text-xs font-bold text-green-700 uppercase tracking-wider mb-1">Attached Link</p>
                                        <a href={content.youtube_url || undefined} target="_blank" rel="noreferrer" className="text-sm text-blue-600 hover:underline break-all">
                                            {content.youtube_url || "Link attached"}
                                        </a>
                                    </div>
                                ) : (
                                    // FILE UPLOADER FOR PHYSICAL FILES
                                    status !== 'success' && (
                                        <div className="pt-3 border-t border-slate-100">
                                            <div className="space-y-3">
                                                {selectedFile && (
                                                    <div className="flex justify-between items-center bg-slate-50 p-3 border rounded-lg text-sm text-slate-700 shadow-sm">
                                                        <div className="flex items-center gap-2 truncate pr-4 font-semibold">
                                                            <span className="text-lg">📄</span>
                                                            <span className="truncate">{selectedFile.name}</span>
                                                        </div>
                                                        <button
                                                            onClick={() => setSelectedFiles(prev => ({ ...prev, [content.id]: null }))}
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
                                                            onChange={e => setSelectedFiles(prev => ({ ...prev, [content.id]: e.target.files?.[0] || null }))}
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
                                                        className="bg-slate-900 text-white sm:w-48 py-2.5 rounded-lg font-bold text-sm disabled:opacity-50 hover:bg-slate-800 flex justify-center items-center shadow-sm"
                                                    >
                                                        {status === 'uploading' ? <span className="animate-pulse">Uploading...</span> : `Upload File`}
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
                className="w-full bg-green-600 text-white font-bold py-4 rounded-xl disabled:bg-slate-200 disabled:text-slate-400 mt-8 shadow-md transition-colors"
            >
                {allComplete ? "🎉 Finish & Return to Dashboard" : "Waiting for all uploads to complete..."}
            </button>
        </div>
    );
};

export default CreateCourseStep2;