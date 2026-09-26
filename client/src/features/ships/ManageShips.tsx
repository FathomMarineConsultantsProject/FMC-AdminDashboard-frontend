import { useState, useEffect, ChangeEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  uploadCrewExcel,
  deleteShip,
  fetchCompanyById,
  fetchAllShipsPagination
} from './api';
import { fetchShipOptions, fetchCompanyOptions } from '../crew/api';
import { Ships } from '@/types/ship';
import axios from 'axios';

// IMPORTANT: Adjust the path to wherever you saved the AddUserModal component
import { AddUserModal } from './AddUserModal';

const ManageShips = () => {
  const navigate = useNavigate();
  const { companyId } = useParams<{ companyId: string }>();

  // --- Auth & Role Data ---
  const roleString = localStorage.getItem('role')?.toLowerCase().trim() || "";
  const numericRoleId = roleString.includes('super') ? 1 : roleString.includes('admin') ? 2 : 3;
  const userCompanyId = localStorage.getItem('company_id');

  const canAddShip = numericRoleId === 1 || numericRoleId === 2;
  
  // --- UI state ---
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // --- Pagination and search state ---
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [totalItems, setTotalItems] = useState(0);

  
  // --- Data state ---
  const [ships, setShips] = useState<Ships[]>([]);
  const [companyName, setCompanyName] = useState<string>('Loading...');

  // --- Add User Modal State ---
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
  const [companiesList, setCompaniesList] = useState<{ company_id: string; company_name: string }[]>([]);
  const [shipsList, setShipsList] = useState<{ ship_id: string; ship_name: string }[]>([]);

  // --- File upload ---
  const [selectedFiles, setSelectedFiles] = useState<{ [key: string]: File }>({});
  const [uploadingShipId, setUploadShipId] = useState<string | null>(null);

  const rowHeader = [
    'Name',
    'IMO',
    'Flag',
    'Class',
    'Owner',
    'Crew Data (Excel)',
    'Upload',
    'Actions',
  ];

  // Fetch company info
  useEffect(() => {
    const getCompanyInfo = async () => {
      if (!companyId) return;
      try {
        const companyData = await fetchCompanyById(companyId);
        setCompanyName(companyData.company_name);
      } catch (error) {
        console.error("Failed to load company info", error)
      }
    };
    getCompanyInfo();
  }, [companyId]);

  // Debounced Search Input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setCurrentPage(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch Ships for Table
  useEffect(() => {
    const getShips = async () => {
      if (!companyId) return;
      try {
        setLoading(true);
        setError(null);
        const data = await fetchAllShipsPagination(companyId, currentPage, itemsPerPage, debouncedSearch);
        setShips(data.rows || []);
        setTotalItems(data.total || 0);
      } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
          setError(error.response?.data?.error || 'Failed to load ships')
        } else {
          setError('An unexpected error occured')
        }
      } finally {
        setLoading(false);
      }
    }
    getShips();
  }, [companyId, currentPage, debouncedSearch, itemsPerPage]);

  // --- Fetch Options for Add User Modal based on Role ---
  useEffect(() => {
    const loadModalOptions = async () => {
      try {
        if (numericRoleId === 1) {
          // SuperAdmin gets all companies and all ships
          const comps = await fetchCompanyOptions();
          setCompaniesList(comps);
          const shps = await fetchShipOptions();
          setShipsList(shps);
        } else {
          // Admin/Subadmin restrictions
          const comps = await fetchCompanyOptions();
          const myComp = comps.find((c: any) => String(c.company_id) === String(userCompanyId));

          if (myComp) {
            setCompaniesList([myComp]); // Lock dropdown to their own company
          } else if (userCompanyId) {
            setCompaniesList([{ company_id: userCompanyId, company_name: "My Company" }]);
          }

          // Fetch only ships for their specific company
          const shps = await fetchShipOptions(userCompanyId || undefined);
          setShipsList(shps);
        }
      } catch (error) {
        console.error("Failed to load options for Add User modal", error);
      }
    };
    loadModalOptions();
  }, [numericRoleId, userCompanyId]);

  const handleDelete = async (shipId: string, shipName: string) => {
    const confirmed = window.confirm(`Are you sure you want to delete ${shipName}?`);
    if (!confirmed) return;

    try { 
      setError(null);
      await deleteShip(shipId);
      setShips((prev) => prev.filter((s) => s.ship_id !== shipId));
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.error || 'Failed to delete ship.');
      }
    }
  };

  const handleEdit = (shipId: string) => navigate(`/ships/${shipId}`);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>, shipId: string) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFiles((prev) => ({ ...prev, [shipId]: e.target.files![0] }));
    }
  };

  const handleUpload = async (shipId: string) => {
    const file = selectedFiles[shipId];
    const targetCompanyId = companyId || localStorage.getItem('company_id');

    if (!file) return alert("Please select file first");
    if (!targetCompanyId) {
      alert("System Error: Company ID is missing. Cannot upload.");
      return;
    }

    try {
      setUploadShipId(shipId);
      setError(null);
      await uploadCrewExcel(shipId, targetCompanyId, file);
      alert('File uploaded successfully');
      setSelectedFiles((prev) => {
        const newState = { ...prev };
        delete newState[shipId];
        return newState;
      });
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.error || 'Upload failed.');
        alert(`Upload Failed: ${err.response?.data?.error || 'Unknown Error'}`);
      }
    } finally {
      setUploadShipId(null);
    }
  };

  const handleRowClick = (shipId: string) => {
    navigate(`/ships/${shipId}/crew`);
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  const totalPages = Math.ceil(totalItems / itemsPerPage);

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mx-auto max-w-7xl space-y-8">

        {/* Header */}
        <div className="flex flex-col sm:flex-row items-center justify-between px-8 py-5 rounded-xl shadow-lg bg-white gap-4">
          <h1 className="text-2xl font-bold text-black tracking-tight text-center sm:text-left">
            Ships for {companyName}
          </h1>

          <div className="flex items-center gap-3">
            {canAddShip && (
              <button onClick={() => navigate(`/ships/manageShip/${companyId}/addShip`)} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all shadow-sm flex items-center gap-2">
                <span className="text-base">🛳️</span>
                Add Ship
              </button>
            )}

            <button onClick={() => setIsAddUserModalOpen(true)} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all shadow-sm flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add Crew
            </button>

            <button onClick={() => navigate(-1)} className="bg-slate-100 hover:bg-slate-200 text-black px-4 py-2 rounded-lg text-sm font-medium transition-all border border-slate-200">
              ← Back
            </button>
          </div>
        </div>

        {/* Error banner */}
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

        {/* Search bar */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <input
            type="text"
            placeholder="Search name or IMO..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full max-w-md px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 outline-none"
          />
        </div>

        {/* Table container */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-blue-600 border-b border-slate-200">
                  {rowHeader.map((h, i) => (
                    <th key={i} className="px-6 py-4 text-xs font-bold text-white uppercase tracking-wider border-b border-blue-700 text-center align-middle whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {ships.length > 0 ? ships.map((ship) => (
                  <tr key={ship.ship_id} onClick={() => handleRowClick(ship.ship_id)} className="hover:bg-blue-50 transition-colors cursor-pointer">
                    <td className="px-6 py-4 text-left text-sm text-slate-700 font-bold text-center whitespace-nowrap">
                      {ship.ship_name}
                    </td>
                    <td className="px-6 py-4 align-middle text-sm text-slate-700 font-mono text-center whitespace-nowrap">
                      {ship.imo_number}
                    </td>
                    <td className="px-6 py-4 align-middle text-sm text-slate-700 text-center whitespace-nowrap">
                      {ship.flag}
                    </td>
                    <td className="px-6 py-4 align-middle text-sm text-slate-700 text-center whitespace-nowrap">
                      {ship.class}
                    </td>
                    <td className="px-6 py-4 align-middle text-sm text-slate-700 text-center whitespace-nowrap">
                      {ship.owner}
                    </td>

                    <td className="px-6 py-4 align-middle whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-center gap-3 w-full">
                        <label className="inline-flex items-center gap-2 cursor-pointer max-w-[220px] px-3 py-2 rounded-lg border border-slate-200 bg-white shadow-sm hover:bg-slate-50 transition select-none" title={selectedFiles[ship.ship_id] ? selectedFiles[ship.ship_id].name : 'Choose file'}>
                          <span className="text-sm font-semibold text-slate-700 truncate">
                            {selectedFiles[ship.ship_id] ? selectedFiles[ship.ship_id].name : 'Choose file'}
                          </span>
                          <input type="file" className="hidden" onChange={(e) => handleFileChange(e, ship.ship_id)} />
                        </label>
                        <span className="hidden lg:inline text-[13px] text-slate-500">.xlsx only</span>
                      </div>
                    </td>

                    <td className="px-6 py-4 align-middle whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-center w-full">
                        <button
                          onClick={() => handleUpload(ship.ship_id)}
                          disabled={!selectedFiles[ship.ship_id] || uploadingShipId === ship.ship_id}
                          className="inline-flex items-center justify-center gap-2 min-w-[120px] px-4 py-2 rounded-lg text-sm font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition disabled:bg-slate-100 disabled:text-slate-400 disabled:shadow-none disabled:hover:bg-slate-100"
                        >
                          {uploadingShipId === ship.ship_id ? (
                            <>
                              <span className="h-4 w-4 rounded-full border-2 border-white/40 border-t-white animate-spin" /> Uploading
                            </>
                          ) : (
                            <><span>⬆️</span> Upload</>
                          )}
                        </button>
                      </div>
                    </td>

                    <td className="px-6 py-4 align-middle whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-center gap-2 w-full">
                        <button onClick={() => handleEdit(ship.ship_id)} className="flex items-center gap-1.5 px-3 py-2 bg-amber-400 hover:bg-amber-500 text-white text-xs font-bold rounded-lg transition-colors shadow-sm">
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24"><path d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                          EDIT
                        </button>
                        <button onClick={() => handleDelete(ship.ship_id, ship.ship_name)} className="flex items-center gap-1.5 px-3 py-2 bg-red-500 hover:bg-red-600 text-white text-xs font-bold rounded-lg transition-colors shadow-sm">
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                          DELETE
                        </button>
                      </div>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={rowHeader.length} className="px-6 py-10 text-center text-sm text-slate-500">
                      No ships found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalItems > 0 && (
            <div className='flex flex-col sm:flex-row items-center justify-between px-6 py-4 border-t border-slate-200 bg-slate-50 gap-4 transition-all'>
              <div className='text-sm text-slate-600 text-center sm:text-left'>
                Showing <span className="font-bold text-slate-900">{((currentPage - 1) * itemsPerPage) + 1}</span> to{' '}
                <span className="font-bold text-slate-900">{Math.min(currentPage * itemsPerPage, totalItems)}</span> of{' '}
                <span className="font-bold text-slate-900">{totalItems}</span> results
              </div>
              <div className='flex items-center gap-2'>
                <button onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} disabled={currentPage === 1} className='group flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm'>
                  <svg className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
                  <span>Previous</span>
                </button>
                <span className="hidden sm:inline-flex px-4 py-2 bg-slate-100 text-slate-600 text-sm font-semibold rounded-lg border border-slate-200">
                  Page {currentPage} / {totalPages}
                </span>
                <span className="sm:hidden text-sm font-medium text-slate-600">{currentPage} / {totalPages}</span>
                <button onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))} disabled={currentPage === totalPages} className="group flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm">
                  <span>Next</span>
                  <svg className="w-4 h-4 transition-transform group-hover:translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* --- ADD USER MODAL --- */}
      <AddUserModal
        isOpen={isAddUserModalOpen}
        onClose={() => setIsAddUserModalOpen(false)}
        onSuccess={() => {
          // Action upon successful creation
          alert("User successfully added!");
        }}
        companies={companiesList}
        ships={shipsList}
        currentUserRoleId={numericRoleId}
      />
    </div>
  );
};

export default ManageShips;