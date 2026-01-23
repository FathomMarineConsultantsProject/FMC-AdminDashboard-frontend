import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchShipById, editShip, } from './api';
import { NewShip } from '@/types/ship';
import axios from 'axios';

const EditShips: React.FC = () => {
    
    const { shipId } = useParams<{ shipId: string }>(); 
    const navigate = useNavigate();
    
    const [formData, setFormData] = useState<NewShip>({
        name: '',
        ImoNumber: '',
        flag: '',
        class: '',
        owner: '',
        validity: '',
        shipType: '',
        companyId:''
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
                    shipType: data.ship_type || '' ,
                    companyId:data.company_id || ''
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
    <div className="min-h-[400px] flex flex-col items-center justify-center space-y-4 font-sans">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-400"></div>
      <p className="text-slate-500 font-medium text-sm">Loading Ship Data...</p>
    </div>
  );
}

return (
  <div className="min-h-screen bg-slate-50 py-10 px-4 font-sans">
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900 tracking-tight">
            Edit Vessel
          </h1>
          <p className="text-sm text-slate-500 mt-1">Vessel ID: {shipId}</p>
        </div>

        <button
          type="button"
          onClick={() => navigate(-1)}
          className="text-sm font-medium text-blue-500 hover:text-blue-700 transition-colors"
        >
          ← Cancel Changes
        </button>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm font-medium flex items-center justify-between">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError(null)}
            className="text-red-500 hover:text-red-700 font-semibold"
          >
            ✕
          </button>
        </div>
      )}

      {/* Centered Card */}
      <div className="flex justify-center">
        <form onSubmit={handleSubmit} className="space-y-6 w-full">
          <div className="bg-white border border-slate-200 rounded-3xl shadow-sm px-8 py-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">

              {/* Vessel Name */}
              <div className="space-y-2">
                <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-widest">
                  Vessel Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="Enter vessel name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="
                    w-full px-5 py-3.5
                    bg-slate-50 border border-slate-200 rounded-xl
                    text-base text-slate-900 placeholder-slate-400
                    outline-none
                    focus:bg-white focus:border-blue-500
                    focus:ring-2 focus:ring-blue-200
                    transition
                  "
                />
              </div>

              {/* IMO Number */}
              <div className="space-y-2">
                <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-widest">
                  IMO Number
                </label>
                <input
                  type="text"
                  required
                  placeholder="Enter IMO number"
                  value={formData.ImoNumber}
                  onChange={(e) => setFormData({ ...formData, ImoNumber: e.target.value })}
                  className="
                    w-full px-5 py-3.5
                    bg-slate-50 border border-slate-200 rounded-xl
                    text-base text-slate-900 placeholder-slate-400
                    outline-none
                    focus:bg-white focus:border-blue-500
                    focus:ring-2 focus:ring-blue-200
                    transition
                  "
                />
              </div>

              {/* Flag */}
              <div className="space-y-2">
                <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-widest">
                  Flag
                </label>
                <input
                  type="text"
                  placeholder="Enter flag"
                  value={formData.flag}
                  onChange={(e) => setFormData({ ...formData, flag: e.target.value })}
                  className="
                    w-full px-5 py-3.5
                    bg-slate-50 border border-slate-200 rounded-xl
                    text-base text-slate-900 placeholder-slate-400
                    outline-none
                    focus:bg-white focus:border-blue-500
                    focus:ring-2 focus:ring-blue-200
                    transition
                  "
                />
              </div>

              {/* Class */}
              <div className="space-y-2">
                <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-widest">
                  Class
                </label>
                <input
                  type="text"
                  placeholder="Enter class"
                  value={formData.class}
                  onChange={(e) => setFormData({ ...formData, class: e.target.value })}
                  className="
                    w-full px-5 py-3.5
                    bg-slate-50 border border-slate-200 rounded-xl
                    text-base text-slate-900 placeholder-slate-400
                    outline-none
                    focus:bg-white focus:border-blue-500
                    focus:ring-2 focus:ring-blue-200
                    transition
                  "
                />
              </div>

              {/* Owner / Manager */}
              <div className="space-y-2 md:col-span-2">
                <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-widest">
                  Owner / Manager
                </label>
                <input
                  type="text"
                  placeholder="Enter owner or manager name"
                  value={formData.owner}
                  onChange={(e) => setFormData({ ...formData, owner: e.target.value })}
                  className="
                    w-full px-5 py-3.5
                    bg-slate-50 border border-slate-200 rounded-xl
                    text-base text-slate-900 placeholder-slate-400
                    outline-none
                    focus:bg-white focus:border-blue-500
                    focus:ring-2 focus:ring-blue-200
                    transition
                  "
                />
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-8">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="text-sm font-semibold text-slate-500 hover:text-slate-700 transition"
            >
              Discard
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="
                px-12 py-3.5 rounded-xl
                bg-blue-600 hover:bg-blue-700 active:bg-blue-800
                text-white text-sm font-semibold
                tracking-widest uppercase
                shadow-md shadow-blue-600/25
                transition disabled:opacity-60 disabled:cursor-not-allowed
              "
            >
              {isSaving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
);
};
export default EditShips;
