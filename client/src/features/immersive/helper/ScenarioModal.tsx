import { useState, useEffect } from 'react';
import { X, Loader2 } from 'lucide-react';

const ScenarioModal = ({
    isOpen,
    onClose,
    mode,
    initialData,
    onSubmit,
    isSaving
}: any) => {
    const [formData, setFormData] = useState(initialData);

    useEffect(() => {
        const formattedData = {
            ...initialData,
            learning_objectives: Array.isArray(initialData?.learning_objectives)
                ? initialData.learning_objectives.join(', ')
                : initialData?.learning_objectives || '',
            play_store_url: initialData?.play_store_url || '',
            app_store_url: initialData?.app_store_url || ''
        };

        setFormData(formattedData);
    }, [initialData, isOpen]);

    if (!isOpen) return null;

    const handleFormSubmit = (e: any) => {
        e.preventDefault();

        const submissionData = {
            ...formData,
            learning_objectives: formData.learning_objectives
                .split(',')
                .map((item: any) => item.trim())
                .filter((item: any) => item.length > 0),
            play_store_url: formData.play_store_url?.trim() || null,
            app_store_url: formData.app_store_url?.trim() || null
        };

        onSubmit(submissionData);
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-lg w-full max-w-2xl overflow-hidden max-h-[90vh] flex flex-col">

                {/* Modal Header */}
                <div className="flex justify-between items-center p-6 border-b border-slate-100 shrink-0">
                    <h3 className="font-bold text-lg text-slate-900">
                        {mode === 'add'
                            ? 'Add New VR Scenario'
                            : 'Edit Scenario'}
                    </h3>

                    <button
                        type="button"
                        onClick={onClose}
                        className="text-slate-400 hover:text-slate-600"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form
                    onSubmit={handleFormSubmit}
                    className="p-6 space-y-4 overflow-y-auto"
                >

                    {/* Title */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                            Title
                        </label>

                        <input
                            required
                            type="text"
                            value={formData.title}
                            onChange={e =>
                                setFormData({
                                    ...formData,
                                    title: e.target.value
                                })
                            }
                            className="w-full border border-slate-300 rounded-lg p-2.5 text-sm"
                            placeholder="e.g. Bridge Fire Emergency"
                        />
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                            Description
                        </label>

                        <textarea
                            required
                            value={formData.description}
                            onChange={e =>
                                setFormData({
                                    ...formData,
                                    description: e.target.value
                                })
                            }
                            className="w-full border border-slate-300 rounded-lg p-2.5 text-sm h-20"
                            placeholder="Briefly describe the scenario..."
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">

                        {/* Difficulty */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">
                                Difficulty
                            </label>

                            <select
                                value={formData.difficulty}
                                onChange={e =>
                                    setFormData({
                                        ...formData,
                                        difficulty: e.target.value
                                    })
                                }
                                className="w-full border border-slate-300 rounded-lg p-2.5 text-sm"
                            >
                                <option value="easy">Easy</option>
                                <option value="medium">Medium</option>
                                <option value="hard">Hard</option>
                                <option value="extreme">Extreme</option>
                            </select>
                        </div>

                        {/* Duration */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">
                                Duration (minutes)
                            </label>

                            <input
                                required
                                type="number"
                                min="1"
                                value={formData.duration_minutes}
                                onChange={e =>
                                    setFormData({
                                        ...formData,
                                        duration_minutes: e.target.value
                                    })
                                }
                                className="w-full border border-slate-300 rounded-lg p-2.5 text-sm"
                            />
                        </div>

                        {/* Number of Roles */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">
                                Number of Roles
                            </label>

                            <input
                                required
                                type="number"
                                min="1"
                                value={formData.roles_count}
                                onChange={e =>
                                    setFormData({
                                        ...formData,
                                        roles_count: e.target.value
                                    })
                                }
                                className="w-full border border-slate-300 rounded-lg p-2.5 text-sm"
                            />
                        </div>

                        {/* Time of Day */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">
                                Time of Day
                            </label>

                            <select
                                value={formData.time_of_day}
                                onChange={e =>
                                    setFormData({
                                        ...formData,
                                        time_of_day: e.target.value
                                    })
                                }
                                className="w-full border border-slate-300 rounded-lg p-2.5 text-sm"
                            >
                                <option value="Day">Day</option>
                                <option value="Night">Night</option>
                                <option value="Dawn">Dawn</option>
                                <option value="Dusk">Dusk</option>
                            </select>
                        </div>

                        {/* Weather Conditions */}
                        <div className="col-span-2">
                            <label className="block text-sm font-medium text-slate-700 mb-1">
                                Weather Conditions
                            </label>

                            <input
                                required
                                type="text"
                                value={formData.weather}
                                onChange={e =>
                                    setFormData({
                                        ...formData,
                                        weather: e.target.value
                                    })
                                }
                                className="w-full border border-slate-300 rounded-lg p-2.5 text-sm"
                                placeholder="e.g. Rough Seas, Storm, Clear"
                            />
                        </div>

                        {/* Learning Objectives */}
                        <div className="col-span-2">
                            <label className="block text-sm font-medium text-slate-700 mb-1">
                                Learning Objectives (comma-separated)
                            </label>

                            <textarea
                                required
                                value={formData.learning_objectives}
                                onChange={e =>
                                    setFormData({
                                        ...formData,
                                        learning_objectives: e.target.value
                                    })
                                }
                                className="w-full border border-slate-300 rounded-lg p-2.5 text-sm h-20"
                                placeholder="Identify fire source, Activate alarm, Muster crew..."
                            />
                        </div>

                    </div>

                    {/* Application Download Links */}
                    <div className="space-y-4 pt-4 border-t border-slate-200">

                        <h4 className="text-sm font-semibold text-slate-900">
                            Application Download Links
                        </h4>

                        {/* Google Play Store URL */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">
                                Google Play Store URL
                                <span className="ml-1 text-slate-400 font-normal">
                                    (Optional)
                                </span>
                            </label>

                            <input
                                type="url"
                                name="play_store_url"
                                value={formData.play_store_url || ''}
                                onChange={e =>
                                    setFormData({
                                        ...formData,
                                        play_store_url: e.target.value
                                    })
                                }
                                className="w-full border border-slate-300 rounded-lg p-2.5 text-sm"
                                placeholder="https://play.google.com/store/apps/details?id=..."
                            />
                        </div>

                        {/* Apple App Store URL */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">
                                Apple App Store URL
                                <span className="ml-1 text-slate-400 font-normal">
                                    (Optional)
                                </span>
                            </label>

                            <input
                                type="url"
                                name="app_store_url"
                                value={formData.app_store_url || ''}
                                onChange={e =>
                                    setFormData({
                                        ...formData,
                                        app_store_url: e.target.value
                                    })
                                }
                                className="w-full border border-slate-300 rounded-lg p-2.5 text-sm"
                                placeholder="https://apps.apple.com/app/..."
                            />
                        </div>

                        <p className="text-xs text-slate-400">
                            Leave a field empty if the application is not
                            available on that platform.
                        </p>

                    </div>

                    {/* Modal Footer */}
                    <div className="pt-4 flex gap-3 sticky bottom-0 bg-white">

                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-4 py-2.5 border border-slate-300 text-slate-700 rounded-lg text-sm font-semibold hover:bg-slate-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={isSaving}
                            className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 flex justify-center items-center"
                        >
                            {isSaving ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                                'Save Scenario'
                            )}
                        </button>

                    </div>

                </form>
            </div>
        </div>
    );
};

export default ScenarioModal;