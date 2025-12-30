import React, { useState, useEffect, ChangeEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { fetchAllShips, Ships, uploadCrewExcel } from './api';
import axios from 'axios';

const ManageShips = () => {
  const navigate = useNavigate();
  const { companyId } = useParams<{ companyId: string }>();
  
  const [ships, setShips] = useState<Ships[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<{ [key: string]: File }>({});
  const [uploadingShipId, setUploadShipId] = useState<string | null>(null);


  const rowHeader = ["Name", "IMO", "Flag", "Class", "Owner", "Crew Data (Excel)", "Actions"];

  useEffect(() => {
    const getShips = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchAllShips();
        setShips(data);
      } catch (err: unknown) {
        if (axios.isAxiosError(err)) {
          setError(err.response?.data?.error || "Failed to load ships.");
        } else {
          setError("An unexpected error occurred.");
        }
      } finally {
        setLoading(false);
      }
    };
    getShips();
  }, []);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>, shipId: string) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFiles(prev => ({ ...prev, [shipId]: e.target.files![0] }));
    }
  };

  const handleUpload = async(shipId:string)=>{

    const file = selectedFiles[shipId];
    // --- CONSOLE DATA FOR DEBUGGING ---
    console.group(`🚢 Upload Initiated for Ship ID: ${shipId}`);
    console.log("📍 Target Ship ID:", shipId);
    console.log("🏢 Associated Company ID:", companyId);
    console.log("📄 File to Upload:", file?.name, `(${file?.size} bytes)`);
    console.log("🔗 URL Parameter (companyId):", companyId); 
    console.groupEnd();
    if(!file || !companyId)
    {
      setError("Please select file first or company not entered");
      return;
    }

    try {
      setUploadShipId(shipId);
      setError(null);
      const response = await uploadCrewExcel(shipId, companyId, file);
      alert(response.message || "File upload and processed successfully");

      //clear the selection of this ship after successful upload
      setSelectedFiles(prev =>{
        const newState = {...prev};
        return newState;
      })
    } catch (err: unknown) {
        if(axios.isAxiosError(err))
        {
          setError(err.response?.data?.error || "Server error during upload")
        }
        else if(err instanceof Error)
        {
          setError(err.message);
        }
        else
        {
          setError("An unexpected error occured");
        }
    }finally{
      setUploadShipId(null);
    }
  }


  const filteredShips = ships.filter(s => {
    const matchesCompany = companyId ? String(s.company_id) === String(companyId) : true;
    const matchesSearch = s.ship_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                      s.imo_number?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCompany && matchesSearch;
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2A9D8F]"></div>
      </div>
    );
  }

  return (
    <div className='min-h-screen p-4 md:p-8 animate-fade-in space-y-8' 
      style={{ background: 'linear-gradient(135deg, rgba(0, 175, 185, 0.08) 0%, rgba(254,217,183,0.08) 100%)' }}>
      
      <div className='flex items-center justify-between border-b border-slate-200 pb-6'>
        <div className='flex flex-col'>
          <h1 className='text-3xl font-bold text-[#264653] tracking-tight'>Fleet Management</h1>
        </div>
        <button 
          onClick={() => navigate(-1)} 
          className='text-slate-400 hover:text-[#264653] font-bold text-sm transition-colors'
        >
          &larr; Back to Fleet
        </button>
      </div>

      {/* error dispaly */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-2xl flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-3">
            <svg className="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <span className="text-sm font-semibold">{error}</span>
          </div>
          <button onClick={() => setError(null)} className="text-red-400 hover:text-red-600 font-bold">✕</button>
        </div>
      )}

      <div className='bg-white/40 backdrop-blur-md p-6 rounded-2xl border border-white/60 shadow-sm flex flex-col md:flex-row md:items-end justify-between gap-4'>
        <div className='flex-1 max-w-md'>
          <label className='block text-xs font-bold text-[#264653] uppercase tracking-widest mb-2'>Quick Search</label>
          <input 
            type='text' 
            placeholder='Search name or IMO...' 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className='w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2A9D8F]/30 transition-all'
          />
        </div>
      </div>

      <div className="bg-white rounded-[2rem] shadow-xl shadow-slate-200/60 border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                {rowHeader.map((header, index) => (
                  <th key={index} className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-50">
              {filteredShips.length > 0 ? (
                filteredShips.map((ship) => (
                  <tr key={ship.ship_id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 py-4 text-sm font-bold text-[#264653]">{ship.ship_name}</td>
                    <td className="px-6 py-4 text-sm text-slate-600 font-mono">{ship.imo_number}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{ship.flag}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{ship.class}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{ship.owner}</td>
                    
                    {/**Excel sheet section */}
                    <td className="px-6 py-4">
                      <label className="cursor-pointer bg-slate-100 hover:bg-slate-200 text-slate-500 px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all inline-block truncate max-w-[140px]">
                        {selectedFiles[ship.ship_id] ? selectedFiles[ship.ship_id].name : "Select Excel"}
                        <input 
                          type="file" 
                          accept=".xlsx, .xls, .csv"
                          className="hidden" 
                          onChange={(e) => handleFileChange(e, ship.ship_id)} 
                        />
                      </label>
                    </td>
                    {/**Upload section */}
                    <td className="px-6 py-4 flex items-center gap-3">
                      <button 
                        disabled={!selectedFiles[ship.ship_id] || uploadingShipId === ship.ship_id}
                        onClick={()=>handleUpload(ship.ship_id)}
                        className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all ${
                          selectedFiles[ship.ship_id] 
                          ? "bg-[#2A9D8F] text-white hover:bg-[#21867a] shadow-sm active:scale-95" 
                          : "bg-slate-100 text-slate-300 cursor-not-allowed"
                        }`}
                      >
                        {uploadingShipId === ship.ship_id ? "Uploading..." : "Upload"}
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={rowHeader.length} className="px-6 py-20 text-center">
                    <p className="text-slate-400 font-medium italic text-sm">No vessels found matching your criteria.</p>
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