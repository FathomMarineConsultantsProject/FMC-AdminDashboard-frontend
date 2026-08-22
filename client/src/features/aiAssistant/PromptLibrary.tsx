import React from 'react';
import { ChevronRight } from 'lucide-react';

interface PromptLibraryProps {
    onSelectPrompt: (prompt: string) => void;
}

const SAMPLE_PROMPTS = [
    'Generate a Man Overboard drill scenario',
    'Summarize MARPOL Annex VI regulations',
    'Explain ECDIS safety parameters'
];

export const PromptLibrary: React.FC<PromptLibraryProps> = ({ onSelectPrompt }) => {
    return (
        <div className="hidden xl:flex flex-col w-[350px] bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
            <h3 className="font-bold text-slate-800 mb-4">Training Prompts</h3>
            <div className="space-y-2 overflow-y-auto flex-1">
                {SAMPLE_PROMPTS.map((prompt, i) => (
                    <button
                        key={i}
                        onClick={() => onSelectPrompt(prompt)}
                        className="w-full text-left p-3 text-sm text-slate-600 border border-slate-100 rounded-xl hover:border-blue-200 hover:bg-blue-50 transition-colors flex items-center justify-between group"
                    >
                        <span className="truncate pr-2">{prompt}</span>
                        <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-blue-500 shrink-0" />
                    </button>
                ))}
            </div>
        </div>
    );
};