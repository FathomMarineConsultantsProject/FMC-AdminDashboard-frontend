
import React, { useMemo } from 'react';
import { RawBackendContent } from '../types';

interface SidebarProps {
    courseTitle: string;
    contentMode: string;
    contents: RawBackendContent[];
    activeId: string | null;
    onSelectContent: (id: string) => void;
}

const TrainingSidebar: React.FC<SidebarProps> = ({
    courseTitle,
    contentMode,
    contents,
    activeId,
    onSelectContent
}) => {
    // Group contents by module
    const groupedContents = useMemo(() => {
        return contents.reduce((acc, content) => {
            let moduleName = 'Training Media';

            if (contentMode !== 'single_training') {
                const match = content.content_title?.match(
                    /^\[(.*?)\]\s*-\s*(.*)$/
                );

                moduleName = match ? match[1] : 'Module';
            }

            if (!acc[moduleName]) {
                acc[moduleName] = [];
            }

            acc[moduleName].push(content);

            return acc;
        }, {} as Record<string, RawBackendContent[]>);
    }, [contents, contentMode]);

    return (
        <div className="
            w-full
            h-full
            min-w-0
            min-h-0
            bg-white
            flex
            flex-col
        ">

            {/* Sidebar Header */}
            <div className="
                shrink-0
                w-full
                px-5 py-5
                border-b border-slate-200
                bg-slate-50
            ">
                <h2 className="
                    text-xs
                    font-bold
                    text-slate-600
                    uppercase
                    tracking-wider
                    leading-relaxed
                    break-words
                    mb-1
                ">
                    {courseTitle}
                </h2>

                <p className="text-sm font-medium text-slate-700">
                    {contents.length} Items
                </p>
            </div>

            {/* Course Content List */}
            <div className="
                flex-1
                min-h-0
                min-w-0
                w-full
                p-3
                space-y-4
            ">

                {Object.entries(groupedContents).map(
                    ([moduleName, items], mIdx) => (
                        <div key={mIdx} className="w-full min-w-0">

                            {/* Module Heading */}
                            <h3 className="
                                text-xs
                                font-bold
                                text-slate-500
                                uppercase
                                tracking-wider
                                leading-relaxed
                                mb-2
                                px-2
                                break-words
                            ">
                                {moduleName}
                            </h3>

                            {/* Module Items */}
                            <div className="space-y-1 w-full min-w-0">

                                {items.map((item, iIdx) => {
                                    const isActive = activeId === item.id;

                                    const cleanTitle =
                                        item.content_title?.replace(
                                            /^\[.*?\]\s*-\s*/,
                                            ''
                                        ) || `Item ${iIdx + 1}`;

                                    let icon = '📄';

                                    if (item.content_type === 'video_file') {
                                        icon = '🎬';
                                    }

                                    if (item.content_type === 'image') {
                                        icon = '🖼️';
                                    }

                                    if (
                                        item.content_type === 'youtube' ||
                                        item.content_type === 'url'
                                    ) {
                                        icon = '🔗';
                                    }

                                    if (item.content_type === 'ppt') {
                                        icon = '📊';
                                    }

                                    return (
                                        <button
                                            key={item.id}
                                            onClick={() =>
                                                onSelectContent(item.id)
                                            }
                                            className={`
                                                w-full
                                                min-w-0
                                                text-left
                                                px-3 py-3
                                                rounded-lg
                                                text-sm
                                                font-medium
                                                transition-all
                                                flex
                                                items-start
                                                gap-3
                                                ${
                                                    isActive
                                                        ? 'bg-blue-50 text-blue-700 border border-blue-200 shadow-sm'
                                                        : 'text-slate-600 hover:bg-slate-50 border border-transparent'
                                                }
                                            `}
                                        >
                                            <span className="shrink-0 mt-0.5">
                                                {icon}
                                            </span>

                                            <span className="
                                                flex-1
                                                min-w-0
                                                leading-snug
                                                break-words
                                            ">
                                                {cleanTitle}
                                            </span>
                                        </button>
                                    );
                                })}

                            </div>
                        </div>
                    )
                )}

            </div>
        </div>
    );
};

export default TrainingSidebar;
