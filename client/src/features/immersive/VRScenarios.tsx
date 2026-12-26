import { useState, useEffect } from 'react';
import {
    Flame,
    LifeBuoy,
    Waves,
    Navigation,
    Anchor,
    Play,
    Settings,
    Clock,
    Users,
    CloudRain,
    Moon,
    Sun,
    Plus,
    Loader2,
    Smartphone,
    ExternalLink
} from 'lucide-react';

import {
    getScenarios,
    createScenario,
    updateScenario
} from './api';

import ScenarioModal from './helper/ScenarioModal';

const VRScenarios = ({
    currentUserRoleId = 4
}: {
    currentUserRoleId?: number
}) => {
    const isAdmin =
        currentUserRoleId === 1 || currentUserRoleId === 2;

    const [scenarios, setScenarios] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState('add');
    const [isSaving, setIsSaving] = useState(false);

    const defaultFormData = {
        id: null,
        title: '',
        description: '',
        difficulty: 'medium',
        duration_minutes: 20,
        roles_count: 3,
        weather: 'Clear',
        time_of_day: 'Day',
        learning_objectives: '',
        play_store_url: '',
        app_store_url: ''
    };

    const [activeFormData, setActiveFormData] =
        useState<any>(defaultFormData);

    useEffect(() => {
        fetchData();
    }, []);

    // ==========================================
    // FETCH SCENARIOS
    // ==========================================

    const fetchData = async () => {
        try {
            setIsLoading(true);

            const data = await getScenarios();

            setScenarios(data.scenarios);
        } catch (err: any) {
            setError("Failed to load scenarios.");
        } finally {
            setIsLoading(false);
        }
    };

    // ==========================================
    // OPEN ADD SCENARIO MODAL
    // ==========================================

    const handleOpenAdd = () => {
        if (isSaving) return;

        console.log("Opening add modal. isSaving:", isSaving);

        setModalMode('add');
        setActiveFormData(defaultFormData);
        setIsModalOpen(true);
    };

    // ==========================================
    // OPEN EDIT SCENARIO MODAL
    // ==========================================

    const handleOpenEdit = (scenario: any) => {
        if (isSaving) return;

        console.log("Opening edit modal. isSaving:", isSaving);

        setModalMode('edit');
        setActiveFormData(scenario);
        setIsModalOpen(true);
    };

    // ==========================================
    // CLOSE SCENARIO MODAL
    // ==========================================

    const handleCloseModal = () => {
        if (isSaving) return;

        setIsModalOpen(false);
    };

    // ==========================================
    // CREATE OR UPDATE SCENARIO
    // ==========================================

    const handleSubmit = async (submittedData: any) => {
        if (isSaving) return;

        console.log("Scenario submission triggered");
        console.log("Scenario mode:", modalMode);

        setIsSaving(true);

        try {
            if (modalMode === 'add') {
                const result = await createScenario(submittedData);

                setScenarios(prev => [
                    result.scenario,
                    ...prev
                ]);

                console.log("Scenario created successfully");
            } else {
                const result = await updateScenario(
                    submittedData.id,
                    submittedData
                );

                setScenarios(prev =>
                    prev.map(s =>
                        s.id === submittedData.id
                            ? { ...s, ...result.scenario }
                            : s
                    )
                );

                console.log("Scenario updated successfully");
            }

            setIsModalOpen(false);
        } catch (err: any) {
            console.error("Scenario submission failed:", err);

            alert(
                err.message ||
                `Failed to ${modalMode} scenario`
            );
        } finally {
            setIsSaving(false);

            console.log("Scenario submission finished");
        }
    };

    // ==========================================
    // SCENARIO THEME
    // ==========================================

    const getScenarioTheme = (title = '') => {
        const t = title.toLowerCase();

        if (t.includes('fire')) {
            return {
                icon: <Flame className="w-6 h-6 text-white" />,
                color: 'bg-red-500',
                border: 'border-red-500'
            };
        }

        if (t.includes('man over') || t.includes('rescue')) {
            return {
                icon: <LifeBuoy className="w-6 h-6 text-white" />,
                color: 'bg-blue-500',
                border: 'border-blue-500'
            };
        }

        if (t.includes('flood') || t.includes('water')) {
            return {
                icon: <Waves className="w-6 h-6 text-white" />,
                color: 'bg-teal-400',
                border: 'border-teal-400'
            };
        }

        if (
            t.includes('navigat') ||
            t.includes('collision')
        ) {
            return {
                icon: <Navigation className="w-6 h-6 text-white" />,
                color: 'bg-amber-400',
                border: 'border-amber-400'
            };
        }

        return {
            icon: <Anchor className="w-6 h-6 text-white" />,
            color: 'bg-purple-500',
            border: 'border-purple-500'
        };
    };

    // ==========================================
    // DIFFICULTY THEME
    // ==========================================

    const getDifficultyTheme = (difficulty = 'medium') => {
        const d = difficulty.toLowerCase();

        if (d === 'easy') {
            return 'bg-green-100 text-green-700';
        }

        if (d === 'extreme') {
            return 'bg-red-100 text-red-700';
        }

        return 'bg-orange-100 text-orange-700';
    };

    // ==========================================
    // WEATHER ICON
    // ==========================================

    const getWeatherIcon = (weather = '') => {
        const w = weather.toLowerCase();

        if (
            w.includes('storm') ||
            w.includes('rain') ||
            w.includes('fog')
        ) {
            return <CloudRain className="w-4 h-4" />;
        }

        if (w.includes('sea') || w.includes('wave')) {
            return <Waves className="w-4 h-4" />;
        }

        return <Sun className="w-4 h-4" />;
    };

    // ==========================================
    // LOADING STATE
    // ==========================================

    if (isLoading) {
        return (
            <div className="flex justify-center p-12">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        );
    }

    // ==========================================
    // ERROR STATE
    // ==========================================

    if (error) {
        return (
            <div className="bg-red-50 text-red-600 p-6 rounded-xl border border-red-200">
                {error}
            </div>
        );
    }

    return (
        <div className="space-y-6">

            {/* Page Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">
                        Immersive Scenarios
                    </h2>

                    <p className="text-sm text-slate-500 mt-1">
                        Manage and launch VR training sessions
                    </p>
                </div>

                {isAdmin && (
                    <button
                        type="button"
                        onClick={handleOpenAdd}
                        disabled={isSaving}
                        className="bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <Plus className="w-4 h-4" />

                        Add Scenario
                    </button>
                )}
            </div>

            {/* Scenario Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

                {scenarios.map((s) => {
                    const theme = getScenarioTheme(s.title);

                    const objectives = Array.isArray(
                        s.learning_objectives
                    )
                        ? s.learning_objectives
                        : [];

                    return (
                        <div
                            key={s.id}
                            className={`bg-white rounded-xl shadow-sm border border-slate-200 border-t-4 ${theme.border} p-6 flex flex-col`}
                        >

                            {/* Scenario Icon and Difficulty */}
                            <div className="flex justify-between items-start mb-4">

                                <div
                                    className={`w-12 h-12 rounded-2xl flex items-center justify-center ${theme.color}`}
                                >
                                    {theme.icon}
                                </div>

                                <span
                                    className={`px-2.5 py-1 text-xs font-bold uppercase tracking-wide rounded-full ${getDifficultyTheme(s.difficulty)}`}
                                >
                                    {s.difficulty}
                                </span>

                            </div>

                            {/* Title */}
                            <h3 className="text-lg font-bold text-slate-900 mb-2">
                                {s.title}
                            </h3>

                            {/* Description */}
                            <p className="text-sm text-slate-500 mb-6 flex-1 line-clamp-3">
                                {s.description}
                            </p>

                            {/* Scenario Information */}
                            <div className="grid grid-cols-2 gap-y-4 mb-6 text-sm text-slate-600">

                                {/* Duration */}
                                <div className="flex items-center gap-2">
                                    <Clock className="w-4 h-4" />

                                    {s.duration_minutes} min
                                </div>

                                {/* Number of Roles */}
                                <div className="flex items-center gap-2">
                                    <Users className="w-4 h-4" />

                                    {s.roles_count} roles
                                </div>

                                {/* Weather Conditions */}
                                <div className="flex items-center gap-2 truncate pr-2">
                                    {getWeatherIcon(s.weather)}

                                    {s.weather}
                                </div>

                                {/* Time of Day */}
                                <div className="flex items-center gap-2 truncate pr-2">

                                    {s.time_of_day?.toLowerCase() === 'night'
                                        ? <Moon className="w-4 h-4" />
                                        : <Sun className="w-4 h-4" />
                                    }

                                    {s.time_of_day}

                                </div>

                            </div>

                            {/* Learning Objectives */}
                            <div className="mb-6">
                                <p className="text-sm font-semibold text-slate-900 mb-2">
                                    Learning Objectives:
                                </p>

                                <ul className="text-xs text-slate-500 space-y-1.5 list-disc list-inside ml-4">

                                    {objectives.slice(0, 2).map(
                                        (obj: any, i: number) => (
                                            <li
                                                key={i}
                                                className="truncate"
                                            >
                                                {obj}
                                            </li>
                                        )
                                    )}

                                    {objectives.length > 2 && (
                                        <li className="list-none text-slate-400 mt-1 italic">
                                            +{objectives.length - 2} more objectives
                                        </li>
                                    )}

                                </ul>
                            </div>

                            {/* Application Download Links */}
                            {(s.play_store_url || s.app_store_url) && (
                                <div className="mb-4 pt-4 border-t border-slate-100">

                                    <p className="text-xs font-semibold text-slate-500 mb-3">
                                        Download Application
                                    </p>

                                    <div className="flex flex-col gap-2">

                                        {/* Google Play Store */}
                                        {s.play_store_url && (
                                            <a
                                                href={s.play_store_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex items-center justify-between gap-2 border border-slate-200 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors"
                                            >
                                                <div className="flex items-center gap-2">

                                                    <Smartphone className="w-4 h-4 text-green-600 shrink-0" />

                                                    <span>
                                                        Google Play Store
                                                    </span>

                                                </div>

                                                <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                            </a>
                                        )}

                                        {/* Apple App Store */}
                                        {s.app_store_url && (
                                            <a
                                                href={s.app_store_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex items-center justify-between gap-2 border border-slate-200 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors"
                                            >
                                                <div className="flex items-center gap-2">

                                                    <Smartphone className="w-4 h-4 text-blue-600 shrink-0" />

                                                    <span>
                                                        Apple App Store
                                                    </span>

                                                </div>

                                                <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                            </a>
                                        )}

                                    </div>
                                </div>
                            )}

                            {/* Scenario Actions */}
                            <div className="flex gap-2 mt-auto">

                                {/* Start Session Button */}
                                <button
                                    type="button"
                                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-lg text-sm font-semibold transition-colors flex items-center justify-center gap-2"
                                >
                                    <Play className="w-4 h-4 fill-current" />

                                    Start Session
                                </button>

                                {/* Edit Scenario Button */}
                                {isAdmin && (
                                    <button
                                        type="button"
                                        onClick={() => handleOpenEdit(s)}
                                        disabled={isSaving}
                                        className="p-2.5 border border-slate-200 rounded-lg text-slate-500 hover:bg-slate-50 transition-colors shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <Settings className="w-5 h-5" />
                                    </button>
                                )}

                            </div>

                        </div>
                    );
                })}

                {/* Empty State */}
                {scenarios.length === 0 && (
                    <div className="col-span-full text-center py-12 text-slate-500 bg-white rounded-xl border border-slate-200">
                        No VR Scenarios found.
                    </div>
                )}

            </div>

            {/* Add/Edit Scenario Modal */}
            {isAdmin && (
                <ScenarioModal
                    isOpen={isModalOpen}
                    onClose={handleCloseModal}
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