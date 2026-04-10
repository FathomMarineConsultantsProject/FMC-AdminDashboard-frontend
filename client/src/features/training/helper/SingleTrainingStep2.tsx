// src/features/training/components/SingleTrainingStep2.tsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { uploadCourseMedia } from '../api';

interface Props {
    courseId: string;
    contentId: string;
    title: string;
    contentType: string;
}

// 2. Destructure those 4 exact props here
const SingleTrainingStep2: React.FC<Props> = ({ courseId, contentId, title, contentType }) => {
    const navigate = useNavigate();
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [isUploading, setIsUploading] = useState(false);

    // 3. Check if this was a URL/YouTube link
    const isYoutube = contentType === 'youtube' || contentType === 'url';

    const handleFinalSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        
        if (isYoutube) {
            navigate('/training'); 
            return;
        }

        if (!selectedFile) return;

        setIsUploading(true);
        try {
            // Upload the physical file using the IDs passed from the Parent
            await uploadCourseMedia(courseId, contentId, [selectedFile]);
            alert("✅ Success! Training is live.");
            navigate('/training');
        } catch (error) {
            console.error("Upload error", error);
            alert("Upload failed. Please check your network and try again.");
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
            
            <div className={`p-5 rounded-xl text-center border shadow-sm ${isYoutube ? 'bg-green-50 border-green-200' : 'bg-blue-50 border-blue-200'}`}>
                <h3 className={`font-bold text-lg ${isYoutube ? 'text-green-800' : 'text-blue-900'}`}>
                    {isYoutube ? "🎉 Training Completely Saved!" : "Training Framework Created!"}
                </h3>
                <p className={`text-sm mt-1 ${isYoutube ? 'text-green-700' : 'text-blue-700'}`}>
                    {isYoutube 
                        ? "Your video link was successfully saved to the database." 
                        : `Please upload the media file for "${title}".`
                    }
                </p>
            </div>

            {/* ONLY show the file upload dropzone if it is NOT a youtube link */}
            {!isYoutube && (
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
                disabled={(!isYoutube && !selectedFile) || isUploading} 
                className={`w-full text-white py-4 rounded-xl font-bold disabled:opacity-50 transition-colors shadow-md flex justify-center items-center ${isYoutube ? 'bg-green-600 hover:bg-green-700' : 'bg-slate-900 hover:bg-black'}`}
            >
                {isUploading ? <span className="animate-pulse">Uploading Media...</span> : "Complete Training & Return ➔"}
            </button>
        </form>
    );
};

export default SingleTrainingStep2;