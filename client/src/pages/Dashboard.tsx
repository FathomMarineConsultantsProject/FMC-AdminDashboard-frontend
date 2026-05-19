
import { useNavigate } from 'react-router-dom';

// --- Mock Data ---
const recentActivities = [
    { id: 1, type: 'incident', text: 'New High severity incident reported on Ship 97', time: '2 hours ago', icon: '🚨', color: 'bg-red-100 text-red-600' },
    { id: 2, type: 'training', text: 'Deck Crew completed "Hazardous Materials Handling"', time: '5 hours ago', icon: '✅', color: 'bg-emerald-100 text-emerald-600' },
    { id: 3, type: 'system', text: 'New training module "Spill Response v2" published', time: '1 day ago', icon: '📢', color: 'bg-blue-100 text-blue-600' },
    { id: 4, type: 'incident', text: 'Incident INC-002 status changed to "Resolved"', time: '1 day ago', icon: '🔄', color: 'bg-slate-100 text-slate-600' },
];

const pendingTasks = [
    { id: 1, task: 'Review Engine Room Fire Incident', due: 'Today', priority: 'High' },
    { id: 2, task: 'Assign Q3 Safety Compliance Training', due: 'Tomorrow', priority: 'Medium' },
    { id: 3, task: 'Update Crew Roster for Ship 42', due: 'In 3 days', priority: 'Low' },
];

const Dashboard = () => {
    const navigate = useNavigate();

    return (
        <div className="w-full font-sans text-slate-900 pb-12 max-w-7xl mx-auto">
            
            {/* Welcome Banner */}
            <div className="bg-gradient-to-r from-blue-700 to-blue-900 rounded-2xl p-8 mb-8 text-white shadow-md flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
                <div>
                    <h1 className="text-3xl font-bold mb-2">Welcome back, Admin 👋</h1>
                    <p className="text-blue-100">Here is what's happening across your fleet today.</p>
                </div>
                <div className="text-right">
                    <p className="text-sm text-blue-200 font-medium mb-1">System Status</p>
                    <div className="flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-lg backdrop-blur-sm">
                        <div className="w-2.5 h-2.5 bg-emerald-400 rounded-full animate-pulse"></div>
                        <span className="text-sm font-bold text-white">All Systems Operational</span>
                    </div>
                </div>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between hover:border-blue-300 transition-colors cursor-pointer" onClick={() => navigate('/incidents')}>
                    <div>
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Open Incidents</span>
                        <span className="text-2xl font-black text-slate-800">14</span>
                    </div>
                    <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center text-xl border border-red-100">🚨</div>
                </div>

                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between hover:border-blue-300 transition-colors cursor-pointer" onClick={() => navigate('/analytics')}>
                    <div>
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Training Pending</span>
                        <span className="text-2xl font-black text-slate-800">89</span>
                    </div>
                    <div className="w-12 h-12 rounded-full bg-amber-50 flex items-center justify-center text-xl border border-amber-100">⏳</div>
                </div>

                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between hover:border-blue-300 transition-colors cursor-pointer">
                    <div>
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Active Modules</span>
                        <span className="text-2xl font-black text-slate-800">32</span>
                    </div>
                    <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-xl border border-blue-100">📚</div>
                </div>

                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between hover:border-blue-300 transition-colors cursor-pointer">
                    <div>
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Fleet Compliance</span>
                        <span className="text-2xl font-black text-slate-800">92%</span>
                    </div>
                    <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center text-xl border border-emerald-100">🛡️</div>
                </div>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Left Column: Quick Actions & Pending Tasks (Spans 1 column) */}
                <div className="space-y-6">
                    
                    {/* Quick Actions */}
                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                        <h2 className="text-lg font-bold text-slate-900 mb-4">Quick Actions</h2>
                        <div className="flex flex-col gap-3">
                            <button 
                                onClick={() => navigate('/incidents/report')}
                                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-50 text-blue-700 font-bold rounded-lg hover:bg-blue-100 transition-colors border border-blue-100"
                            >
                                <span>+</span> Report Incident
                            </button>
                            <button 
                              onClick={() => navigate('/training/createTraining')}
                              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-50 text-slate-700 font-bold rounded-lg hover:bg-slate-100 transition-colors border border-slate-200">
                                <span>🎓</span> Create Training Module
                            </button>
                            <button 
                              onClick={() => navigate('/crew')}
                              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-50 text-slate-700 font-bold rounded-lg hover:bg-slate-100 transition-colors border border-slate-200">
                                <span>🚢</span> View Fleet Status
                            </button>
                        </div>
                    </div>

                    {/* Pending Tasks */}
                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                        <h2 className="text-lg font-bold text-slate-900 mb-4">Pending Tasks</h2>
                        <div className="space-y-4">
                            {pendingTasks.map((task) => (
                                <div key={task.id} className="flex items-start justify-between border-b border-slate-100 pb-3 last:border-0 last:pb-0">
                                    <div>
                                        <p className="text-sm font-bold text-slate-800">{task.task}</p>
                                        <p className="text-xs text-slate-500 mt-0.5">Due: {task.due}</p>
                                    </div>
                                    <span className={`text-[10px] uppercase font-bold px-2 py-1 rounded ${
                                        task.priority === 'High' ? 'bg-red-100 text-red-700' :
                                        task.priority === 'Medium' ? 'bg-amber-100 text-amber-700' :
                                        'bg-slate-100 text-slate-600'
                                    }`}>
                                        {task.priority}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                </div>

                {/* Right Column: Activity Feed (Spans 2 columns) */}
                <div className="col-span-1 lg:col-span-2">
                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm h-full">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-lg font-bold text-slate-900">Recent Activity</h2>
                            <button className="text-sm font-bold text-blue-600 hover:text-blue-800">View All</button>
                        </div>
                        
                        <div className="relative border-l-2 border-slate-100 ml-3 md:ml-4 space-y-8 pb-4">
                            {recentActivities.map((activity) => (
                                <div key={activity.id} className="relative pl-6 md:pl-8">
                                    {/* Timeline Node */}
                                    <div className={`absolute -left-[17px] top-1 w-8 h-8 rounded-full flex items-center justify-center text-sm border-2 border-white shadow-sm ${activity.color}`}>
                                        {activity.icon}
                                    </div>
                                    
                                    {/* Content */}
                                    <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 hover:border-slate-200 transition-colors">
                                        <p className="text-sm font-medium text-slate-800">{activity.text}</p>
                                        <span className="text-xs font-medium text-slate-400 mt-1 block">{activity.time}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Dashboard;