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
    status: string; // "Onboard" or "Offboard" from DB
    rank: string;
    company: string;
}

interface CrewTableProps {
    data: CrewMember[];
    onStatusChange: (dbId: string, newStatus: string) => void;
}

const CrewTable: React.FC<CrewTableProps> = ({ data, onStatusChange }) => {
    const navigate = useNavigate();
    const [selectedIds, setSelectedIds] = useState<string[]>([]);

    // --- Status Mapping Helpers ---
    // Maps DB -> UI
    const getDisplayStatus = (status: string) => {
        const s = status?.toLowerCase();
        if (s === "onboard") return "Active";
        if (s === "offboard") return "Paused";
        return status; // Fallback
    };

    // Maps UI Action -> DB Value
    const DB_STATUS = {
        ACTIVE: "Onboard",
        PAUSED: "Offboard"
    };

    // --- Selection Logic ---
    const toggleOne = (id: string) => {
        setSelectedIds(prev => 
            prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
        );
    };

    const toggleAll = () => {
        if (selectedIds.length === data.length) {
            setSelectedIds([]);
        } else {
            setSelectedIds(data.map(row => row.id));
        }
    };

    const handleMassStatusChange = (uiStatus: "Active" | "Paused") => {
        const dbValue = uiStatus === "Active" ? DB_STATUS.ACTIVE : DB_STATUS.PAUSED;
        if (selectedIds.length === 0) return alert("Please select users first.");
        
        selectedIds.forEach(id => onStatusChange(id, dbValue));
        setSelectedIds([]); // Clear selection after mass update
    };

    return (
        <div className='bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden'>
            
            {/* Mass Action Toolbar */}
            {selectedIds.length > 0 && (
                <div className="bg-slate-50 p-4 border-b border-slate-200 flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-600">
                        {selectedIds.length} users selected
                    </span>
                    <div className="flex gap-3">
                        <button 
                            onClick={() => handleMassStatusChange("Active")}
                            className="px-4 py-1.5 bg-green-600 text-white text-xs font-bold rounded-lg hover:bg-green-700"
                        >
                            Mass Activate
                        </button>
                        <button 
                            onClick={() => handleMassStatusChange("Paused")}
                            className="px-4 py-1.5 bg-amber-500 text-white text-xs font-bold rounded-lg hover:bg-amber-600"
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
                            <th className='px-6 py-4'>
                                <input 
                                    type="checkbox" 
                                    checked={data.length > 0 && selectedIds.length === data.length}
                                    onChange={toggleAll}
                                    className="rounded border-slate-300 text-[#1C9290] focus:ring-[#1C9290]"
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
                            <th className='px-6 py-4 text-center'>View Logs</th>
                        </tr>
                    </thead>

                    <tbody className='divide-y divide-slate-100'>
                        {data.map((row) => {
                            const currentDisplayStatus = getDisplayStatus(row.status);
                            const isSelected = selectedIds.includes(row.id);

                            return (
                                <tr key={row.id} className={`hover:bg-slate-50 transition-colors ${isSelected ? 'bg-slate-50' : ''}`}>
                                    <td className='px-6 py-4'>
                                        <input 
                                            type="checkbox" 
                                            checked={isSelected}
                                            onChange={() => toggleOne(row.id)}
                                            className="rounded border-slate-300 text-[#1C9290] focus:ring-[#1C9290]"
                                        />
                                    </td>
                                    <td className='px-6 py-4 text-sm text-slate-600'>{row.seafarer_id}</td>
                                    <td className='px-6 py-4 text-sm font-bold text-[#043E52]'>{row.name}</td>
                                    <td className='px-6 py-4 text-sm text-slate-600'>{row.trip}</td>
                                    <td className='px-6 py-4 text-sm text-slate-600'>{row.rank}</td>
                                    
                                    {/* UI Display Status */}
                                    <td className='px-6 py-4'>
                                        <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${
                                            currentDisplayStatus === "Active" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"
                                        }`}>
                                            {currentDisplayStatus}
                                        </span>
                                    </td>

                                    {/*Send Onboard/Offboard */}
                                    <td className='px-6 py-4'>
                                        <div className="flex gap-2">
                                            <button 
                                                onClick={() => onStatusChange(row.id, DB_STATUS.ACTIVE)}
                                                className={`p-1 rounded hover:bg-green-50 text-green-600 ${currentDisplayStatus === "Active" ? "opacity-20 cursor-default" : ""}`}
                                                disabled={currentDisplayStatus === "Active"}
                                            >
                                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                                </svg>
                                            </button>
                                            <button 
                                                onClick={() => onStatusChange(row.id, DB_STATUS.PAUSED)}
                                                className={`p-1 rounded hover:bg-amber-50 text-amber-600 ${currentDisplayStatus === "Paused" ? "opacity-20 cursor-default" : ""}`}
                                                disabled={currentDisplayStatus === "Paused"}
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