import React, { useState } from "react";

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
    
    
    return (
        <div className="bg-white overflow-hidden">
            {/* Mass Action Bar - Appears when items are selected */}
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
                            <th className="px-4 py-4 border-b border-slate-200 text-[11px] font-black tracking-widest text-slate-500 uppercase">Password</th>
                            <th className="px-6 py-4 border-b border-slate-200 text-[11px] font-black tracking-widest text-slate-500 uppercase text-center">Activity</th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                        {data.map((row) => (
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