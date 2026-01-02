import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchShipById, editShip, NewShip } from './api';
import axios from 'axios';

const EditShips: React.FC = () => {
    // 1. Corrected to match ':shipId' from your main.tsx route
    const { shipId } = useParams<{ shipId: string }>(); 
    const navigate = useNavigate();
    
    const [formData, setFormData] = useState<NewShip>({
        name: '',
        ImoNumber: '',
        flag: '',
        class: '',
        owner: '',
        validity: '',
        shipType: ''
    });

    const [loading, setLoading] = useState<boolean>(true);
    const [isSaving, setIsSaving] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const loadShipData = async () => {
            // Log for debugging
            console.log("Captured shipId from URL:", shipId); 
            
            if (!shipId) {
                setError("No Vessel ID provided.");
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                const data = await fetchShipById(shipId);
                console.log("Data received:", data);

                setFormData({
                    name: data.ship_name || '',
                    ImoNumber: data.imo_number || '',
                    flag: data.flag || '',
                    class: data.class || '',
                    owner: data.owner || '',
                    validity: data.validity || '', 
                    shipType: data.ship_type || '' 
                });
            } catch (err: unknown) {
                if(axios.isAxiosError(err))
                {
                    setError(err.response?.data?.error || "Failed to load vessel details")
                } 
                else if(err instanceof Error)
                {
                    setError(err.message);
                }
                else
                {
                    setError("An unexpected error occured");
                }
            } finally {
                setLoading(false);
            }
        };

        loadShipData();
    
    }, [shipId]); 

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!shipId) return;

        try {
            setIsSaving(true);
            setError(null);
            
            // Calls the API with corrected ID
            await editShip(shipId, formData);
            
            alert("Vessel details updated successfully!");
            navigate(-1); 
        } catch (err: unknown) {
            if(axios.isAxiosError(err))
            {
                setError(err.response?.data?.error || "Failed to update vessel");
            }
            else if(err instanceof Error)
            {
                setError(err.message);
            }
            else
            {
                setError("An unexpected error occured");
            }
            
        } finally {
            setIsSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-[400px] flex flex-col items-center justify-center space-y-4">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#2A9D8F]"></div>
                <p className="text-slate-500 font-medium font-mono">Loading Ship Data...</p>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto p-6 animate-fade-in">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-[#264653]">Edit Vessel</h1>
                    {/* 4. Displaying shipId for verification */}
                    <p className="text-sm text-slate-500 font-mono">Vessel ID: {shipId}</p>
                </div>
                <button 
                    onClick={() => navigate(-1)}
                    className="text-sm font-bold text-slate-400 hover:text-[#264653] transition-colors"
                >
                    &larr; Cancel Changes
                </button>
            </div>

            {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 rounded-xl text-sm font-semibold flex justify-between">
                    <span>{error}</span>
                    <button onClick={() => setError(null)}>✕</button>
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="bg-white p-8 rounded-[2rem] shadow-xl border border-slate-100">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Vessel Name</label>
                            <input
                                type="text"
                                required
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#2A9D8F]/20 focus:outline-none transition-all"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">IMO Number</label>
                            <input
                                type="text"
                                required
                                value={formData.ImoNumber}
                                onChange={(e) => setFormData({ ...formData, ImoNumber: e.target.value })}
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#2A9D8F]/20 focus:outline-none transition-all font-mono"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Flag</label>
                            <input
                                type="text"
                                value={formData.flag}
                                onChange={(e) => setFormData({ ...formData, flag: e.target.value })}
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#2A9D8F]/20"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Class</label>
                            <input
                                type="text"
                                value={formData.class}
                                onChange={(e) => setFormData({ ...formData, class: e.target.value })}
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#2A9D8F]/20"
                            />
                        </div>

                        <div className="space-y-2 md:col-span-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Owner / Manager</label>
                            <input
                                type="text"
                                value={formData.owner}
                                onChange={(e) => setFormData({ ...formData, owner: e.target.value })}
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#2A9D8F]/20"
                            />
                        </div>
                    </div>
                </div>

                <div className="flex justify-end gap-4">
                    <button
                        type="button"
                        onClick={() => navigate(-1)}
                        className="px-8 py-3 text-sm font-bold text-slate-400 hover:text-slate-600 transition-all"
                    >
                        Discard
                    </button>
                    <button
                        type="submit"
                        disabled={isSaving}
                        className="px-10 py-3 bg-[#2A9D8F] text-white rounded-xl text-sm font-black uppercase tracking-widest hover:bg-[#21867a] shadow-lg disabled:opacity-50"
                    >
                        {isSaving ? "Saving..." : "Save Changes"}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default EditShips;