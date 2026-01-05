import React, { useState, useEffect, ChangeEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { fetchAllShips, Ships, uploadCrewExcel, deleteShip, fetchCompanyById } from './api';
import axios from 'axios';

const ManageShips = () => {
  const navigate = useNavigate();
  const { companyId } = useParams<{ companyId: string }>();
  
  const [ships, setShips] = useState<Ships[]>([]);
  const [companyName, setCompanyName] = useState<string>("Loading...");
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null); // State used below
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<{ [key: string]: File }>({});
  const [uploadingShipId, setUploadShipId] = useState<string | null>(null);

  const rowHeader = ["Name", "IMO", "Flag", "Class", "Owner", "Crew Data (Excel)", "Upload", "Actions"];

  useEffect(() => {
    const getData = async () => {
      try {
        setLoading(true);
        setError(null);
        const [shipsData, companyData] = await Promise.all([
          fetchAllShips(companyId),
          fetchCompanyById(companyId!)
        ]);

        setShips(shipsData);
        setCompanyName(companyData.company_name);
      } catch (err: unknown) {
        if (axios.isAxiosError(err)) {
          setError(err.response?.data?.error || "Failed to load data.");
        } else {
          setError("An unexpected error occurred.");
        }
      } finally {
        setLoading(false);
      }
    };
    if (companyId) getData();
  }, [companyId]);

  const handleDelete = async (shipId: string, shipName: string) => {
    const confirmed = window.confirm(`Are you sure you want to delete ${shipName}?`);
    if (!confirmed) return;
    try {
      setError(null);
      await deleteShip(shipId);
      setShips(prev => prev.filter(s => s.ship_id !== shipId));
    } catch (err: unknown) {
        if (axios.isAxiosError(err)) {
            setError(err.response?.data?.error || "Failed to delete ship.");
        }
    }
  };

  const handleEdit = (shipId: string) => navigate(`/ships/${shipId}`);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>, shipId: string) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFiles(prev => ({ ...prev, [shipId]: e.target.files![0] }));
    }
  };

  const handleUpload = async(shipId:string)=>{
    const file = selectedFiles[shipId];
    if(!file || !companyId) return;
    try {
      setUploadShipId(shipId);
      setError(null);
      await uploadCrewExcel(shipId, companyId, file);
      alert("File uploaded successfully");
      setSelectedFiles(prev => {
        const newState = {...prev};
        delete newState[shipId];
        return newState;
      });
    } catch (err: unknown) {
        if (axios.isAxiosError(err)) {
            setError(err.response?.data?.error || "Upload failed.");
        }
    } finally { 
      setUploadShipId(null); 
    }
  }

  const filteredShips = ships.filter(s => 
    s.ship_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.imo_number?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className='min-h-screen p-4 md:p-8 space-y-8 bg-slate-50'>
      
      <div className="flex items-center justify-between px-8 py-5 rounded-xl shadow-lg bg-white">
        <h1 className="text-2xl font-bold text-black tracking-tight">
          Ships for {companyName}
        </h1>
        <button
          onClick={() => navigate(-1)}
          className="bg-slate-100 hover:bg-slate-200 text-black px-4 py-2 rounded-lg text-sm font-medium transition-all border border-slate-200"
        >
          ← Back
        </button>
      </div>

      {/* ERROR DISPLAY AREA - This uses the 'error' variable and fixes the linting issue */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-xl flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-3">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <span className="text-sm font-medium">{error}</span>
          </div>
          <button onClick={() => setError(null)} className="text-red-500 hover:text-red-700 font-bold text-xl leading-none">
            &times;
          </button>
        </div>
      )}

      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <input
          type="text"
          placeholder="Search name or IMO..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full max-w-md px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 outline-none"
        />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-blue-600 border-b border-slate-200">
                {rowHeader.map((h, i) => <th key={i} className="px-6 py-4 text-md font-bold text-white">{h}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredShips.map((ship) => (
                <tr key={ship.ship_id} className="hover:bg-slate-50/50">
                  <td className="px-6 py-5 text-md text-slate-700 font-bold">{ship.ship_name}</td>
                  <td className="px-6 py-5 text-md text-slate-700 font-mono">{ship.imo_number}</td>
                  <td className="px-6 py-5 text-md text-slate-700">{ship.flag}</td>
                  <td className="px-6 py-5 text-md text-slate-700">{ship.class}</td>
                  <td className="px-6 py-5 text-md text-slate-700">{ship.owner}</td>
                  {/* Replace your current "Crew Data (Excel)" cell + "Upload" cell with this UI */}

<td className="px-6 py-5">
  <div className="flex items-center gap-3">
    {/* File picker */}
    <label
      className="
        inline-flex items-center gap-2
        cursor-pointer
        max-w-[280px]
        px-3 py-2
        rounded-lg
        border border-slate-200
        bg-white
        shadow-sm
        hover:bg-slate-50
        transition
        select-none
      "
      title={
        selectedFiles[ship.ship_id]
          ? selectedFiles[ship.ship_id].name
          : "Choose file"
      }
    >
      <span className="text-slate-500">📎</span>

      <span className="text-xs font-semibold text-slate-700 truncate">
        {selectedFiles[ship.ship_id]
          ? selectedFiles[ship.ship_id].name
          : "Choose file"}
      </span>

      <span className="ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
        Browse
      </span>

      <input
        type="file"
        className="hidden"
        onChange={(e) => handleFileChange(e, ship.ship_id)}
      />
    </label>

    {/* Small hint */}
    <span className="hidden lg:inline text-[11px] text-slate-500">
      .xlsx only
    </span>
  </div>
</td>

<td className="px-6 py-4">
  <button
    onClick={() => handleUpload(ship.ship_id)}
    disabled={!selectedFiles[ship.ship_id] || uploadingShipId === ship.ship_id}
    className="
      inline-flex items-center justify-center gap-2
      min-w-[120px]
      px-4 py-2
      rounded-lg
      text-xs font-bold
      bg-emerald-600 hover:bg-emerald-700
      text-white
      shadow-sm
      transition
      disabled:bg-slate-100 disabled:text-slate-400 disabled:shadow-none
      disabled:hover:bg-slate-100
    "
  >
    {uploadingShipId === ship.ship_id ? (
      <>
        <span className="h-4 w-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
        Uploading
      </>
    ) : (
      <>
        <span>⬆️</span>
        Upload
      </>
    )}
  </button>
</td>

                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button 
                        onClick={() => handleEdit(ship.ship_id)} 
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-400 hover:bg-amber-500 text-white text-xs font-bold rounded-lg transition-colors shadow-sm"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
                          <path d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                        EDIT
                      </button>
                      
                      <button 
                        onClick={() => handleDelete(ship.ship_id, ship.ship_name)} 
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white text-xs font-bold rounded-lg transition-colors shadow-sm"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
                          <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                        DELETE
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ManageShips;