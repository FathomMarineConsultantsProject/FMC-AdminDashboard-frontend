import React from 'react';

interface SeafarerColumnProps {
    name: string;
    rank: string;
    initials: string;
}

const SeafarerColumn: React.FC<SeafarerColumnProps> = ({ name, rank}) => {
    return (
        <td className="sticky left-0 bg-white z-10 border-b border-r border-gray-200 p-4 min-w-[250px]">
            <div className="flex items-center space-x-3">
                
                {/* Name and Rank */}
                <div>
                    <div className="text-sm font-semibold text-gray-900">{name}</div>
                    <div className="text-xs text-gray-500 mt-0.5">{rank}</div>
                </div>
            </div>
        </td>
    );
};

export default SeafarerColumn;