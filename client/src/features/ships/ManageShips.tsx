import React, { useState, useEffect, ChangeEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
// Ensure these functions are exported from your api.ts
import { fetchAllShips, Ships, uploadCrewExcel, deleteShip } from './api'; 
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

  // Added "Actions" to manage Edit/Delete clearly
  const rowHeader = ["Name", "IMO", "Flag", "Class", "Owner", "Crew Data (Excel)", "Upload", "Actions"];

  useEffect(() => {
    const getShips = async () => {
      try {
        setLoading(true);
        setError(null);
        // If companyId exists in URL, we fetch ships for that company
        const data = await fetchAllShips(companyId); 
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
  }, [companyId]);

  // --- DELETE HANDLER ---
  const handleDelete = async (shipId: string, shipName: string) => {
    const confirmed = window.confirm(`Are you sure you want to delete ${shipName}? This will remove all associated data.`);
    if (!confirmed) return;

    try {
      setError(null);
      await deleteShip(shipId);
      // Logic Concept: Immutable State Update (filtering out the deleted item)
      setShips(prev => prev.filter(s => s.ship_id !== shipId));
      alert("Vessel removed successfully.");
    } catch (err: unknown) {
      if(axios.isAxiosError(err))
      {
        setError(err.response?.data?.error || "Could not delete vessel.");
      }
      else
      {
        setError("An unexpected error occured");
      }  
    }
  };

  // --- EDIT HANDLER ---
  const handleEdit = (shipId: string) => {
    // Navigates to an edit route, e.g., /fleet/edit/:shipId
    navigate(`/ships/${shipId}`);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>, shipId: string) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFiles(prev => ({ ...prev, [shipId]: e.target.files![0] }));
    }
  };

  const handleUpload = async(shipId:string)=>{
    const file = selectedFiles[shipId];
    if(!file || !companyId) {
      setError("Please select file first or company not entered");
      return;
    }

    try {
      setUploadShipId(shipId);
      setError(null);
      const response = await uploadCrewExcel(shipId, companyId, file);
      alert(response.message || "File upload and processed successfully");

      setSelectedFiles(prev => {
        const newState = {...prev};
        delete newState[shipId]; // Clear file after success
        return newState;
      });
    } catch (err: unknown) {
        if(axios.isAxiosError(err)) {
          setError(err.response?.data?.error || "Server error during upload")
        } else {
          setError("An unexpected error occured");
        }
    } finally {
      setUploadShipId(null);
    }
  }

  const filteredShips = ships.filter(s => {
    const matchesSearch = s.ship_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          s.imo_number?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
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
      
      <div className="flex items-center justify-between bg-blue-600 px-8 py-5 rounded-xl">
  <h1 className="text-2xl font-semibold text-white tracking-tight">
    Fleet Management
  </h1>

  <button
    onClick={() => navigate(-1)}
    className="text-white/90 hover:text-white text-sm font-medium transition-colors"
  >
    ← Back to Fleet
  </button>
</div>

{error && (
  <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-xl flex items-center justify-between shadow-sm">
    <span className="text-sm font-medium">{error}</span>
    <button
      onClick={() => setError(null)}
      className="text-red-500 hover:text-red-700 font-semibold"
    >
      ✕
    </button>
  </div>
)}

<div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
  <label className="block text-sm font-semibold text-slate-700 mb-2">
    Quick Search
  </label>

  <input
    type="text"
    placeholder="Search name or IMO..."
    value={searchQuery}
    onChange={(e) => setSearchQuery(e.target.value)}
    className="
      w-full max-w-md px-5 py-3
      bg-white border border-slate-300 rounded-md
      text-base text-slate-800 placeholder-slate-400
      focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500
      transition
    "
  />
</div>

<div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
  <div className="overflow-x-auto">
    <table className="w-full text-left border-collapse">
      <thead>
        <tr className="bg-blue-600">
          {rowHeader.map((header, index) => (
            <th
              key={index}
              className="px-6 py-4 text-sm font-semibold text-white"
            >
              {header}
            </th>
          ))}
        </tr>
      </thead>

      <tbody className="divide-y divide-slate-200">
        {filteredShips.map((ship) => (
          <tr key={ship.ship_id} className="hover:bg-slate-50 transition-colors">
            <td className="px-6 py-4 text-sm font-medium text-slate-900">
              {ship.ship_name}
            </td>
            <td className="px-6 py-4 text-sm text-slate-700">
              {ship.imo_number}
            </td>
            <td className="px-6 py-4 text-sm text-slate-700">{ship.flag}</td>
            <td className="px-6 py-4 text-sm text-slate-700">{ship.class}</td>
            <td className="px-6 py-4 text-sm text-slate-700">{ship.owner}</td>

            <td className="px-6 py-4">
              <label className="cursor-pointer bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-md text-sm font-medium transition inline-block truncate max-w-[200px]">
                {selectedFiles[ship.ship_id]
                  ? selectedFiles[ship.ship_id].name
                  : "Choose file"}
                <input
                  type="file"
                  accept=".xlsx, .xls, .csv"
                  className="hidden"
                  onChange={(e) => handleFileChange(e, ship.ship_id)}
                />
              </label>
            </td>

            <td className="px-6 py-4">
              <button
                disabled={
                  !selectedFiles[ship.ship_id] ||
                  uploadingShipId === ship.ship_id
                }
                onClick={() => handleUpload(ship.ship_id)}
                className={`px-5 py-2 rounded-md text-sm font-medium transition ${
                  selectedFiles[ship.ship_id]
                    ? "bg-green-500 text-white hover:bg-green-600"
                    : "bg-slate-100 text-slate-300 cursor-not-allowed"
                }`}
              >
                {uploadingShipId === ship.ship_id ? "Uploading..." : "Upload"}
              </button>
            </td>


                  {/* --- EDIT & DELETE ACTION BUTTONS --- */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => handleEdit(ship.ship_id)}
                        className="p-2 text-slate-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-all"
                        title="Edit Ship"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                      </button>
                      <button 
                        onClick={() => handleDelete(ship.ship_id, ship.ship_name)}
                        className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                        title="Delete Ship"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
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