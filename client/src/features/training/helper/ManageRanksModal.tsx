import React, { useState, useEffect } from 'react';
import { updateRanks } from '../api'; 
// Make sure this path correctly points to your constants file!
import { GROUPED_SHIP_RANKS, SHIP_RANKS } from '../constants'; 

interface ManageRanksModalProps {
    isOpen: boolean;
    onClose: () => void;
    courseId?: string | number;
    courseTitle?: string;
    initialRanks: string[];
    onSuccess: () => void;
}

export const ManageRanksModal: React.FC<ManageRanksModalProps> = ({
    isOpen,
    onClose,
    courseId,
    courseTitle,
    initialRanks,
    onSuccess
}) => {
    const [selectedRanks, setSelectedRanks] = useState<string[]>([]);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setSelectedRanks([...initialRanks]);
        }
    }, [isOpen, initialRanks]);

    // Single rank toggle
    const toggleRank = (rank: string) => {
        setSelectedRanks(prev =>
            prev.includes(rank)
                ? prev.filter(r => r !== rank)
                : [...prev, rank]
        );
    };

    // Section toggle (select/deselect all in a group like "Senior Management")
    const toggleSection = (ranksInSection: string[]) => {
        const allSelected = ranksInSection.every(r => selectedRanks.includes(r));
        if (allSelected) {
            // Remove all ranks in this section
            setSelectedRanks(prev => prev.filter(r => !ranksInSection.includes(r)));
        } else {
            // Add all ranks in this section (avoiding duplicates)
            setSelectedRanks(prev => Array.from(new Set([...prev, ...ranksInSection])));
        }
    };

    const selectAll = () => setSelectedRanks([...SHIP_RANKS]);
    const clearAll = () => setSelectedRanks([]);

    const handleSave = async () => {
        if (!courseId) return;

        setIsSaving(true);
        try {
            await updateRanks(courseId, selectedRanks);
            onSuccess();
            onClose();
        } catch (error) {
            console.error('Failed to update ranks:', error);
            alert('Failed to update ranks. Please try again.');
        } finally {
            setIsSaving(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 sm:p-6" onClick={onClose}>
            {/* Modal Container */}
            <div 
                className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900">Manage Assigned Ranks</h2>
                        {courseTitle && <p className="text-sm font-medium text-blue-600 mt-0.5">Course: {courseTitle}</p>}
                    </div>
                    <button 
                        onClick={onClose} 
                        disabled={isSaving}
                        className="text-slate-400 hover:text-slate-600 hover:bg-slate-200 p-2 rounded-full transition-colors disabled:opacity-50"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>

                {/* Main Content Area (Scrollable) */}
                <div className="p-6 overflow-y-auto flex-1">
                    {/* Bulk Actions */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 bg-blue-50/50 p-4 rounded-xl border border-blue-100">
                        <span className="text-sm font-semibold text-slate-700 mb-3 sm:mb-0">
                            Selected: <span className="text-blue-600 text-base">{selectedRanks.length}</span> / {SHIP_RANKS.length}
                        </span>
                        <div className="flex gap-2">
                            <button onClick={selectAll} className="px-4 py-2 bg-white border border-slate-300 text-slate-700 text-sm font-semibold rounded-lg hover:bg-slate-50 transition-colors shadow-sm">
                                Select All
                            </button>
                            <button onClick={clearAll} className="px-4 py-2 bg-white border border-slate-300 text-red-600 text-sm font-semibold rounded-lg hover:bg-red-50 hover:border-red-200 transition-colors shadow-sm">
                                Clear All
                            </button>
                        </div>
                    </div>

                    {/* Column Grid for Sections based on GROUPED_SHIP_RANKS */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {Object.entries(GROUPED_SHIP_RANKS).map(([section, ranks]) => {
                            
                            const rankArray = ranks as string[];
                            
                            const allSelected = rankArray.length > 0 && rankArray.every(r => selectedRanks.includes(r));
                            const someSelected = rankArray.some(r => selectedRanks.includes(r));

                            return (
                                <div key={section} className="flex flex-col bg-slate-50 border border-slate-100 rounded-xl p-4">
                                    {/* Section Header (Clickable to toggle all) */}
                                    <div 
                                        className="flex items-center justify-between cursor-pointer group pb-3 mb-3 border-b-2 border-blue-100"
                                        onClick={() => toggleSection(rankArray)}
                                    >
                                        <h3 className="text-lg font-bold text-slate-800 group-hover:text-blue-600 transition-colors">
                                            {section}
                                        </h3>
                                        <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors
                                            ${allSelected ? 'bg-blue-600 border-blue-600' : someSelected ? 'bg-blue-100 border-blue-400' : 'bg-white border-slate-300'}
                                        `}>
                                            {allSelected && <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
                                            {!allSelected && someSelected && <div className="w-2 h-0.5 bg-blue-600 rounded-full" />}
                                        </div>
                                    </div>

                                    {/* Individual Ranks Checkboxes */}
                                    <div className="flex flex-col gap-2">
                                        {rankArray.map(rank => {
                                            const isSelected = selectedRanks.includes(rank);
                                            return (
                                                <label 
                                                    key={rank} 
                                                    className="flex items-center gap-3 cursor-pointer group py-1"
                                                >
                                                    <div className="relative flex items-center justify-center w-4 h-4 shrink-0">
                                                        <input
                                                            type="checkbox"
                                                            className="peer appearance-none w-4 h-4 border border-slate-300 rounded bg-white checked:bg-blue-600 checked:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 transition-colors cursor-pointer"
                                                            checked={isSelected}
                                                            onChange={() => toggleRank(rank)}
                                                        />
                                                        <svg className="absolute w-3 h-3 text-white pointer-events-none opacity-0 peer-checked:opacity-100" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                                        </svg>
                                                    </div>
                                                    <span className={`text-sm font-medium transition-colors ${isSelected ? 'text-slate-900' : 'text-slate-600 group-hover:text-slate-800'}`}>
                                                        {rank}
                                                    </span>
                                                </label>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex justify-end gap-3">
                    <button 
                        onClick={onClose} 
                        disabled={isSaving}
                        className="px-5 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-50"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={handleSave} 
                        disabled={isSaving}
                        className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 shadow-sm transition-colors disabled:opacity-50 flex items-center gap-2"
                    >
                        {isSaving ? (
                            <>
                                <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                Saving...
                            </>
                        ) : 'Save Changes'}
                    </button>
                </div>
            </div>
        </div>
    );
};