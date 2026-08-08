import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { generateIncidentDashboard } from '../api';

interface AiActionCellProps {
    incidentId: string;
    hasAnalysis: boolean;
    onSuccessRefresh: () => void;
    onError: (msg: string) => void;
}

export const AiActionCell = ({ incidentId, hasAnalysis, onSuccessRefresh, onError }: AiActionCellProps) => {
    const [isGenerating, setIsGenerating] = useState(false);
    const navigate = useNavigate();

    const handleGenerate = async () => {
        setIsGenerating(true);
        try {
            await generateIncidentDashboard(incidentId);
            onSuccessRefresh();
        } catch (error) {
            console.error(error);
            onError("Failed to generate AI analysis.");
        } finally {
            setIsGenerating(false);
        }
    };

    // Analysis Exists -> Show "View Dashboard"
    if (hasAnalysis) {
        return (
            <button
                onClick={() => navigate(`/incidents/${incidentId}/dashboard`)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold rounded-lg transition-all duration-300 shadow-sm hover:bg-gradient-to-r hover:from-indigo-100 hover:via-purple-100 hover:to-pink-100 hover:text-purple-900 hover:border-purple-300 hover:shadow-md"
                title="View Incident Dashboard"
            >
                <span className="text-sm group-hover:animate-pulse">✨</span>
                Incident Analytics
            </button>
        );
    }

    //  Generating -> Show Spinner
    if (isGenerating) {
        return (
            <button disabled className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 border border-slate-200 text-slate-500 text-xs font-bold rounded-lg cursor-not-allowed">
                <div className="w-3.5 h-3.5 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" />
                Generating...
            </button>
        );
    }

    
    return (
        <button
            onClick={handleGenerate}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 text-slate-600 text-xs font-bold rounded-lg hover:bg-purple-50 hover:border-purple-300 hover:text-purple-700 transition-all shadow-sm group"
            title="Generate Incident Analytics"
        >
            <span className="text-sm group-hover:animate-pulse">✨</span>
            Incident Analytics
        </button>
    );
};