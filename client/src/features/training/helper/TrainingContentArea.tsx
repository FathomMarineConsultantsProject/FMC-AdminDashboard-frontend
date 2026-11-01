
import React, { useState, useEffect } from 'react';
import { RawBackendContent } from '../types';
import { fetchMediaSignedUrl } from '../api';

interface ContentAreaProps {
    activeContent: RawBackendContent | undefined;
}

// Convert standard URLs to embeddable iframe URLs
const getEmbedUrl = (url: string | null | undefined): string => {
    if (!url) return '';

    // YouTube URLs
    const ytRegExp =
        /(?:youtu\.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*)/;

    const ytMatch = url.match(ytRegExp);

    if (ytMatch && ytMatch[1]?.length === 11) {
        return `https://www.youtube.com/embed/${ytMatch[1]}?rel=0`;
    }

    // Google Drive URLs
    if (url.includes('drive.google.com/file/d/')) {
        const driveMatch = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);

        if (driveMatch && driveMatch[1]) {
            return `https://drive.google.com/file/d/${driveMatch[1]}/preview`;
        }
    }

    return url;
};

const TrainingContentArea: React.FC<ContentAreaProps> = ({
    activeContent
}) => {
    const [signedUrl, setSignedUrl] = useState<string | null>(null);
    const [isLoadingMedia, setIsLoadingMedia] = useState(false);

    const isSuperAdmin = localStorage.getItem('role') === 'super_admin';

    // Fetch secure signed URL whenever active content changes
    useEffect(() => {
        const loadSecureUrl = async () => {
            if (!activeContent) {
                setSignedUrl(null);
                return;
            }

            if (
                activeContent.content_type === 'youtube' ||
                activeContent.content_type === 'url'
            ) {
                setSignedUrl(activeContent.youtube_url || null);
                return;
            }

            const mediaFileId = activeContent.media?.[0]?.media_file_id;

            if (!mediaFileId) {
                setSignedUrl(null);
                return;
            }

            setIsLoadingMedia(true);

            try {
                const data = await fetchMediaSignedUrl(mediaFileId);
                setSignedUrl(data.signed_url);
            } catch (error) {
                console.error('Error fetching secure URL:', error);
                setSignedUrl(null);
            } finally {
                setIsLoadingMedia(false);
            }
        };

        loadSecureUrl();
    }, [activeContent]);

    if (!activeContent) {
        return (
            <div className="w-full min-h-[350px] flex items-center justify-center rounded-xl bg-slate-50 border border-dashed border-slate-300">
                <div className="text-center px-6 py-10">
                    <div className="mx-auto mb-3 w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center">
                        <svg
                            className="w-6 h-6 text-blue-600"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                        >
                            <path d="M8 5v14l11-7-11-7Z" />
                        </svg>
                    </div>

                    <p className="text-sm font-semibold text-slate-700">
                        No lesson selected
                    </p>

                    <p className="text-xs text-slate-500 mt-1">
                        Select a lesson from Course Contents to begin.
                    </p>
                </div>
            </div>
        );
    }

    const displayTitle =
        activeContent.content_title?.replace(/^\[.*?\]\s*-\s*/, '') ||
        'Untitled';

    const renderMedia = () => {
        // Secure media loading state
        if (isLoadingMedia) {
            return (
                <div className="aspect-video w-full bg-slate-100 rounded-xl border border-slate-200 flex flex-col items-center justify-center">
                    <div className="animate-spin rounded-full h-10 w-10 border-4 border-slate-200 border-t-blue-600 mb-4" />

                    <p className="text-slate-500 text-sm font-medium">
                        Authorizing secure media...
                    </p>
                </div>
            );
        }

        switch (activeContent.content_type) {
            case 'video_file':
                return (
                    <div className="
            w-full
            aspect-video
            bg-black
            rounded-xl
            overflow-hidden
            border border-slate-200
            shadow-sm
        ">
                        {signedUrl ? (
                            <video
                                src={signedUrl}
                                controls
                                controlsList="nodownload"
                                className="w-full h-full object-contain"
                            />
                        ) : (
                            <p className="text-slate-400 text-sm p-6">
                                No video file attached.
                            </p>
                        )}
                    </div>
                );


            case 'image':
                return (
                    <div className="w-full min-h-[350px] max-h-[70vh] bg-slate-50 rounded-xl overflow-hidden border border-slate-200 flex items-center justify-center p-4">
                        {signedUrl ? (
                            <img
                                src={signedUrl}
                                alt={displayTitle}
                                className="max-w-full max-h-[65vh] object-contain rounded-lg"
                            />
                        ) : (
                            <p className="text-slate-400 text-sm">
                                No image attached.
                            </p>
                        )}
                    </div>
                );

            case 'document':
                return (
                    <div className="w-full min-h-[520px] h-[70vh] rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
                        {signedUrl ? (
                            <iframe
                                src={`${signedUrl}#toolbar=0&navpanes=0&scrollbar=0`}
                                title={displayTitle}
                                className="w-full h-full border-0"
                            />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center">
                                <p className="text-slate-500 text-sm">
                                    Loading document...
                                </p>
                            </div>
                        )}
                    </div>
                );

            case 'ppt':
                return (
                    <div className="w-full space-y-3">
                        <div className="w-full min-h-[520px] h-[70vh] rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
                            {signedUrl ? (
                                <iframe
                                    src={`https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(signedUrl)}`}
                                    title={displayTitle}
                                    className="w-full h-full border-0"
                                    allowFullScreen
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                    <p className="text-slate-500 text-sm">
                                        Loading presentation...
                                    </p>
                                </div>
                            )}
                        </div>

                        {isSuperAdmin && signedUrl && (
                            <div className="flex justify-end">
                                <a
                                    href={signedUrl}
                                    download
                                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"
                                >
                                    <svg
                                        className="w-4 h-4"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                    >
                                        <path d="M12 3v12m-5-5 5 5 5-5" />
                                        <path d="M5 17v4h14v-4" />
                                    </svg>
                                    Download File
                                </a>
                            </div>
                        )}
                    </div>
                );


            case 'youtube':
            case 'url': {
                const embedUrl = getEmbedUrl(activeContent.youtube_url);

                return (
                    <div className="
            w-full
            aspect-video
            bg-black
            rounded-xl
            overflow-hidden
            border border-slate-200
            shadow-sm
        ">
                        {embedUrl ? (
                            <iframe
                                src={embedUrl}
                                title={displayTitle}
                                className="w-full h-full border-0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                            />
                        ) : (
                            <p className="text-slate-400 text-sm p-6">
                                Invalid URL provided.
                            </p>
                        )}
                    </div>
                );
            }


            default:
                return (
                    <div className="w-full min-h-[350px] flex items-center justify-center rounded-xl bg-slate-50 border border-slate-200">
                        <p className="text-slate-500 text-sm">
                            Unsupported content type.
                        </p>
                    </div>
                );
        }
    };

    return (
        <div className="w-full min-w-0">

            {/* Full-width media viewer */}
            <div className="w-full min-w-0">
                {renderMedia()}
            </div>

        </div>
    );
};

export default TrainingContentArea;
