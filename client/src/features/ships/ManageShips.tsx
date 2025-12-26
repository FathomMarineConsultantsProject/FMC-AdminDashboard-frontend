
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { fetchAllShips, Ships } from './api';

const ManageShips = () => {
  const navigate = useNavigate();
  const [ships, setShips] = useState<Ships[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [selectedFiles,setSelectedFiles] = useState<{[key:string]: File}>({});
  
  const handleFileChange = (e:ChangeEvent<HTMLInputElement>, shipId:string) => {
    if(e.target.files && e.target.file[0])
    {
      setSelectedFiles(prev =>({...prev,[shipId]: e.target.files?.[0]}))
    }
  }

  const rowHeader = [
    "Name",
    "IMO",
    "Flag",
    "Class",
    "Owner",
    "File",
    "Actions",
  ];

  useEffect(() => {
    const getShips = async () => {
      try {
        setLoading(true);
        setError(null);

        const data = await fetchAllShips();
        setShips(data);
      } catch (err: unknown) {
        if (axios.isAxiosError(err)) {
          setError(err.response?.data?.error || "Failed to load fleet data.");
        } else {
          setError("An unexpected error occurred.");
        }
      } finally {
        setLoading(false);
      }
    };

    getShips();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#2A9D8F]"></div>
          <p className="text-slate-500 font-medium">Synchronizing fleet data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 md:p-8 bg-slate-50 animate-fade-in space-y-8">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-8">
        <div>
          <h1 className="text-3xl font-bold text-[#264653] tracking-tight">Manage Fleet</h1>
          <p className="text-slate-500 mt-1 text-sm font-medium">View ship details and upload crew manifests.</p>
        </div>
        
        {error && (
          <div className="bg-red-50 text-red-600 px-4 py-2 rounded-xl text-sm font-bold border border-red-100 flex items-center gap-2">
            {error}
          </div>
        )}
      </div>

      {/* Table Section */}
      <div className="bg-white rounded-[2rem] shadow-xl shadow-slate-200/60 border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                {rowHeader.map((row, index) => (
                  <th key={index} className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                    {row}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-50">
              {ships.length > 0 ? (
                ships.map((ship) => (
                  <tr key={ship.ship_id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 py-4 text-sm font-bold text-[#264653]">{ship.ship_name}</td>
                    <td className="px-6 py-4 text-sm text-slate-600 font-mono">{ship.imo_number}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{ship.flag}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{ship.class}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{ship.owner}</td>
                    <td className="px-6 py-4">
                      <label className="cursor-pointer bg-slate-100 hover:bg-slate-200 text-slate-500 px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all inline-block">
                        Choose File
                        <input type="file" className="hidden" />
                      </label>
                    </td>
                    <td className="px-6 py-4">
                      <button className="bg-[#264653] hover:bg-[#1d353f] text-white px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider shadow-sm transition-all active:scale-95">
                        Upload Crew
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={rowHeader.length} className="px-6 py-20 text-center">
                    <p className="text-slate-400 font-medium italic text-sm">No ships registered in the fleet yet.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ManageShips;

