import React, { useState } from 'react';
import { useSeafarersList } from './api';
import { AdminFilters } from './types';

interface ReadinessTabProps {
    filters: AdminFilters;
}

const Readiness: React.FC<ReadinessTabProps> = ({ filters }) => {
    // Local state to toggle between readiness statuses
    const [statusFilter, setStatusFilter] = useState<string>('');

    // Fetch data using both the parent filters (ship/company) AND the local status filter
    const { data: seafarers, loading } = useSeafarersList({
        ...filters,
        status: statusFilter
    });

    // Helper function to render the correct badge style (case/format-safe)
    const getStatusBadge = (status: string) => {
        const normalized = (status || '').trim().toLowerCase().replace(/[_\s-]+/g, '_');

        switch (normalized) {
            case 'ready':
                return (
                    <span className="inline-flex items-center px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-md text-xs font-bold uppercase tracking-wide">
                        {status || 'Ready'}
                    </span>
                );
            case 'conditionally_ready':
            case 'conditional':
                return (
                    <span className="inline-flex items-center px-2.5 py-1 bg-amber-50 text-amber-700 border border-amber-200 rounded-md text-xs font-bold uppercase tracking-wide">
                        {status || 'Conditionally Ready'}
                    </span>
                );
            case 'not_ready':
            case 'hard_stop':
                return (
                    <span className="inline-flex items-center px-2.5 py-1 bg-red-50 text-red-700 border border-red-200 rounded-md text-xs font-bold uppercase tracking-wide">
                        {status || 'Not Ready'}
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center px-2.5 py-1 bg-slate-50 text-slate-700 border border-slate-200 rounded-md text-xs font-bold uppercase tracking-wide">
                        {status || 'Unknown'}
                    </span>
                );
        }
    };

    return (
        <div className="space-y-6 animate-fade-in">
            {/* --- 1. STATUS TOGGLE BUTTONS --- */}
            <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-4">
                <button
                    onClick={() => setStatusFilter('')}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-colors cursor-pointer ${
                        statusFilter === '' ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                >
                    All Seafarers
                </button>
                <button
                    onClick={() => setStatusFilter('ready')}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-colors cursor-pointer ${
                        statusFilter === 'ready' ? 'bg-emerald-600 text-white' : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                    }`}
                >
                    Ready
                </button>
                <button
                    onClick={() => setStatusFilter('conditionally_ready')}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-colors cursor-pointer ${
                        statusFilter === 'conditionally_ready' ? 'bg-amber-500 text-white' : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                    }`}
                >
                    Conditionally Ready
                </button>
                <button
                    onClick={() => setStatusFilter('not_ready')}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-colors cursor-pointer ${
                        statusFilter === 'not_ready' ? 'bg-red-600 text-white' : 'bg-red-50 text-red-700 hover:bg-red-100'
                    }`}
                >
                    Not Ready (Hard Stop)
                </button>
            </div>

            {/* --- 2. SEAFARERS TABLE --- */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20 text-slate-500">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#1C9290] mb-4"></div>
                        <p>Loading seafarer readiness data...</p>
                    </div>
                ) : !seafarers || seafarers.length === 0 ? (
                    <div className="text-center py-20 text-slate-400">
                        No seafarers found for this filter combination.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-slate-50 border-b border-slate-200">
                                <tr className="text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                                    <th className="px-6 py-4">Seafarer Name</th>
                                    <th className="px-6 py-4">Rank</th>
                                    <th className="px-6 py-4">Vessel</th>
                                    <th className="px-6 py-4 text-center">Compliance Score</th>
                                    <th className="px-6 py-4 text-center">Clearance Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {seafarers.map((user) => (
                                    <tr key={user.user_id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-6 py-4 text-sm font-medium text-slate-900">
                                            {user.name}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-600">
                                            <span className="px-2 py-0.5 bg-slate-100 border border-slate-200 rounded font-medium text-xs">
                                                {user.rank || 'N/A'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-600">
                                            {user.vessel || 'Unassigned'}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-center">
                                            <span className="font-bold text-slate-700">
                                                {Number(user.compliance_score || 0).toFixed(0)}%
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-center">
                                            {getStatusBadge(user.calculated_status)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Readiness;