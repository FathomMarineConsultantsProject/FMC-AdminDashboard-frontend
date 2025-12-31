import React from 'react';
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
    status: string;
    rank: string;
    company: string;
}

interface CrewTableProps {
    data: CrewMember[];
    onStatusChange: (dbId: string, newStatus: string) => void;
}

const CrewTable: React.FC<CrewTableProps> = ({ data, onStatusChange }) => {
    const navigate = useNavigate();

    return (
        <div className='bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden'>
            <div className='overflow-x-auto'>
                <table className='w-full min-w-[1000px]'>
                    <thead className='bg-slate-50 border-b border-slate-200'>
                        <tr className="text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                            <th className='px-6 py-4'>Seafarer ID</th>
                            <th className='px-6 py-4'>Name</th>
                            <th className='px-6 py-4'>Trip</th>
                            <th className='px-6 py-4'>Rank</th>
                            <th className='px-6 py-4'>Embarkation</th>
                            <th className='px-6 py-4'>Disembarkation</th>
                            <th className='px-6 py-4'>Status</th>
                            <th className='px-6 py-4'>Username</th>
                            <th className='px-6 py-4'>Password</th>
                            <th className='px-6 py-4 text-center'>Actions</th>
                        </tr>
                    </thead>

                    <tbody className='divide-y divide-slate-100'>
                        {data.map((row) => (
                            <tr key={row.id} className='hover:bg-slate-50 transition-colors group'>
                                <td className='px-6 py-4 text-sm text-slate-600'>{row.seafarer_id}</td>
                                <td className='px-6 py-4 text-sm font-bold text-[#043E52]'>{row.name}</td>
                                <td className='px-6 py-4 text-sm text-slate-600'>{row.trip}</td>
                                <td className='px-6 py-4 text-sm text-slate-600'>{row.rank}</td>
                                <td className='px-6 py-4 text-sm text-slate-600'>{row.embark}</td>
                                <td className='px-6 py-4 text-sm text-slate-600'>{row.disembark}</td>
                                <td className='px-6 py-4'>
                                    <select
                                        value={row.status}
                                        onChange={(e) => onStatusChange(row.id, e.target.value)}
                                        className='bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs font-medium focus:ring-1 focus:ring-[#1C9290] outline-none cursor-pointer'
                                    >
                                        <option value="Onboard">Onboard</option>
                                        <option value="On Leave">On Leave</option>
                                        <option value="Offboard">Offboard</option>
                                    </select>
                                </td>
                                <td className='px-6 py-4 text-sm text-slate-600 font-mono'>{row.userId}</td>
                                <td className='px-6 py-4 text-sm text-slate-600 font-mono'>{row.password}</td>
                                <td className='px-6 py-4 text-center'>
                                    {/* Styled View Logs Button */}
                                    <button 
                                        onClick={() => navigate(`/crew/${row.id}`)}
                                        className='inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1C9290] bg-[#1C9290]/10 rounded-lg hover:bg-[#1C9290] hover:text-white transition-all duration-200'
                                    >
                                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                        </svg>
                                        View Logs
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default CrewTable;