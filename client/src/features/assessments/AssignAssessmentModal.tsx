import React, { useState, useEffect, useRef } from 'react';
import { X, ChevronDown, Check } from 'lucide-react';
import api from '@/config/axios';


import { fetchShipOptions } from '../incident/api';

interface AssignAssessmentModalProps {
    assessmentId: string;
    onClose: () => void;
}

interface Ship {
    ship_id: number;
    ship_name: string;
}

const AssignAssessmentModal: React.FC<AssignAssessmentModalProps> = ({ assessmentId, onClose }) => {
    // State for fetching ships
    const [ships, setShips] = useState<Ship[]>([]);
    const [isLoadingShips, setIsLoadingShips] = useState(false);

    // Form State
    const [selectedShipIds, setSelectedShipIds] = useState<number[]>([]);
    const [dueDate, setDueDate] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

    // Dropdown UI State
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // 1. Fetch the list of ships using your custom function
    useEffect(() => {
        const loadShips = async () => {
            setIsLoadingShips(true);
            try {
                // Calls your function which returns response.data.rows
                const shipData = await fetchShipOptions(); 
                setShips(shipData || []);
            } catch (error) {
                console.error("Failed to load ships:", error);
            } finally {
                setIsLoadingShips(false);
            }
        };

        loadShips();
    }, []);

    // 2. Close dropdown if clicked outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsDropdownOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // 3. Handle toggling individual ships in the multi-select
    const toggleShipSelection = (shipId: number) => {
        setSelectedShipIds(prev => 
            prev.includes(shipId) 
                ? prev.filter(id => id !== shipId) 
                : [...prev, shipId]
        );
    };

    // 4. Submit the Assignment
    const handleAssign = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setMessage(null);

        try {
            const payload: any = {};
            
            // Attach selected ships if any were chosen
            if (selectedShipIds.length > 0) {
                payload.ship_ids = selectedShipIds;
            }

            // If they entered a due date, attach it as an ISO string
            if (dueDate) {
                payload.due_date = new Date(dueDate).toISOString();
            }

            // Make the call to the backend bulk assign endpoint
            const response = await api.post(`/assessments/${assessmentId}/assign-bulk`, payload);

            setMessage({ text: response.data.message || 'Assigned successfully!', type: 'success' });
            
            // Close modal automatically after 2 seconds on success
            setTimeout(() => {
                onClose();
            }, 2000);

        } catch (error: any) {
            console.error("Assignment error:", error);
            setMessage({ 
                text: error.response?.data?.message || 'Failed to assign assessment', 
                type: 'error' 
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-visible animate-in zoom-in-95 duration-200">
                
                {/* Modal Header */}
                <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-slate-50/50 rounded-t-2xl">
                    <h3 className="font-bold text-lg text-slate-900">
                        Assign Assessment
                    </h3>
                    <button 
                        onClick={onClose}
                        className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Modal Body */}
                <form onSubmit={handleAssign} className="p-6 space-y-6">
                    
                    {message && (
                        <div className={`p-3 rounded-lg text-sm font-medium ${message.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                            {message.text}
                        </div>
                    )}

                    {/* Custom Multi-Select Dropdown */}
                    <div className="relative" ref={dropdownRef}>
                        <label className="block text-sm font-semibold text-slate-700 mb-1.5">Target Ships</label>
                        
                        <div 
                            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                            className={`w-full px-4 py-2.5 rounded-lg border flex justify-between items-center cursor-pointer transition-all text-sm ${
                                isDropdownOpen ? 'border-blue-500 ring-2 ring-blue-100' : 'border-slate-300 hover:border-slate-400'
                            }`}
                        >
                            <span className={selectedShipIds.length > 0 ? 'text-slate-900 font-medium' : 'text-slate-500'}>
                                {isLoadingShips 
                                    ? 'Loading ships...' 
                                    : selectedShipIds.length > 0 
                                        ? `${selectedShipIds.length} ship(s) selected` 
                                        : 'Leave blank to assign to all ships'}
                            </span>
                            <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
                        </div>

                        {/* Dropdown Menu List */}
                        {isDropdownOpen && !isLoadingShips && (
                            <div className="absolute z-50 w-full mt-1.5 bg-white border border-slate-200 shadow-xl rounded-xl max-h-56 overflow-y-auto py-1">
                                {ships.length > 0 ? (
                                    ships.map(ship => (
                                        <label 
                                            key={ship.ship_id} 
                                            className="flex items-center px-4 py-2.5 hover:bg-slate-50 cursor-pointer group transition-colors"
                                        >
                                            <div className={`w-4 h-4 rounded border flex items-center justify-center mr-3 transition-colors ${
                                                selectedShipIds.includes(ship.ship_id) 
                                                    ? 'bg-blue-600 border-blue-600 text-white' 
                                                    : 'border-slate-300 bg-white group-hover:border-blue-400'
                                            }`}>
                                                {selectedShipIds.includes(ship.ship_id) && <Check className="w-3 h-3" />}
                                            </div>
                                            {/* Hidden native checkbox to preserve standard form behavior */}
                                            <input 
                                                type="checkbox" 
                                                className="hidden"
                                                checked={selectedShipIds.includes(ship.ship_id)}
                                                onChange={() => toggleShipSelection(ship.ship_id)}
                                            />
                                            <span className="text-sm text-slate-700 font-medium">
                                                {ship.ship_name}
                                            </span>
                                        </label>
                                    ))
                                ) : (
                                    <div className="p-4 text-sm text-slate-500 text-center">
                                        No ships available
                                    </div>
                                )}
                            </div>
                        )}
                        <p className="text-xs text-slate-500 mt-1.5">Select specific ships, or leave empty to assign to the entire company.</p>
                    </div>

                    {/* Due Date */}
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1.5">Due Date (Optional)</label>
                        <input 
                            type="datetime-local" 
                            value={dueDate} 
                            onChange={(e) => setDueDate(e.target.value)} 
                            className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm text-slate-700"
                        />
                    </div>

                    {/* Modal Footer */}
                    <div className="pt-4 flex gap-3 border-t border-slate-100 mt-2">
                        <button 
                            type="button"
                            onClick={onClose}
                            disabled={isSubmitting}
                            className="flex-1 px-5 py-2.5 border border-slate-300 text-slate-700 font-semibold rounded-lg hover:bg-slate-50 transition-colors"
                        >
                            Cancel
                        </button>
                        <button 
                            type="submit"
                            disabled={isSubmitting}
                            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg transition-colors flex items-center justify-center disabled:opacity-70 shadow-sm"
                        >
                            {isSubmitting ? 'Assigning...' : 'Confirm Assign'}
                        </button>
                    </div>
                </form>

            </div>
        </div>
    );
};

export default AssignAssessmentModal;