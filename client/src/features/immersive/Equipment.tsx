import { useState, useEffect } from 'react';
import { Headset, Gamepad2, Monitor, Settings, Loader2, Plus } from 'lucide-react';
import { getEquipment, updateEquipmentStatus, createEquipment, updateEquipmentDetails } from './api';


import EquipmentModal from './helper/EquipmentModal';

const Equipment = ({ currentUserRoleId = 4 }) => {
    const isAdmin = currentUserRoleId === 1 || currentUserRoleId === 2;

    const [equipmentList, setEquipmentList] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    // Modal Control State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState('add');
    const [isSaving, setIsSaving] = useState(false);
    
    // The data we pass into the modal
    const defaultFormData = { id: null, title: '', model: '', type: 'VR Headset', location: '' };
    const [activeFormData, setActiveFormData] = useState(defaultFormData);

    useEffect(() => {
        fetchEquipmentData();
    }, []);

    const fetchEquipmentData = async () => {
        try {
            setIsLoading(true);
            const data = await getEquipment();
            setEquipmentList(data.equipment);
        } catch (err) {
            setError("Failed to load equipment data.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleStatusToggle = async (id, currentStatus) => {
        const newStatus = currentStatus === 'available' ? 'booked' : 'available';
        try {
            await updateEquipmentStatus(id, newStatus);
            setEquipmentList(prev => prev.map(eq => eq.id === id ? { ...eq, status: newStatus } : eq));
        } catch (err) {
            alert(err.message || "Failed to update equipment status"); 
        }
    };

    const handleOpenAdd = () => {
        setModalMode('add');
        setActiveFormData(defaultFormData);
        setIsModalOpen(true);
    };

    const handleOpenEdit = (eq) => {
        setModalMode('edit');
        setActiveFormData({
            id: eq.id,
            title: eq.title,
            model: eq.model,
            type: eq.type || 'VR Headset',
            location: eq.location
        });
        setIsModalOpen(true);
    };

    
    const handleSubmit = async (submittedData) => {
        setIsSaving(true);
        try {
            if (modalMode === 'add') {
                const result = await createEquipment({
                    ...submittedData,
                    specs: [{ label: "Added By", value: "Admin" }]
                });
                setEquipmentList([result.equipment, ...equipmentList]);
            } else {
                const result = await updateEquipmentDetails(submittedData.id, submittedData);
                setEquipmentList(prev => 
                    prev.map(eq => eq.id === submittedData.id ? { ...eq, ...result.equipment } : eq)
                );
            }
            setIsModalOpen(false);
        } catch (err) {
            alert(err.message || `Failed to ${modalMode} equipment`);
        } finally {
            setIsSaving(false);
        }
    };

    // UI Helpers
    const getEquipmentIcon = (type = '', title = '') => {
        const text = `${type} ${title}`.toLowerCase();
        if (text.includes('glove') || text.includes('haptic')) return <Gamepad2 className="w-5 h-5 text-slate-600" />;
        if (text.includes('motion') || text.includes('simulator')) return <Monitor className="w-5 h-5 text-slate-600" />;
        return <Headset className="w-5 h-5 text-slate-600" />;
    };

    const getStatusStyles = (status) => {
        switch(status) {
            case 'available': return 'bg-green-100 text-green-700';
            case 'booked': return 'bg-blue-100 text-blue-700';
            case 'maintenance': return 'bg-red-100 text-red-700';
            default: return 'bg-slate-100 text-slate-700';
        }
    };

    if (isLoading) return <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-blue-600" /></div>;
    if (error) return <div className="bg-red-50 text-red-600 p-6 rounded-xl border border-red-200">{error}</div>;

    return (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 md:p-8 relative">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">Immersive Equipment</h2>
                    <p className="text-sm text-slate-500 mt-1">Monitor and manage training gear</p>
                </div>
                {isAdmin && (
                    <button onClick={handleOpenAdd} className="bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 transition-colors">
                        <Plus className="w-4 h-4" /> Add Equipment
                    </button>
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {equipmentList.map((eq) => (
                    <div key={eq.id} className="border border-slate-200 rounded-xl p-6 flex flex-col shadow-sm">
                        <div className="flex justify-between items-start mb-4">
                            <div className="flex gap-3">
                                <div className="mt-1">{getEquipmentIcon(eq.type, eq.title)}</div>
                                <div>
                                    <h3 className="font-bold text-slate-900">{eq.title}</h3>
                                    <p className="text-sm text-slate-500">{eq.model}</p>
                                </div>
                            </div>
                            <span className={`text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${getStatusStyles(eq.status)}`}>
                                {eq.status}
                            </span>
                        </div>

                        <p className="text-sm text-slate-600 mb-6">
                            Location: <span className="font-bold text-slate-900">{eq.location}</span>
                        </p>

                        <div className="flex gap-2 mt-auto">
                            <button 
                                onClick={() => handleStatusToggle(eq.id, eq.status)}
                                className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                                    eq.status === 'available' ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'bg-slate-200 hover:bg-slate-300 text-slate-800'
                                }`}
                                disabled={eq.status === 'maintenance'}
                            >
                                {eq.status === 'available' ? 'Reserve' : 'Release'}
                            </button>
                            
                            {isAdmin && (
                                <button onClick={() => handleOpenEdit(eq)} className="p-2.5 border border-slate-200 rounded-lg text-slate-500 hover:bg-slate-50 transition-colors shrink-0">
                                    <Settings className="w-5 h-5" />
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* Render the extracted Modal Component */}
            {isAdmin && (
                <EquipmentModal 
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

export default Equipment;