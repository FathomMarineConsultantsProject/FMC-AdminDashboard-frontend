
import React, { useState, useEffect } from 'react';
import { RawBackendContent } from '../types';
import { fetchMediaSignedUrl } from '../api';

interface ContentAreaProps {
    activeContent: RawBackendContent | undefined;
}


// Helper to convert standard URLs to embeddable iFrame URLs
const getEmbedUrl = (url: string | null | undefined): string => {
    if (!url) return '';

    // Convert YouTube URLs
    const ytRegExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const ytMatch = url.match(ytRegExp);
    if (ytMatch && ytMatch[2].length === 11) {
        return `https://www.youtube.com/embed/${ytMatch[2]}?rel=0`;
    }

    // Convert Google Drive URLs
    if (url.includes('drive.google.com/file/d/')) {
        const driveMatch = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
        if (driveMatch && driveMatch[1]) {
            return `https://drive.google.com/file/d/${driveMatch[1]}/preview`;
        }
    }

    // Return the original URL if no specific transformation matched
    return url;
};

const TrainingContentArea: React.FC<ContentAreaProps> = ({ activeContent }) => {
    const [signedUrl, setSignedUrl] = useState<string | null>(null);
    const [isLoadingMedia, setIsLoadingMedia] = useState<boolean>(false);

    // Every time the active content changes, fetch its secure signed URL
    useEffect(() => {
        const loadSecureUrl = async () => {
            if (!activeContent) return;

            // YouTube URLs don't need AWS signatures, so we can skip the fetch
            if (activeContent.content_type === 'youtube' || activeContent.content_type === 'url') {
                setSignedUrl(activeContent.youtube_url || null);
                return;
            }

            // Get the media_file_id from the backend JSON
            const mediaFileId = activeContent.media?.[0]?.media_file_id;

            if (!mediaFileId) {
                setSignedUrl(null);
                return;
            }
            setIsLoadingMedia(true);
            try {
                // Fetch the temporary signed URL from your new API
                const data = await fetchMediaSignedUrl(mediaFileId);
                setSignedUrl(data.signed_url);
            } catch (error) {
                console.error("Error fetching secure URL:", error);
                setSignedUrl(null);
            } finally {
                setIsLoadingMedia(false);
            }
        };

        loadSecureUrl();
    }, [activeContent]);

    if (!activeContent) {
        return (
            <div className="flex-1 flex items-center justify-center p-10 bg-slate-100">
                <p className="text-slate-500 font-medium">Please select a lesson from the menu.</p>
            </div>
        );
    }

    const displayTitle = activeContent.content_title?.replace(/^\[.*?\]\s*-\s*/, '') || 'Untitled';

    const renderMedia = () => {
        // Show a loader while we wait for AWS to give us the signed URL
        if (isLoadingMedia) {
            return (
                <div className="bg-slate-100 rounded-xl border border-slate-200 min-h-[400px] flex flex-col items-center justify-center">
                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mb-4"></div>
                    <p className="text-slate-500 text-sm font-medium">Authorizing secure media...</p>
                </div>
            );
        }

        switch (activeContent.content_type) {
            case 'video_file':
                return (
                    <div className="bg-black rounded-xl overflow-hidden shadow-lg flex items-center justify-center min-h-[400px] relative">
                        {signedUrl ? (
                            <video src={signedUrl} controls controlsList="nodownload" className="w-full max-h-[70vh]" />
                        ) : (
                            <p className="text-slate-400 p-10">No video file attached.</p>
                        )}
                    </div>
                );

            case 'image':
                return (
                    <div className="bg-slate-100 rounded-xl overflow-hidden shadow-inner flex items-center justify-center border border-slate-200 min-h-[400px] p-4">
                        {signedUrl ? (
                            <img src={signedUrl} alt={displayTitle} className="max-w-full max-h-[70vh] object-contain rounded" />
                        ) : (
                            <p className="text-slate-400 p-10">No image attached.</p>
                        )}
                    </div>
                );

            case 'document':
            case 'ppt':
                return (
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center flex flex-col items-center justify-center min-h-[400px]">
                        <span className="text-6xl mb-4">{activeContent.content_type === 'ppt' ? '📊' : '📄'}</span>
                        <h3 className="text-xl font-bold text-slate-800 mb-2">Document Ready</h3>

                        {signedUrl ? (
                            <div className="flex gap-4 mt-6">

                                <a href={signedUrl} download className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold py-3 px-6 rounded-lg border border-slate-300 transition-colors">
                                    ⬇️ Download File
                                </a>
                            </div>
                        ) : (
                            <p className="text-slate-400 mt-4">No document file attached.</p>
                        )}
                    </div>
                );

            case 'youtube':
            case 'url': {
                const embedUrl = getEmbedUrl(activeContent.youtube_url);
                return (
                    <div className="bg-black rounded-xl overflow-hidden shadow-lg w-full flex items-center justify-center min-h-[500px]">
                        {embedUrl ? (
                            <iframe
                                src={embedUrl}
                                title={displayTitle}
                                className="w-full min-h-[500px] border-none"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                            />
                        ) : (
                            <p className="text-slate-400 p-10">Invalid URL provided.</p>
                        )}
                    </div>
                );
            }

            default:
                return <p className="text-slate-500 p-10 text-center">Unsupported content type.</p>;
        }
    };

    return (
        <div className="flex-1 overflow-y-auto p-6 md:p-10 bg-slate-100">
            <div className="max-w-5xl mx-auto space-y-6">

                {renderMedia()}
                <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200">
                    <h1 className="text-2xl font-bold text-slate-800 mb-2">{displayTitle}</h1>
                    {activeContent.content_description && (
                        <p className="text-slate-600 leading-relaxed">{activeContent.content_description}</p>
                    )}
                </div>

            </div>
        </div>
    );
};

export default TrainingContentArea;