import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { generateDashboard } from "../api";

interface AiActionCellProps {
    incidentId: string;
    hasAnalysis: boolean;
    onSuccessRefresh: () => void;
    onError: (msg: string) => void;
}

export const AiActionCell = ({
    incidentId,
    hasAnalysis,
    onSuccessRefresh,
    onError,
}: AiActionCellProps) => {
    const [isGenerating, setIsGenerating] = useState(false);
    const navigate = useNavigate();

    const handleGenerate = async () => {
        if (isGenerating) return;

        setIsGenerating(true);

        try {
            await generateDashboard({ incident_id: incidentId });
            onSuccessRefresh();
        } catch (error) {
            console.error("Failed to generate incident dashboard:", error);
            onError("Failed to generate AI analysis.");
        } finally {
            setIsGenerating(false);
        }
    };

    if (hasAnalysis) {
        return (
            <button
                type="button"
                onClick={() =>
                    navigate(`/incidents/${incidentId}/dashboard`)
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700 shadow-sm transition-all duration-300 hover:border-purple-300 hover:bg-purple-50 hover:text-purple-900"
                title="View Incident Dashboard"
            >
                <span className="text-sm">✨</span>
                Incident Analytics
            </button>
        );
    }

    if (isGenerating) {
        return (
            <button
                type="button"
                disabled
                className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-500"
            >
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-400 border-t-transparent" />
                Generating...
            </button>
        );
    }

    return (
        <button
            type="button"
            onClick={handleGenerate}
            className="group inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 shadow-sm transition-all hover:border-purple-300 hover:bg-purple-50 hover:text-purple-700"
            title="Generate Incident Analytics"
        >
            <span className="text-sm group-hover:animate-pulse">✨</span>
            Incident Analytics
        </button>
    );
};