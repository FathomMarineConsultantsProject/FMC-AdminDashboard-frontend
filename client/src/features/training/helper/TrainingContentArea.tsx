// src/features/training/components/TrainingContentArea.tsx
import React from 'react';
import { RawBackendContent } from '../types';

interface ContentAreaProps {
    activeContent: RawBackendContent | undefined;
}

const TrainingContentArea: React.FC<ContentAreaProps> = ({ activeContent }) => {
    if (!activeContent) {
        return (
            <div className="flex-1 flex items-center justify-center p-10 bg-slate-100">
                <p className="text-slate-500 font-medium">Please select a lesson from the menu.</p>
            </div>
        );
    }

    const displayTitle = activeContent.content_title?.replace(/^\[.*?\]\s*-\s*/, '') || 'Untitled';
    const mediaUrl = activeContent.media?.[0]?.file_url || activeContent.media?.[0]?.file_path || '';

    const renderMedia = () => {
        switch (activeContent.content_type) {
            case 'video_file':
                return (
                    <div className="bg-black rounded-xl overflow-hidden shadow-lg flex items-center justify-center min-h-[400px]">
                        {mediaUrl ? (
                            <video src={mediaUrl} controls controlsList="nodownload" className="w-full max-h-[70vh]" />
                        ) : <p className="text-slate-400 p-10">No video file attached.</p>}
                    </div>
                );
            case 'image':
                return (
                    <div className="bg-slate-100 rounded-xl overflow-hidden shadow-inner flex items-center justify-center border border-slate-200 min-h-[400px] p-4">
                        {mediaUrl ? (
                            <img src={mediaUrl} alt={displayTitle} className="max-w-full max-h-[70vh] object-contain rounded" />
                        ) : <p className="text-slate-400 p-10">No image attached.</p>}
                    </div>
                );
            case 'document':
            case 'ppt':
                return (
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center flex flex-col items-center justify-center min-h-[400px]">
                        <span className="text-6xl mb-4">{activeContent.content_type === 'ppt' ? '📊' : '📄'}</span>
                        <h3 className="text-xl font-bold text-slate-800 mb-2">Document Ready</h3>
                        <div className="flex gap-4 mt-6">
                            <a href={mediaUrl} target="_blank" rel="noreferrer" className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-colors shadow-sm">
                                👁️ Preview in New Tab
                            </a>
                            <a href={mediaUrl} download className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold py-3 px-6 rounded-lg border border-slate-300 transition-colors">
                                ⬇️ Download File
                            </a>
                        </div>
                    </div>
                );
            case 'youtube':
            case 'url':
                return (
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center flex flex-col items-center justify-center min-h-[400px]">
                        <span className="text-6xl mb-4">🔗</span>
                        <h3 className="text-xl font-bold text-slate-800 mb-2">External Link</h3>
                        <a href={activeContent.youtube_url || ''} target="_blank" rel="noreferrer" className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-8 rounded-lg mt-6 shadow-sm">
                            Open Link ➔
                        </a>
                    </div>
                );
            default:
                return <p className="text-slate-500 p-10 text-center">Unsupported content type.</p>;
        }
    };

    return (
        <div className="flex-1 overflow-y-auto p-6 md:p-10 bg-slate-100">
            <div className="max-w-5xl mx-auto space-y-6">
                <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200">
                    <h1 className="text-2xl font-bold text-slate-800 mb-2">{displayTitle}</h1>
                    {activeContent.content_description && (
                        <p className="text-slate-600 leading-relaxed">{activeContent.content_description}</p>
                    )}
                </div>
                {renderMedia()}
            </div>
        </div>
    );
};

export default TrainingContentArea;