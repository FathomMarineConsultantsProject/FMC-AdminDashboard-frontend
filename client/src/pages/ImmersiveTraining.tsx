import { useState } from 'react';
import VRScenarios from '@/features/immersive/VRScenarios';
import ActiveSession from '@/features/immersive/ActiveSession';
import Equipment from '@/features/immersive/Equipment';
import Performance from '@/features/immersive/Performance';

const ImmersiveTraining = () => {
    const [activeTab, setActiveTab] = useState('scenarios');

    const storedRole = localStorage.getItem("role");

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
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900">Immersive Training Simulator</h1>
                        <p className="text-slate-500 mt-1">Advanced immersive training for maritime safety scenarios</p>
                    </div>
                </div>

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

                <div className="mt-6">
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