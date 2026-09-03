import { useState, useEffect } from 'react';
import { Flame, LifeBuoy, Waves, Navigation, Anchor, Play, Settings, Clock, Users, CloudRain, Moon, Sun, Plus, Loader2 } from 'lucide-react';
import { getScenarios, createScenario, updateScenario } from './api'
import ScenarioModal from './helper/ScenarioModal';

const VRScenarios = ({ currentUserRoleId = 4 }) => {
    const isAdmin = currentUserRoleId === 1 || currentUserRoleId === 2;

    const [scenarios, setScenarios] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    // Modal Control State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState('add');
    const [isSaving, setIsSaving] = useState(false);
    
    const defaultFormData = { 
        id: null, title: '', description: '', difficulty: 'medium', 
        duration_minutes: 20, roles_count: 3, weather: 'Clear', time_of_day: 'Day', learning_objectives: '' 
    };
    const [activeFormData, setActiveFormData] = useState(defaultFormData);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setIsLoading(true);
            const data = await getScenarios();
            setScenarios(data.scenarios);
        } catch (err) {
            setError("Failed to load scenarios.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleOpenAdd = () => {
        setModalMode('add');
        setActiveFormData(defaultFormData);
        setIsModalOpen(true);
    };

    const handleOpenEdit = (scenario) => {
        setModalMode('edit');
        setActiveFormData(scenario);
        setIsModalOpen(true);
    };

    const handleSubmit = async (submittedData) => {
        setIsSaving(true);
        try {
            if (modalMode === 'add') {
                const result = await createScenario(submittedData);
                setScenarios([result.scenario, ...scenarios]);
            } else {
                const result = await updateScenario(submittedData.id, submittedData);
                setScenarios(prev => prev.map(s => s.id === submittedData.id ? { ...s, ...result.scenario } : s));
            }
            setIsModalOpen(false);
        } catch (err) {
            alert(err.message || `Failed to ${modalMode} scenario`);
        } finally {
            setIsSaving(false);
        }
    };

    // --- UI HELPERS ---
    const getScenarioTheme = (title = '') => {
        const t = title.toLowerCase();
        if (t.includes('fire')) return { icon: <Flame className="w-6 h-6 text-white" />, color: 'bg-red-500', border: 'border-red-500' };
        if (t.includes('man over') || t.includes('rescue')) return { icon: <LifeBuoy className="w-6 h-6 text-white" />, color: 'bg-blue-500', border: 'border-blue-500' };
        if (t.includes('flood') || t.includes('water')) return { icon: <Waves className="w-6 h-6 text-white" />, color: 'bg-teal-400', border: 'border-teal-400' };
        if (t.includes('navigat') || t.includes('collision')) return { icon: <Navigation className="w-6 h-6 text-white" />, color: 'bg-amber-400', border: 'border-amber-400' };
        return { icon: <Anchor className="w-6 h-6 text-white" />, color: 'bg-purple-500', border: 'border-purple-500' };
    };

    const getDifficultyTheme = (difficulty = 'medium') => {
        const d = difficulty.toLowerCase();
        if (d === 'easy') return 'bg-green-100 text-green-700';
        if (d === 'extreme') return 'bg-red-100 text-red-700';
        return 'bg-orange-100 text-orange-700'; // medium/hard
    };

    const getWeatherIcon = (weather = '') => {
        const w = weather.toLowerCase();
        if (w.includes('storm') || w.includes('rain') || w.includes('fog')) return <CloudRain className="w-4 h-4" />;
        if (w.includes('sea') || w.includes('wave')) return <Waves className="w-4 h-4" />;
        return <Sun className="w-4 h-4" />;
    };

    if (isLoading) return <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-blue-600" /></div>;
    if (error) return <div className="bg-red-50 text-red-600 p-6 rounded-xl border border-red-200">{error}</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">Immersive Scenarios</h2>
                    <p className="text-sm text-slate-500 mt-1">Manage and launch VR training sessions</p>
                </div>
                {isAdmin && (
                    <button onClick={handleOpenAdd} className="bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 transition-colors">
                        <Plus className="w-4 h-4" /> Add Scenario
                    </button>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {scenarios.map((s) => {
                    const theme = getScenarioTheme(s.title);
                    // Ensure learning objectives is an array
                    const objectives = Array.isArray(s.learning_objectives) ? s.learning_objectives : [];

                    return (
                        <div key={s.id} className={`bg-white rounded-xl shadow-sm border border-slate-200 border-t-4 ${theme.border} p-6 flex flex-col`}>
                            <div className="flex justify-between items-start mb-4">
                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${theme.color}`}>
                                    {theme.icon}
                                </div>
                                <span className={`px-2.5 py-1 text-xs font-bold uppercase tracking-wide rounded-full ${getDifficultyTheme(s.difficulty)}`}>
                                    {s.difficulty}
                                </span>
                            </div>

                            <h3 className="text-lg font-bold text-slate-900 mb-2">{s.title}</h3>
                            <p className="text-sm text-slate-500 mb-6 flex-1 line-clamp-3">{s.description}</p>

                            <div className="grid grid-cols-2 gap-y-4 mb-6 text-sm text-slate-600">
                                <div className="flex items-center gap-2"><Clock className="w-4 h-4" /> {s.duration_minutes} min</div>
                                <div className="flex items-center gap-2"><Users className="w-4 h-4" /> {s.roles_count} roles</div>
                                <div className="flex items-center gap-2 truncate pr-2">{getWeatherIcon(s.weather)} {s.weather}</div>
                                <div className="flex items-center gap-2 truncate pr-2">
                                    {s.time_of_day?.toLowerCase() === 'night' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />} 
                                    {s.time_of_day}
                                </div>
                            </div>

                            <div className="mb-6">
                                <p className="text-sm font-semibold text-slate-900 mb-2">Learning Objectives:</p>
                                <ul className="text-xs text-slate-500 space-y-1.5 list-disc list-inside ml-4">
                                    {objectives.slice(0, 2).map((obj, i) => <li key={i} className="truncate">{obj}</li>)}
                                    {objectives.length > 2 && (
                                        <li className="list-none text-slate-400 mt-1 italic">+{objectives.length - 2} more objectives</li>
                                    )}
                                </ul>
                            </div>

                            <div className="flex gap-2 mt-auto">
                                <button className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-lg text-sm font-semibold transition-colors flex items-center justify-center gap-2">
                                    <Play className="w-4 h-4 fill-current" /> Start Session
                                </button>
                                {isAdmin && (
                                    <button onClick={() => handleOpenEdit(s)} className="p-2.5 border border-slate-200 rounded-lg text-slate-500 hover:bg-slate-50 transition-colors shrink-0">
                                        <Settings className="w-5 h-5" />
                                    </button>
                                )}
                            </div>
                        </div>
                    );
                })}

                {scenarios.length === 0 && (
                    <div className="col-span-full text-center py-12 text-slate-500 bg-white rounded-xl border border-slate-200">
                        No VR Scenarios found.
                    </div>
                )}
            </div>

            {isAdmin && (
                <ScenarioModal 
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    mode={modalMode}
                    initialData={activeFormData}
                    onSubmit={handleSubmit}
                    isSaving={isSaving}
                />
            )}
        </div>
    );
};

export default VRScenarios;