import React from 'react';

interface ScoreBadgeProps {
    score?: number; 
}

const ScoreBadge: React.FC<ScoreBadgeProps> = ({ score }) => {
    if (score === undefined || score === null) {
        return <div className="text-center text-gray-400">-</div>;
    }

    const getColor = (val: number): string => {
        switch (val) {
            case 1: return 'bg-gray-200 text-gray-700';
            case 2: return 'bg-red-800 text-white';
            case 3: return 'bg-red-500 text-white';
            case 4: return 'bg-green-500 text-white';
            default: return 'bg-blue-500 text-white';
        }
    };

    return (
        <div className="flex justify-center items-center h-full p-2">
            <span className={`w-full py-1.5 rounded text-center text-sm font-semibold ${getColor(score)}`}>
                {score}
            </span>
        </div>
    );
};

export default ScoreBadge;