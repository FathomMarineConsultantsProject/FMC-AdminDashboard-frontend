import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface CrewMember {
    id: string;
    seafarer_id: string;
    name: string;
    trip: string;
    status: string;
    rank: string;
    userId: string;
    password: string;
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

    // Selection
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
    const handleMassStatusChange = (uiStatus: 'Active' | 'Paused') => {
        if (selectedIds.length === 0) {
            alert('Please select users first.');
            return;
        }
        onBulkStatusChange(selectedIds, uiStatus);
        setSelectedIds([]);
    };

    return (
        <div className="bg-white rounded-2xl shadow-md overflow-hidden">
            {/* Mass Action Bar */}
            {selectedIds.length > 0 && (
                <div className="bg-slate-50 px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <span className="text-sm font-semibold text-black">
                        {selectedIds.length} crew member
                        {selectedIds.length > 1 ? 's' : ''} selected
                    </span>

                    <div className="flex gap-2">
                        <button
                            onClick={() => handleMassStatusChange('Active')}
                            className="px-5 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white text-sm font-semibold shadow-sm transition"
                        >
                            Mass Activate
                        </button>
                        <button
                            onClick={() => handleMassStatusChange('Paused')}
                            className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold shadow-sm transition"
                        >
                            Mass Pause
                        </button>
                    </div>
                </div>
            )}

            <div className="overflow-x-auto">
                <table className="w-full min-w-[1050px]">
                    {/* HEADER */}
                    <thead className="bg-slate-50">
                        <tr className="text-left text-sm font-bold text-black uppercase tracking-wide">
                            <th className="px-6 py-4 w-10">
                                <input
                                    type="checkbox"
                                    checked={data.length > 0 && selectedIds.length === data.length}
                                    onChange={toggleAll}
                                    className="h-4 w-4 rounded border-slate-300 cursor-pointer"
                                />
                            </th>
                            <th className="px-6 py-4">Seafarer ID</th>
                            <th className="px-6 py-4">Name</th>
                            <th className="px-6 py-4">Trips</th>
                            <th className="px-6 py-4">Rank</th>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4">Action</th>
                            <th className="px-6 py-4">Username</th>
                            <th className="px-6 py-4">Password</th>
                            <th className="px-6 py-4 text-center">Logs</th>
                        </tr>
                    </thead>

                    {/* BODY */}
                    <tbody className="divide-y divide-slate-100">
                        {data.map((row) => {
                            const isSelected = selectedIds.includes(row.id);

                            return (
                                <tr
                                    key={row.id}
                                    className={`${isSelected ? 'bg-slate-50' : 'bg-white'
                                        } hover:bg-slate-50 transition`}
                                >
                                    <td className="px-6 py-4">
                                        <input
                                            type="checkbox"
                                            checked={isSelected}
                                            onChange={() => toggleOne(row.id)}
                                            className="h-4 w-4 rounded border-slate-300 cursor-pointer"
                                        />
                                    </td>

                                    <td className="px-6 py-4 text-sm font-medium text-black">
                                        {row.seafarer_id}
                                    </td>

                                    <td className="px-6 py-4 text-sm font-semibold text-black">
                                        {row.name}
                                    </td>

                                    <td className="px-6 py-4 text-sm font-semibold text-black">
                                        {row.trip}
                                    </td>

                                    <td className="px-6 py-4 text-sm text-black">
                                        {row.rank}
                                    </td>

                                    <td className="px-6 py-4">
                                        <span
                                            className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wide ${row.status === 'Active'
                                                    ? 'bg-green-50 text-green-700'
                                                    : 'bg-amber-50 text-amber-700'
                                                }`}
                                        >
                                            {row.status}
                                        </span>
                                    </td>

                                    {/* ACTION BUTTONS (RESTORED) */}
                                    <td className="px-6 py-4">
                                        <div className="flex gap-2">
                                            <button
                                                title="Activate"
                                                onClick={() => onStatusChange(row.id, 'Active')}
                                                disabled={row.status === 'Active'}
                                                className={`h-9 w-9 rounded-xl flex items-center justify-center transition shadow-sm ${row.status === 'Active'
                                                        ? 'bg-slate-100 text-slate-300 cursor-not-allowed'
                                                        : 'bg-green-600 text-white hover:bg-green-700'
                                                    }`}
                                            >
                                                <svg
                                                    className="w-4 h-4"
                                                    fill="none"
                                                    viewBox="0 0 24 24"
                                                    stroke="currentColor"
                                                >
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth={2.5}
                                                        d="M5 13l4 4L19 7"
                                                    />
                                                </svg>
                                            </button>

                                            <button
                                                title="Pause"
                                                onClick={() => onStatusChange(row.id, 'Paused')}
                                                disabled={row.status === 'Paused'}
                                                className={`h-9 w-9 rounded-xl flex items-center justify-center transition shadow-sm ${row.status === 'Paused'
                                                        ? 'bg-slate-100 text-slate-300 cursor-not-allowed'
                                                        : 'bg-amber-500 text-white hover:bg-amber-600'
                                                    }`}
                                            >
                                                <svg
                                                    className="w-4 h-4"
                                                    fill="none"
                                                    viewBox="0 0 24 24"
                                                    stroke="currentColor"
                                                >
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth={2.5}
                                                        d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z"
                                                    />
                                                </svg>
                                            </button>
                                        </div>
                                    </td>

                                    <td className="px-6 py-4 text-sm text-black font-mono">
                                        {row.userId}
                                    </td>

                                    <td className="px-6 py-4 text-sm text-black font-mono">
                                        {row.password}
                                    </td>

                                    <td className="px-6 py-4 text-center">
                                        <button
                                            onClick={() => navigate(`/crew/${row.id}`)}
                                            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm transition"
                                        >
                                            Logs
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
