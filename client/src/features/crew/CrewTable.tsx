import React from 'react';

interface CrewMember {
    id: string;          // Database user_id (numeric string)
    seafarer_id: string;  // Display ID (e.g., S001)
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
    return (
        <div className='bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden'>
            <div className='overflow-x-auto'>
                <table className='w-full min-w-[1000px]'>
                    <thead className='bg-slate-50 border-b border-slate-200'>
                        <tr className="text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                            <th className='px-6 py-4'>Seafarer ID</th>
                            <th className='px-6 py-4'>Name</th>
                            <th className='px-6 py-4'>Trip</th>
                            <th className='px-6 py-4'>Embarkation</th>
                            <th className='px-6 py-4'>Rank</th>
                            <th className='px-6 py-4'>Disembarkation</th>
                            <th className='px-6 py-4'>Status</th>
                            <th className='px-6 py-4'>UserId</th>
                            <th className='px-6 py-4'>Password</th>
                        </tr>
                    </thead>

                    <tbody className='divide-y divide-slate-100'>
                        {data.map((row) => (
                            <tr key={row.id} className='hover:bg-slate-50 transition-colors'>
                                {/* Display the readable Seafarer ID string */}
                                <td className='px-6 py-4 text-sm text-slate-600'>{row.seafarer_id}</td>
                                <td className='px-6 py-4 text-sm font-bold text-[#043E52]'>{row.name}</td>
                                <td className='px-6 py-4 text-sm text-slate-600'>{row.trip}</td>
                                <td className='px-6 py-4 text-sm text-slate-600'>{row.embark}</td>
                                <td className='px-6 py-4 text-sm text-slate-600'>{row.rank}</td>
                                <td className='px-6 py-4 text-sm text-slate-600'>{row.disembark}</td>
                                <td className='px-6 py-4'>
                                    <select
                                        value={row.status}
                                        // Pass numeric PK (row.id) to satisfy backend parseInt
                                        onChange={(e) => onStatusChange(row.id, e.target.value)}
                                        className='bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs font-medium focus:ring-1 focus:ring-[#1C9290] outline-none cursor-pointer'
                                    >
                                        <option value="Onboard">Onboard</option>
                                        <option value="On Leave">On Leave</option>
                                        <option value="Offboard">Offboard</option>
                                    </select>
                                </td>
                                <td className='px-6 py-4 text-sm text-slate-600'>{row.userId}</td>
                                <td className='px-6 py-4 text-sm text-slate-600 font-mono'>{row.password}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default CrewTable;