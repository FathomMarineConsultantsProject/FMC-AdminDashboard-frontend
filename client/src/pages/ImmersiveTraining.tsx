import { useState } from 'react';
import { Bot, CheckSquare } from 'lucide-react';
import VRScenarios from '@/features/immersive/VRScenarios';
import ActiveSession from '@/features/immersive/ActiveSession';
import Equipment from '@/features/immersive/Equipment';
import Performance from '@/features/immersive/Performance';

const ImmersiveTraining = () => {
    const [activeTab, setActiveTab] = useState('scenarios');

    // 👉 1. GET THE STRING ROLE FROM LOCAL STORAGE
    const storedRole = localStorage.getItem("role");

    // 👉 2. MAP THE STRING TO THE NUMERIC ID EXPECTED BY THE COMPONENTS
    let currentUserRoleId = 4; // Default to Crew
    if (storedRole === "super_admin") {
        currentUserRoleId = 1;
    } else if (storedRole === "admin") {
        currentUserRoleId = 2;
    } else if (storedRole === "manager") {
        currentUserRoleId = 3;
    }

    const tabs = [
        { id: 'scenarios', label: 'VR Scenarios' },
        { id: 'session', label: 'Active Session' },
        { id: 'equipment', label: 'Equipment' },
        { id: 'performance', label: 'Performance' }
    ];

    return (
        <div className="min-h-screen bg-slate-50 p-6 md:p-8 font-sans text-slate-800">
            <div className="max-w-[1400px] mx-auto">
                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900">Immersive Training Simulator</h1>
                        <p className="text-slate-500 mt-1">Advanced immersive training for maritime safety scenarios</p>
                    </div>
                    {/* <div className="flex items-center gap-3">
                        <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors shadow-sm">
                            <Bot className="w-4 h-4" />
                            AI Assistant
                        </button>
                        <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 rounded-lg text-sm font-semibold text-white hover:bg-blue-700 transition-colors shadow-sm">
                            <CheckSquare className="w-4 h-4" />
                            Equipment Check
                        </button>
                    </div> */}
                </div>

                {/* Tabs */}
                <div className="flex bg-transparent rounded-xl p-1 mb-6 border-b border-slate-200 gap-2 overflow-x-auto no-scrollbar">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex-1 min-w-[150px] py-2.5 text-sm font-medium rounded-lg transition-all text-center ${
                                activeTab === tab.id
                                    ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
                                    : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100/50'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Content Area */}
                <div className="mt-6">
                    {/* The correctly mapped numeric ID is now passed down! */}
                    {activeTab === 'scenarios' && <VRScenarios currentUserRoleId={currentUserRoleId} />}
                    {activeTab === 'equipment' && <Equipment currentUserRoleId={currentUserRoleId} />}
                    
                    {activeTab === 'session' && <ActiveSession />}
                    {activeTab === 'performance' && <Performance />}
                </div>
            </div>
        </div>
    );
};

export default ImmersiveTraining;