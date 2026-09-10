import React, { useMemo } from 'react';
import { 
    useExecutiveDashboard, 
    useVesselReadiness 
} from './api';
import { AdminFilters } from './types'; 
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';

interface DashboardTabProps {
    filters: AdminFilters;
}

const Dashboard: React.FC<DashboardTabProps> = ({ filters }) => {
    const { data: dashData, loading: dashLoading } = useExecutiveDashboard(filters);
    const { data: vesselData, loading: vesselLoading } = useVesselReadiness(filters);

    // Sort competency gaps from lowest to highest so the weakest areas stand out
    const sortedGaps = useMemo(() => {
        if (!dashData?.competency_gaps) return [];
        return [...dashData.competency_gaps].sort((a, b) => a.score - b.score);
    }, [dashData]);

    if (dashLoading || vesselLoading) {
        return (
            <div className="flex flex-col items-center justify-center py-20 text-slate-500">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#1C9290] mb-4"></div>
                <p>Loading Dashboard Data...</p>
            </div>
        );
    }

    if (!dashData) {
        return (
            <div className="text-center py-20 text-slate-400">
                Failed to load dashboard data.
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-fade-in">
            {/* --- 1. TOP STAT CARDS --- */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
                    <p className="text-sm text-slate-500 font-medium">Total Seafarers</p>
                    <p className="text-3xl font-bold text-slate-800 mt-1">{dashData.total_seafarers}</p>
                </div>
                
                <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100 shadow-sm">
                    <p className="text-sm text-emerald-700 font-medium">Fully Ready</p>
                    <div className="flex items-end gap-2 mt-1">
                        <p className="text-3xl font-bold text-emerald-700">{dashData.ready.count}</p>
                        <p className="text-sm font-semibold text-emerald-600 mb-1">({dashData.ready.percentage}%)</p>
                    </div>
                </div>

                <div className="bg-amber-50 p-4 rounded-xl border border-amber-100 shadow-sm">
                    <p className="text-sm text-amber-700 font-medium">Conditionally Ready</p>
                    <p className="text-3xl font-bold text-amber-700 mt-1">{dashData.conditionally_ready.count}</p>
                </div>

                <div className="bg-red-50 p-4 rounded-xl border border-red-100 shadow-sm">
                    <p className="text-sm text-red-700 font-medium">Not Ready (Hard Stop)</p>
                    <p className="text-3xl font-bold text-red-700 mt-1">{dashData.not_ready.count}</p>
                </div>
            </div>

            {/* --- 2. CHARTS SECTION --- */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* CHART A: Vessel Readiness Breakdown */}
                <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
                    <h3 className="text-lg font-bold text-slate-800 mb-1">Fleet Readiness</h3>
                    <p className="text-sm text-slate-500 mb-6">Average compliance score by vessel</p>
                    
                    <div className="h-[300px] w-full">
                        {vesselData && vesselData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={vesselData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                                    <XAxis type="number" domain={[0, 100]} />
                                    <YAxis dataKey="vessel" type="category" width={120} tick={{ fontSize: 12 }} />
                                    <Tooltip 
                                        formatter={(value: number) => [`${value}%`, 'Readiness Score']}
                                        cursor={{ fill: '#f1f5f9' }}
                                    />
                                    <Bar dataKey="readiness" fill="#1C9290" radius={[0, 4, 4, 0]} barSize={20} />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-full flex items-center justify-center text-slate-400">
                                No vessel data available.
                            </div>
                        )}
                    </div>
                </div>

                {/* CHART B: Competency Gap Analysis */}
                <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
                    <h3 className="text-lg font-bold text-slate-800 mb-1">Competency Gap Analysis</h3>
                    <p className="text-sm text-slate-500 mb-6">Fleet average completion by department</p>
                    
                    <div className="h-[300px] w-full">
                        {sortedGaps.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <RadarChart cx="50%" cy="50%" outerRadius="70%" data={sortedGaps}>
                                    <PolarGrid stroke="#e2e8f0" />
                                    <PolarAngleAxis dataKey="domain" tick={{ fill: '#64748b', fontSize: 11 }} />
                                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#94a3b8' }} />
                                    <Radar 
                                        name="Compliance %" 
                                        dataKey="score" 
                                        stroke="#1C9290" 
                                        fill="#1C9290" 
                                        fillOpacity={0.5} 
                                    />
                                    <Tooltip formatter={(value: number) => [`${value}%`, 'Completion']} />
                                </RadarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-full flex items-center justify-center text-slate-400">
                                No competency data available.
                            </div>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Dashboard;