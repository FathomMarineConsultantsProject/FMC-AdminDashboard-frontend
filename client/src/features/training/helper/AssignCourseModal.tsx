import React, { useState, useEffect } from 'react';
import { getDecodedToken } from '@/config/auth';
import { fetchShipOptions } from '@/features/crew/api';
import { Ships } from '@/types/ship';
import { assignCourseToShips } from '../api';
interface AssignCourseModalProps {
    isOpen: boolean;
    onClose: () => void;
    courseId: number;
    courseTitle?: string;
}

const AssignCourseModal: React.FC<AssignCourseModalProps> = ({ isOpen, onClose, courseId, courseTitle }) => {
    const [availableShips, setAvailableShips] = useState<Ships[]>([]);
    const [selectedShipIds, setSelectedShipIds] = useState<number[]>([]);

    // Loading & Feedback States
    const [isFetchingShips, setIsFetchingShips] = useState(false);
    const [isAssigning, setIsAssigning] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    // Fetch ships dynamically when the modal opens
    useEffect(() => {
        const loadShips = async () => {
            if (!isOpen) return;

            setIsFetchingShips(true);
            setError(null);

            try {
                const user = getDecodedToken();
                const isSuperAdmin = user?.role_id === 1;
                const targetCompanyId = isSuperAdmin ? undefined : user?.company_id;

                const shipRes = await fetchShipOptions(targetCompanyId);
                setAvailableShips(shipRes);
            } catch (err) {
                console.error("Failed to load ships:", err);
                setError("Failed to load available ships.");
            } finally {
                setIsFetchingShips(false);
            }
        };

        loadShips();
    }, [isOpen]);

    // --- SELECTION HANDLERS ---
    const handleToggleShip = (shipId: number) => {
        setSelectedShipIds((prev) =>
            prev.includes(shipId) ? prev.filter((id) => id !== shipId) : [...prev, shipId]
        );
    };

    const handleSelectAll = () => {
        setSelectedShipIds(availableShips.map(s => Number(s.ship_id)));
    };

    const handleClearAll = () => {
        setSelectedShipIds([]);
    };

    const handleClose = () => {
        setSelectedShipIds([]);
        setError(null);
        setSuccess(null);
        onClose();
    };

    const handleAssignToShips = async () => {
        if (selectedShipIds.length === 0) {
            setError("Please select at least one ship.");
            return;
        }

        setIsAssigning(true);
        setError(null);
        setSuccess(null);

        try {
            const data = await assignCourseToShips(courseId, selectedShipIds);

            setSuccess(`Success! Course assigned to ${data.ships_processed} ships.`);
            setTimeout(() => {
                handleClose();
            }, 2000);

        } catch (err) {
            if (err instanceof Error) {
                setError(err.message);
            } else {
                setError("An unexpected error occurred while assigning courses.");
            }
        } finally {
            setIsAssigning(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex justify-center items-center bg-slate-900/40 backdrop-blur-sm p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                
                {/* Header */}
                <div className="flex justify-between items-start px-6 py-5 border-b border-slate-100">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900">Assign Course to Ships</h2>
                        {courseTitle && (
                            <p className="text-sm font-medium text-blue-600 mt-1">Course: {courseTitle}</p>
                        )}
                    </div>
                    <button 
                        onClick={handleClose}
                        className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-1.5 rounded transition-colors"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Feedback Messages */}
                {(error || success) && (
                    <div className="px-6 pt-4">
                        {error && <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg text-sm font-medium border border-red-100">{error}</div>}
                        {success && <div className="bg-green-50 text-green-600 px-4 py-3 rounded-lg text-sm font-medium border border-green-100">{success}</div>}
                    </div>
                )}

                {/* Top Action Bar */}
                <div className="mx-6 mt-6 p-4 bg-slate-50/80 border border-slate-200 rounded-xl flex flex-col sm:flex-row justify-between sm:items-center gap-4 shrink-0">
                    <div className="text-sm font-medium text-slate-600">
                        Selected: <span className="text-blue-600 font-bold text-base ml-1">{selectedShipIds.length}</span> / {availableShips.length}
                    </div>
                    <div className="flex items-center gap-3">
                        <button 
                            onClick={handleSelectAll}
                            className="px-4 py-2 bg-white border border-slate-200 text-slate-700 text-sm font-semibold rounded-lg hover:bg-slate-50 transition-colors shadow-sm"
                        >
                            Select All
                        </button>
                        <button 
                            onClick={handleClearAll}
                            className="px-4 py-2 bg-white border border-slate-200 text-red-600 text-sm font-semibold rounded-lg hover:bg-red-50 transition-colors shadow-sm"
                        >
                            Clear All
                        </button>
                    </div>
                </div>

                {/* Main Content Area (Simple Grid List) */}
                <div className="flex-1 overflow-y-auto p-6">
                    {isFetchingShips ? (
                        <div className="flex flex-col items-center justify-center py-12">
                            <div className="animate-spin rounded-full h-8 w-8 border-2 border-slate-200 border-t-blue-600 mb-4" />
                            <p className="text-slate-500 font-medium">Loading ships...</p>
                        </div>
                    ) : availableShips.length === 0 ? (
                        <div className="text-center py-12 text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-300">
                            No ships available to assign.
                        </div>
                    ) : (
                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 md:p-6">
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-y-4 gap-x-6">
                                {availableShips.map(ship => (
                                    <label key={ship.ship_id} className="flex items-center gap-3 cursor-pointer group">
                                        <input
                                            type="checkbox"
                                            className="w-4 h-4 accent-blue-600 cursor-pointer rounded border-slate-300"
                                            checked={selectedShipIds.includes(Number(ship.ship_id))}
                                            onChange={() => handleToggleShip(Number(ship.ship_id))}
                                            disabled={isAssigning}
                                        />
                                        <span className="text-sm font-medium text-slate-700 group-hover:text-slate-900 transition-colors truncate">
                                            {ship.ship_name}
                                        </span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-5 border-t border-slate-200 bg-white flex justify-end gap-3 shrink-0">
                    <button
                        onClick={handleClose}
                        disabled={isAssigning}
                        className="px-6 py-2.5 bg-white border border-slate-300 text-slate-700 text-sm font-bold rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-50"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleAssignToShips}
                        disabled={isAssigning || selectedShipIds.length === 0 || isFetchingShips}
                        className="px-6 py-2.5 bg-blue-600 text-white text-sm font-bold rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 shadow-sm flex items-center gap-2"
                    >
                        {isAssigning && (
                            <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/30 border-t-white" />
                        )}
                        {isAssigning ? "Saving..." : "Save Changes"}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AssignCourseModal;