// src/features/training/components/TrainingSidebar.tsx
import React, { useMemo } from 'react';
import { RawBackendContent } from '../types'; // Adjust import based on your types file

interface SidebarProps {
    courseTitle: string;
    contentMode: string;
    contents: RawBackendContent[];
    activeId: string | null;
    onSelectContent: (id: string) => void;
}

const TrainingSidebar: React.FC<SidebarProps> = ({ courseTitle, contentMode, contents, activeId, onSelectContent }) => {
    // Group contents by Module (same logic as before)
    const groupedContents = useMemo(() => {
        return contents.reduce((acc, content) => {
            let moduleName = 'Training Media';
            if (contentMode !== 'single_training') {
                const match = content.content_title?.match(/^\[(.*?)\]\s*-\s*(.*)$/);
                moduleName = match ? match[1] : 'Module';
            }
            if (!acc[moduleName]) acc[moduleName] = [];
            acc[moduleName].push(content);
            return acc;
        }, {} as Record<string, RawBackendContent[]>);
    }, [contents, contentMode]);

    return (
        <div className="w-80 bg-white border-r border-slate-200 overflow-y-auto flex flex-col shadow-[4px_0_24px_rgba(0,0,0,0.02)] z-0 h-full">
            <div className="p-5 border-b border-slate-100 bg-slate-50">
                <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">{courseTitle}</h2>
                <p className="text-sm font-medium text-slate-700">{contents.length} Items</p>
            </div>

            <div className="p-3 space-y-4">
                {Object.entries(groupedContents).map(([moduleName, items], mIdx) => (
                    <div key={mIdx}>
                        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 pl-2">
                            {moduleName}
                        </h3>
                        <div className="space-y-1">
                            {items.map((item, iIdx) => {
                                const isActive = activeId === item.id;
                                const cleanTitle = item.content_title?.replace(/^\[.*?\]\s*-\s*/, '') || `Item ${iIdx + 1}`;
                                
                                let icon = '📄';
                                if (item.content_type === 'video_file') icon = '🎬';
                                if (item.content_type === 'image') icon = '🖼️';
                                if (item.content_type === 'youtube' || item.content_type === 'url') icon = '🔗';
                                if (item.content_type === 'ppt') icon = '📊';

                                return (
                                    <button
                                        key={item.id}
                                        onClick={() => onSelectContent(item.id)}
                                        className={`w-full text-left px-3 py-3 rounded-lg text-sm font-medium transition-all flex items-start gap-3 ${
                                            isActive 
                                            ? 'bg-blue-50 text-blue-700 border border-blue-200 shadow-sm' 
                                            : 'text-slate-600 hover:bg-slate-50 border border-transparent'
                                        }`}
                                    >
                                        <span className="mt-0.5">{icon}</span>
                                        <span className="flex-1 leading-tight">{cleanTitle}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default TrainingSidebar;