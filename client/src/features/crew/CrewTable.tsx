import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface CrewMember {
    id: string;
    seafarer_id: string;
    name: string;
    trip: string;
    embark: string;
    disembark: string;
    userId: string;
    password: string;
    status: string; // This will now be "Active" or "Paused" (mapped by parent)
    rank: string;
    company: string;
}

interface CrewTableProps {
    data: CrewMember[];
    onStatusChange: (dbId: string, newFrontendStatus: string) => void;
}

const CrewTable: React.FC<CrewTableProps> = ({ data, onStatusChange }) => {
    const navigate = useNavigate();
    const [selectedIds, setSelectedIds] = useState<string[]>([]);

    // --- Selection Logic ---
    const toggleOne = (id: string) => {
        setSelectedIds(prev => 
            prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
        );
    };

    const toggleAll = () => {
        if (selectedIds.length === data.length && data.length > 0) {
            setSelectedIds([]);
        } else {
            setSelectedIds(data.map(row => row.id));
        }
    };

    const handleMassStatusChange = (uiStatus: "Active" | "Paused") => {
        if (selectedIds.length === 0) return alert("Please select users first.");
        
        // Pass the UI status ("Active"/"Paused") to the parent.
        // The parent's STATUS_MAP will convert it to "Onboard"/"Offboard" for the API.
        selectedIds.forEach(id => onStatusChange(id, uiStatus));
        setSelectedIds([]); 
    };

    return (
        <div className='bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden'>
            
            {/* Mass Action Toolbar */}
            {selectedIds.length > 0 && (
                <div className="bg-slate-50 p-4 border-b border-slate-200 flex items-center justify-between animate-fade-in">
                    <span className="text-sm font-semibold text-slate-600">
                        {selectedIds.length} users selected
                    </span>
                    <div className="flex gap-3">
                        <button 
                            onClick={() => handleMassStatusChange("Active")}
                            className="px-4 py-1.5 bg-green-600 text-white text-xs font-bold rounded-lg hover:bg-green-700 transition-colors"
                        >
                            Mass Activate
                        </button>
                        <button 
                            onClick={() => handleMassStatusChange("Paused")}
                            className="px-4 py-1.5 bg-amber-500 text-white text-xs font-bold rounded-lg hover:bg-amber-600 transition-colors"
                        >
                            Mass Pause
                        </button>
                    </div>
                </div>
            )}

            <div className='overflow-x-auto'>
                <table className='w-full min-w-[1000px]'>
                    <thead className='bg-slate-50 border-b border-slate-200'>
                        <tr className="text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                            <th className='px-6 py-4 w-10'>
                                <input 
                                    type="checkbox" 
                                    checked={data.length > 0 && selectedIds.length === data.length}
                                    onChange={toggleAll}
                                    className="rounded border-slate-300 text-[#1C9290] focus:ring-[#1C9290] cursor-pointer"
                                />
                            </th>
                            <th className='px-6 py-4'>Seafarer ID</th>
                            <th className='px-6 py-4'>Name</th>
                            <th className='px-6 py-4'>Trip</th>
                            <th className='px-6 py-4'>Rank</th>
                            <th className='px-6 py-4'>Status</th>
                            <th className='px-6 py-4'>Action</th>
                            <th className='px-6 py-4'>Username</th>
                            <th className='px-6 py-4'>Password</th>
                            <th className='px-6 py-4 text-center'>Logs</th>
                        </tr>
                    </thead>

                    <tbody className='divide-y divide-slate-100'>
                        {data.map((row) => {
                            const isSelected = selectedIds.includes(row.id);

                            return (
                                <tr key={row.id} className={`hover:bg-slate-50/80 transition-colors ${isSelected ? 'bg-slate-50' : ''}`}>
                                    <td className='px-6 py-4'>
                                        <input 
                                            type="checkbox" 
                                            checked={isSelected}
                                            onChange={() => toggleOne(row.id)}
                                            className="rounded border-slate-300 text-[#1C9290] focus:ring-[#1C9290] cursor-pointer"
                                        />
                                    </td>
                                    <td className='px-6 py-4 text-sm text-slate-600'>{row.seafarer_id}</td>
                                    <td className='px-6 py-4 text-sm font-bold text-[#043E52]'>{row.name}</td>
                                    <td className='px-6 py-4 text-sm text-slate-600'>{row.trip}</td>
                                    <td className='px-6 py-4 text-sm text-slate-600'>{row.rank}</td>
                                    
                                    {/* Status Badge */}
                                    <td className='px-6 py-4'>
                                        <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                            row.status === "Active" 
                                                ? "bg-green-100 text-green-700 border border-green-200" 
                                                : "bg-amber-100 text-amber-700 border border-amber-200"
                                        }`}>
                                            {row.status}
                                        </span>
                                    </td>

                                    {/* Individual Actions */}
                                    <td className='px-6 py-4'>
                                        <div className="flex gap-2">
                                            <button 
                                                title="Activate"
                                                onClick={() => onStatusChange(row.id, "Active")}
                                                className={`p-1.5 rounded-lg border transition-all ${
                                                    row.status === "Active" 
                                                        ? "bg-slate-50 text-slate-300 border-slate-100 cursor-not-allowed" 
                                                        : "bg-green-50 text-green-600 border-green-100 hover:bg-green-600 hover:text-white"
                                                }`}
                                                disabled={row.status === "Active"}
                                            >
                                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                                </svg>
                                            </button>
                                            <button 
                                                title="Pause"
                                                onClick={() => onStatusChange(row.id, "Paused")}
                                                className={`p-1.5 rounded-lg border transition-all ${
                                                    row.status === "Paused" 
                                                        ? "bg-slate-50 text-slate-300 border-slate-100 cursor-not-allowed" 
                                                        : "bg-amber-50 text-amber-600 border-amber-100 hover:bg-amber-500 hover:text-white"
                                                }`}
                                                disabled={row.status === "Paused"}
                                            >
                                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                </svg>
                                            </button>
                                        </div>
                                    </td>

                                    <td className='px-6 py-4 text-sm text-slate-600 font-mono'>{row.userId}</td>
                                    <td className='px-6 py-4 text-sm text-slate-600 font-mono'>{row.password}</td>
                                    
                                    <td className='px-6 py-4 text-center'>
                                        <button 
                                            onClick={() => navigate(`/crew/${row.id}`)}
                                            className='inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1C9290] bg-[#1C9290]/10 rounded-lg hover:bg-[#1C9290] hover:text-white transition-all'
                                        >
                                            View
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
            {data.length === 0 && (
                <div className="py-20 text-center text-slate-400 italic bg-slate-50/30">
                    No crew members found matching the selected filters.
                </div>
            )}
        </div>
    );
};

export default CrewTable;