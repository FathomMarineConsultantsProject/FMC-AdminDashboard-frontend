import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

interface CrewMember {
    id: string;
    seafarer_id: string;
    name: string;
    rank: string;
    shipName: string; // Resolving the ship name from ID
    trip: string;
    status: string;
    userId: string;
    password: string;
    embark:string;
    disembark:string;
}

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
    const navigate = useNavigate();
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
                        {data.map((row) => {
                            const isSelected = selectedIds.includes(row.id);

                            return (
                                <tr key={row.id} className={`hover:bg-slate-50/80 transition-colors ${isSelected ? "bg-blue-50/30" : "bg-white"}`}>
                                    <td className="px-6 py-4 align-middle">
                                        <input
                                            type="checkbox"
                                            checked={isSelected}
                                            onChange={() => toggleOne(row.id)}
                                            className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                                        />
                                    </td>

                                    
                                    <td className="px-4 py-4 text-sm text-slate-600 font-semibold">{row.rank}</td>
                                    <td className="px-4 py-4">
                                        <span className="text-sm font-bold text-slate-900 ">{row.name}</span>
                                    </td>
                                    
                                    {/* Ship Name Column */}
                                    <td className="px-4 py-4">
                                        <span className="text-sm font-bold text-blue-700 bg-blue-50 px-2 py-1 rounded-md border border-blue-100 text-center">
                                            {row.shipName}
                                        </span>
                                    </td>
                                    <td className="px-4 py-4 text-sm font-medium text-slate-700 text-center">{row.seafarer_id}</td>
                                    <td className="px-4 py-4 text-sm font-medium text-slate-700 text-center">{row.trip}</td>

                                    <td className="px-4 py-4">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                            row.status === "Active" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"
                                        }`}>
                                            {row.status}
                                        </span>
                                    </td>
                                    <td className="px-4 py-4 text-sm font-medium text-slate-700 text-center">{row.embark}</td>
                                    <td className="px-4 py-4 text-sm font-medium text-slate-700 text-center">{row.disembark}</td>

                                    <td className="px-4 py-4">
                                        <div className="flex gap-1.5">
                                            <button
                                                title="Set to Active"
                                                onClick={() => onStatusChange(row.id, "Active")}
                                                disabled={row.status === "Active"}
                                                className={`p-2 rounded-lg border transition-all ${
                                                    row.status === "Active" 
                                                    ? "bg-slate-50 border-slate-100 text-slate-300 cursor-not-allowed" 
                                                    : "bg-white border-slate-200 text-green-600 hover:border-green-200 hover:bg-green-50 shadow-sm"
                                                }`}
                                            >
                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                                                </svg>
                                            </button>

                                            <button
                                                title="Set to Paused"
                                                onClick={() => onStatusChange(row.id, "Paused")}
                                                disabled={row.status === "Paused"}
                                                className={`p-2 rounded-lg border transition-all ${
                                                    row.status === "Paused" 
                                                    ? "bg-slate-50 border-slate-100 text-slate-300 cursor-not-allowed" 
                                                    : "bg-white border-slate-200 text-amber-600 hover:border-amber-200 hover:bg-amber-50 shadow-sm"
                                                }`}
                                            >
                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                </svg>
                                            </button>
                                        </div>
                                    </td>

                                    <td className="px-4 py-4 text-sm font-mono text-slate-500 bg-slate-50/50">{row.userId}</td>
                                    <td className="px-4 py-4 text-sm font-mono text-slate-500 bg-slate-50/50">{row.password}</td>

                                    <td className="px-6 py-4 text-center">
                                        <button
                                            onClick={() => navigate(`/crew/${row.id}`)}
                                            className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-md active:scale-95"
                                        >
                                            View Logs
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default CrewTable;