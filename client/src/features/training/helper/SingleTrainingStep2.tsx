// src/features/training/components/SingleTrainingStep2.tsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { uploadCourseMedia, saveContentUrl } from '../api';

interface Props {
    courseId: string;   // Added
    contentId: string;
    title: string;
    contentType: string;
}

const SingleTrainingStep2: React.FC<Props> = ({ courseId, contentId, title, contentType }) => {
    const navigate = useNavigate();
    
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [url, setUrl] = useState('');
    const [isUploading, setIsUploading] = useState(false);

    const isUrlSlot = contentType === 'youtube' || contentType === 'url';

    const handleFinalSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (isUrlSlot && !url) return;
        if (!isUrlSlot && !selectedFile) return;

        setIsUploading(true);
        try {
            if (isUrlSlot) {
                await saveContentUrl(courseId, contentId, url);
            } else {
                // uploadCourseMedia expects an array of files, so we wrap the single file in brackets []
                await uploadCourseMedia(courseId, contentId, [selectedFile!]);
            }
            
            alert("Success! Training is live.");
            navigate('/training');
        } catch (error) {
            console.error("Upload error", error);
            alert("Upload failed. Please check the file size and try again.");
        } finally {
            setIsUploading(false);
        }
    };

    const getAcceptedFileTypes = () => {
        if (contentType === 'video_file') return "video/mp4,video/mkv,video/webm";
        if (contentType === 'ppt') return ".ppt,.pptx";
        if (contentType === 'image') return "image/jpeg,image/png,image/gif";
        return ".pdf,.doc,.docx";
    };

    return (
        <form onSubmit={handleFinalSubmit} className="space-y-6 animate-in fade-in">
            <div className="bg-blue-50 p-4 rounded-xl text-center border border-blue-100 shadow-sm">
                <h3 className="font-bold text-blue-900">Training Details Saved!</h3>
                <p className="text-sm text-blue-700">Please provide the media for <strong>"{title}"</strong>.</p>
            </div>

            {isUrlSlot ? (
                <div className="bg-white p-6 border rounded-xl shadow-sm space-y-4">
                    <label className="font-bold text-slate-700">Enter Link URL</label>
                    <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">🔗</span>
                        <input 
                            type="url" 
                            placeholder="https://www.youtube.com/watch?v=..."
                            value={url}
                            onChange={e => setUrl(e.target.value)}
                            disabled={isUploading}
                            className="w-full border border-slate-300 py-3 pl-10 pr-3 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                            required
                        />
                    </div>
                </div>
            ) : (
                <div className={`border-2 border-dashed rounded-xl p-8 text-center bg-white transition-colors ${selectedFile ? 'border-blue-400 bg-blue-50/50' : 'border-slate-300 hover:bg-slate-50'}`}>
                    <input 
                        type="file" 
                        id="file-input" 
                        className="hidden" 
                        accept={getAcceptedFileTypes()} 
                        onChange={e => setSelectedFile(e.target.files?.[0] || null)} 
                        disabled={isUploading}
                    />
                    <label htmlFor="file-input" className={`block ${isUploading ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}>
                        <div className="text-4xl mb-3">📁</div>
                        <div className="font-bold text-slate-700 text-lg">
                            {selectedFile ? selectedFile.name : "Click here to browse files"}
                        </div>
                        {!selectedFile && <p className="text-sm text-slate-500 mt-1">Accepts {getAcceptedFileTypes().replace(/,/g, ', ')}</p>}
                    </label>
                </div>
            )}

            <button 
                type="submit" 
                disabled={(isUrlSlot ? !url : !selectedFile) || isUploading} 
                className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold disabled:opacity-50 hover:bg-black transition-colors shadow-md flex justify-center items-center"
            >
                {isUploading ? <span className="animate-pulse">Processing...</span> : "Complete Training ➔"}
            </button>
        </form>
    );
};

export default SingleTrainingStep2;