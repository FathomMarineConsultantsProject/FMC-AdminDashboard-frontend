import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    BarChart,
    Bar
} from 'recharts';

// --- Mock Data ---
const completionData = [
    { month: 'Jan', completion: 65, target: 80 },
    { month: 'Feb', completion: 72, target: 80 },
    { month: 'Mar', completion: 78, target: 80 },
    { month: 'Apr', completion: 85, target: 85 },
    { month: 'May', completion: 89, target: 85 },
    { month: 'Jun', completion: 94, target: 90 },
];

const AnalyticsDashboard = () => {
    return (
        <div className="w-full font-sans text-slate-900 pb-12 max-w-7xl mx-auto">
            
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-slate-950">Analytics Overview</h1>
                <p className="text-sm text-slate-500 font-medium mt-1">
                    Monitor fleet performance, crew metrics, and training program completion.
                </p>
            </div>

            {/* KPI Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                
                {/* KPI 1: Total Ships */}
                <div className="bg-red-50 p-6 rounded-xl border border-blue-100 shadow-sm flex flex-col transition-all hover:shadow-md">
                    <div className="flex justify-between items-start mb-4">
                        <div className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center text-blue-600 text-lg">
                            🚢
                        </div>
                        <span className="text-xs font-bold text-blue-700 bg-blue-100/70 px-2 py-1 rounded-full">
                            +2 This Year
                        </span>
                    </div>
                    <span className="text-xs font-bold text-blue-400 uppercase tracking-wider mb-1">Total Ships</span>
                    <span className="text-3xl font-black text-slate-800">42</span>
                </div>

                {/* KPI 2: Active Seafarers */}
                <div className="bg-indigo-50 p-6 rounded-xl border border-indigo-100 shadow-sm flex flex-col transition-all hover:shadow-md">
                    <div className="flex justify-between items-start mb-4">
                        <div className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center text-indigo-600 text-lg">
                            👥
                        </div>
                        <span className="text-xs font-bold text-indigo-700 bg-indigo-100/70 px-2 py-1 rounded-full">
                            +5% M/M
                        </span>
                    </div>
                    <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1">Active Seafarers</span>
                    <span className="text-3xl font-black text-slate-800">1,250</span>
                </div>

                {/* KPI 3: Fleet Size (Tonnage/Capacity) */}
                <div className="bg-amber-50 p-6 rounded-xl border border-amber-100 shadow-sm flex flex-col transition-all hover:shadow-md">
                    <div className="flex justify-between items-start mb-4">
                        <div className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center text-amber-600 text-lg">
                            ⚓
                        </div>
                        <span className="text-xs font-bold text-amber-700 bg-amber-100/70 px-2 py-1 rounded-full">
                            Stable
                        </span>
                    </div>
                    <span className="text-xs font-bold text-amber-500 uppercase tracking-wider mb-1">Fleet Size (GT)</span>
                    <span className="text-3xl font-black text-slate-800">1.5M</span>
                </div>

                {/* KPI 4: % Completion */}
                <div className="bg-emerald-50 p-6 rounded-xl border border-emerald-100 shadow-sm flex flex-col transition-all hover:shadow-md">
                    <div className="flex justify-between items-start mb-4">
                        <div className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center text-emerald-600 text-lg">
                            📈
                        </div>
                        <span className="text-xs font-bold text-emerald-700 bg-emerald-100/70 px-2 py-1 rounded-full">
                            On Track
                        </span>
                    </div>
                    <span className="text-xs font-bold text-emerald-500 uppercase tracking-wider mb-1">Training Completion</span>
                    <span className="text-3xl font-black text-slate-800">94%</span>
                </div>

            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Main Line Chart (Spans 2 columns on large screens) */}
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm col-span-1 lg:col-span-2">
                    <div className="mb-6">
                        <h2 className="text-lg font-bold text-slate-900">Training Completion Trend</h2>
                        <p className="text-sm text-slate-500">Actual vs Target completion rate over the last 6 months.</p>
                    </div>
                    <div className="h-72 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={completionData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                <XAxis 
                                    dataKey="month" 
                                    axisLine={false} 
                                    tickLine={false} 
                                    tick={{ fill: '#64748b', fontSize: 12 }} 
                                    dy={10}
                                />
                                <YAxis 
                                    axisLine={false} 
                                    tickLine={false} 
                                    tick={{ fill: '#64748b', fontSize: 12 }}
                                    dx={-10}
                                    domain={[0, 100]}
                                />
                                <Tooltip 
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                />
                                <Line 
                                    type="monotone" 
                                    dataKey="completion" 
                                    name="Actual %"
                                    stroke="#2563eb" 
                                    strokeWidth={3} 
                                    dot={{ r: 4, strokeWidth: 2 }} 
                                    activeDot={{ r: 6 }} 
                                />
                                <Line 
                                    type="monotone" 
                                    dataKey="target" 
                                    name="Target %"
                                    stroke="#94a3b8" 
                                    strokeWidth={2} 
                                    strokeDasharray="4 4" 
                                    dot={false} 
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Secondary Bar Chart (Spans 1 column) */}
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm col-span-1">
                    <div className="mb-6">
                        <h2 className="text-lg font-bold text-slate-900">Module Breakdown</h2>
                        <p className="text-sm text-slate-500">Completion by category.</p>
                    </div>
                    <div className="h-72 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart 
                                data={[
                                    { category: 'Safety', value: 98 },
                                    { category: 'Enviro', value: 85 },
                                    { category: 'Tech', value: 76 },
                                ]} 
                                layout="vertical"
                                margin={{ top: 0, right: 0, bottom: 0, left: -20 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#e2e8f0" />
                                <XAxis type="number" hide />
                                <YAxis dataKey="category" type="category" axisLine={false} tickLine={false} tick={{ fill: '#475569', fontSize: 12, fontWeight: 600 }} />
                                <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0' }} />
                                <Bar dataKey="value" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={24} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default AnalyticsDashboard;