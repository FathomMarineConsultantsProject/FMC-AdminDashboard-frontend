import { useState, useEffect } from 'react';
import { X, Loader2 } from 'lucide-react';

const EquipmentModal = ({ isOpen, onClose, mode, initialData, onSubmit, isSaving }) => {
    // Local state for the form inputs
    const [formData, setFormData] = useState(initialData);

    // Update local state whenever the modal opens or initialData changes
    useEffect(() => {
        setFormData(initialData);
    }, [initialData, isOpen]);

    // If modal is not open, don't render anything
    if (!isOpen) return null;

    const handleFormSubmit = (e) => {
        e.preventDefault();
        onSubmit(formData); // Pass the data back up to the parent
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-lg w-full max-w-md overflow-hidden">
                <div className="flex justify-between items-center p-6 border-b border-slate-100">
                    <h3 className="font-bold text-lg text-slate-900">
                        {mode === 'add' ? 'Add New Equipment' : 'Edit Equipment'}
                    </h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
                        <X className="w-5 h-5" />
                    </button>
                </div>
                
                <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
                        <input required type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm" placeholder="e.g. Maritime VR Headset #1" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Model</label>
                        <input required type="text" value={formData.model} onChange={e => setFormData({...formData, model: e.target.value})} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm" placeholder="e.g. Meta Quest 3" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Type</label>
                        <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm">
                            <option value="VR Headset">VR Headset</option>
                            <option value="Haptic Gloves">Haptic Gloves</option>
                            <option value="Motion Simulator">Motion Simulator</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Location</label>
                        <input required type="text" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm" placeholder="e.g. Training Center Alpha" />
                    </div>
                    
                    <div className="pt-4 flex gap-3">
                        <button type="button" onClick={onClose} className="flex-1 px-4 py-2.5 border border-slate-300 text-slate-700 rounded-lg text-sm font-semibold hover:bg-slate-50">Cancel</button>
                        <button type="submit" disabled={isSaving} className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 flex justify-center items-center">
                            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EquipmentModal;