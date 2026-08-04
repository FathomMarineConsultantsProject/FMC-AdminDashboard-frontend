import React, { useState, useMemo } from "react";

import CrewTableRow from "./CrewTableRow";
import { CrewMember } from "@/types/crew";

interface CrewTableProps {
    data: CrewMember[];
    onStatusChange: (dbId: string, newFrontendStatus: string) => void;
    onBulkStatusChange: (ids: string[], newFrontendStatus: string) => void;
}

const CrewTable: React.FC<CrewTableProps> = ({
    data,
    onStatusChange,
    onBulkStatusChange,
}) => {
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    
    // 1. Add state to track if we are sorting active logs to the top
    const [sortActiveFirst, setSortActiveFirst] = useState(false);

    // Selection Logic
    const toggleOne = (id: string) => {
        setSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
        );
    };

    const toggleAll = () => {
        if (selectedIds.length === data.length && data.length > 0) {
            setSelectedIds([]);
        } else {
            setSelectedIds(data.map((row) => row.id));
        }
    };

    // Bulk action
    const handleMassStatusChange = (uiStatus: "Active" | "Paused") => {
        if (selectedIds.length === 0) return;
        onBulkStatusChange(selectedIds, uiStatus);
        setSelectedIds([]);
    };
    
    // 2. Create a sorted version of the data
    const sortedData = useMemo(() => {
        if (!sortActiveFirst) return data;
        
        return [...data].sort((a, b) => {
            // Map to your actual interface property: hasRecentActivity
            const aIsActive = a.hasRecentActivity ? 1 : 0; 
            const bIsActive = b.hasRecentActivity ? 1 : 0;
            
            // Sorts active (1) before inactive (0)
            return bIsActive - aIsActive; 
        });
    }, [data, sortActiveFirst]);

    return (
        <div className="bg-white overflow-hidden">
            {/* Mass Action Bar */}
            {selectedIds.length > 0 && (
                <div className="bg-blue-50 border-b border-blue-100 px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 animate-in fade-in slide-in-from-top-2">
                    <span className="text-sm font-bold text-blue-900">
                        {selectedIds.length} Crew Member{selectedIds.length > 1 ? "s" : ""} Selected
                    </span>

                    <div className="flex gap-3">
                        <button
                            onClick={() => handleMassStatusChange("Active")}
                            className="px-5 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white text-xs font-bold shadow-sm transition-all"
                        >
                            Mass Activate
                        </button>
                        <button
                            onClick={() => handleMassStatusChange("Paused")}
                            className="px-5 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold shadow-sm transition-all"
                        >
                            Mass Pause
                        </button>
                    </div>
                </div>
            )}

            <div className="overflow-x-auto">
                <table className="w-full min-w-[1200px] border-separate border-spacing-0">
                    <thead className="bg-slate-50">
                        <tr className="text-left">
                            <th className="px-6 py-4 w-12 border-b border-slate-200">
                                <input
                                    type="checkbox"
                                    checked={data.length > 0 && selectedIds.length === data.length}
                                    onChange={toggleAll}
                                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                                />
                            </th>
                            
                            <th className="px-4 py-4 border-b border-slate-200 text-[11px] font-black tracking-widest text-slate-500 uppercase">Rank</th>
                            <th className="px-4 py-4 border-b border-slate-200 text-[11px] font-black tracking-widest text-slate-500 uppercase">Full Name</th>
                            <th className="px-4 py-4 border-b border-slate-200 text-[11px] font-black tracking-widest text-slate-500 uppercase text-blue-600">Ship</th>
                            <th className="px-4 py-4 border-b border-slate-200 text-[11px] font-black tracking-widest text-slate-500 uppercase">Seafarer ID</th>
                            <th className="px-4 py-4 border-b border-slate-200 text-[11px] font-black tracking-widest text-slate-500 uppercase">Voyages</th>
                            <th className="px-4 py-4 border-b border-slate-200 text-[11px] font-black tracking-widest text-slate-500 uppercase">Status</th>
                            <th className="px-4 py-4 border-b border-slate-200 text-[11px] font-black tracking-widest text-slate-500 uppercase">Embarkation</th>
                            <th className="px-4 py-4 border-b border-slate-200 text-[11px] font-black tracking-widest text-slate-500 uppercase">Disembarkation</th>
                            <th className="px-4 py-4 border-b border-slate-200 text-[11px] font-black tracking-widest text-slate-500 uppercase">Quick Actions</th>
                            <th className="px-4 py-4 border-b border-slate-200 text-[11px] font-black tracking-widest text-slate-500 uppercase">Username</th>
                            
                            {/* 3. Updated Activity Header to act as a Sort Toggle */}
                            <th 
                                className="px-6 py-4 border-b border-slate-200 text-[11px] font-black tracking-widest text-slate-500 uppercase text-center cursor-pointer hover:bg-slate-200 transition-colors group"
                                onClick={() => setSortActiveFirst(!sortActiveFirst)}
                                title="Toggle sorting by active logs"
                            >
                                <div className="flex items-center justify-center gap-1.5">
                                    Activity
                                    <svg 
                                        className={`w-3.5 h-3.5 transition-colors ${sortActiveFirst ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-600'}`} 
                                        fill="none" 
                                        viewBox="0 0 24 24" 
                                        stroke="currentColor"
                                    >
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12" />
                                    </svg>
                                </div>
                            </th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                        {/* 4. Map over sortedData instead of data */}
                        {sortedData.map((row) => (
                            <CrewTableRow
                                key={row.id}
                                row={row}
                                isSelected={selectedIds.includes(row.id)}
                                toggleOne={toggleOne}
                                onStatusChange={onStatusChange}
                            />
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default CrewTable;