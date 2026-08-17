import React from "react";
import { useNavigate } from "react-router-dom";
import { CrewMember } from "@/types/crew";

interface CrewTableRowProps {
    row: CrewMember;
    isSelected: boolean;
    toggleOne: (id: string) => void;
    onStatusChange: (id: string, status: string) => void;
}

const CrewTableRow: React.FC<CrewTableRowProps> = ({
    row,
    isSelected,
    toggleOne,
    onStatusChange
}) => {
    const navigate = useNavigate();
    
    return (
        <tr className={`hover:bg-slate-50/80 transition-colors ${isSelected ? "bg-blue-50/30" : "bg-white"}`}>
            <td className="px-2 py-4 align-middle">
                <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleOne(row.id)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                />
            </td>

            <td className="px-2 py-1.5 text-[11px] text-slate-600 font-semibold">{row.rank}</td>
            <td className="px-4 py-4">
                <span className="text-[11px] font-bold text-slate-900 ">{row.name}</span>
            </td>

            {/* Ship Name Column */}
            <td className="px-2 py-1.5">
                <span className="text-[11px] font-bold text-blue-700 bg-blue-50 px-2 py-1 rounded-md border border-blue-100 text-center">
                    {row.shipName}
                </span>
            </td>
            <td className="px-2 py-1.5 text-[11px] font-medium text-slate-700 text-center">{row.seafarer_id}</td>
            <td className="px-2 py-1.5 text-[11px] font-medium text-slate-700 text-center">{row.trip}</td>

            <td className="px-2 py-1.5">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${row.status === "Active" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"
                    }`}>
                    {row.status}
                </span>
            </td>
            <td className="px-2 py-1.5 text-[11px] font-medium text-slate-700 text-center">{row.embark}</td>
            <td className="px-2 py-1.5 text-[11px] font-medium text-slate-700 text-center">{row.disembark}</td>
            <td className="px-2 py-1.5">
                <div className="flex gap-1.5">
                    <button
                        title="Set to Active"
                        onClick={() => onStatusChange(row.id, "Active")}
                        disabled={row.status === "Active"}
                        className={`p-2 rounded-lg border transition-all ${row.status === "Active"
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
                        className={`p-2 rounded-lg border transition-all ${row.status === "Paused"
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
            

            <td className="px-6 py-4 text-center">
                <button
                    onClick={() => navigate(`/crew/${row.id}`)}
                    title={row.hasRecentActivity ? "Recent Activity Found" : "No Recent Activity"}
                    className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all shadow-sm ${
                        row.hasRecentActivity
                            ? "bg-green-600 hover:bg-green-700 text-white shadow-md active:scale-95" // Green if true
                            : "bg-slate-100 text-slate-400 hover:bg-slate-200 hover:text-slate-500"   // Grey if false
                    }`}
                >
                    View Logs
                </button>
            </td>


        </tr >
    )
}
export default React.memo(CrewTableRow);