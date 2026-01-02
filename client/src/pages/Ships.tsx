import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchAllCompanies, Company } from '../features/ships/api'; 
import axios from 'axios';

const Ships = () => {
  const navigate = useNavigate();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  //  userRole from localStorage
  const [userRole] = useState<string>(() => 
    (localStorage.getItem('role') || "").toLowerCase().trim()
  );


  const isSuperAdmin = userRole === 'super_admin' || userRole === 'superadmin';
  const isAdmin = userRole === 'admin';
  const canEditCompany = isSuperAdmin || isAdmin; 
  {/**API fetching */}
  useEffect(() => {
    const getCompanies = async () => {
      try {
        setLoading(true);
        setError(null); 

        const data = await fetchAllCompanies();
        console.log("All companies data ", data);
        setCompanies(data);
      } catch (err: unknown) {
        if (axios.isAxiosError(err)) {
          // Extracts error message from backend
          setError(err.response?.data?.error || "Failed to load fleet data.");
        } else {
          setError("An unexpected error occurred.");
        }
      } finally {
        setLoading(false);
      }
    };
    getCompanies();
  }, []);

  {/**Search filter */}
  const filteredCompanies = companies.filter(c => 
    c.company_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.company_id?.toString().toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Loading State
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2A9D8F]"></div>
      </div>
    );
  }

  // Error UI Block
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8 bg-slate-50">
        <div className="bg-white p-8 rounded-[2rem] shadow-xl border border-red-100 text-center max-w-md animate-fade-in">
          <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-[#264653] mb-2">Sync Error</h2>
          <p className="text-slate-500 text-sm mb-6">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="w-full bg-[#264653] text-white py-3 rounded-xl font-bold text-sm hover:bg-[#1d353f] transition-all"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className='min-h-screen p-8 animate-fade-in space-y-8'
      style={{ background: 'linear-gradient(135deg, rgba(0, 175, 185, 0.08) 0%, rgba(254,217,183,0.08) 100%)' }}>

      {/** Header Section **/}
      <div className='flex flex-col border-b border-slate-200 pb-6'>
        <h1 className='text-3xl font-bold text-[#264653] tracking-tight'>
          Ships and Companies
        </h1>
      </div>

      {/** Search and Add Button **/}
      <div className='bg-white/40 backdrop-blur-md p-6 rounded-2xl border border-white/60 shadow-sm flex flex-col md:flex-row md:items-end justify-between gap-4'>
        <div className='flex-1 max-w-md'>
          <label className='block text-xs font-bold text-[#264653] uppercase tracking-widest mb-2'>
            Search Company
          </label>
          <input 
            type='text' 
            placeholder='Search by name or ID...'
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className='w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2A9D8F]/30 transition-all'
          />
        </div>

        {/* ONLY Super Admin can Add New Company */}
        {isSuperAdmin && (
          <button 
            className='bg-[#2A9D8F] hover:bg-[#21867a] text-white px-6 py-2.5 rounded-xl font-bold text-sm shadow-md shadow-[#2A9D8F]/20 transition-all flex items-center gap-2'
            onClick={() => navigate('/ships/addCompany')}
          >
            <span>+ </span>Add New Company
          </button>
        )}
      </div>

      {/** Company List **/}
      <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
        {filteredCompanies.length === 0 ? (
          <div className="col-span-full py-20 text-center text-slate-400 italic">No companies found.</div>
        ) : (
          filteredCompanies.sort((a,b)=>{

            const dateA = new Date(a.updated_at || 0).getTime();
            const dateB = new Date(b.updated_at || 0).getTime();
            return dateB-dateA;
          })
          .map((company) => (
            <div key={company.company_id} className='bg-white rounded-[2rem] shadow-sm border border-slate-100 overflow-hidden hover:shadow-md transition-shadow flex flex-col'>
              <div className='bg-slate-50/50 px-6 py-4 border-b border-slate-100 flex justify-between items-center'>
                <h3 className='font-black text-[#264653] text-xl'>{company.company_name}</h3>
                <span className='bg-[#E9C46A]/20 text-[#264653] text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wider'>{company.role}</span>
              </div>

              <div className='p-6 flex-1 space-y-1.5 text-[17px] text-slate-800 '>
                <p><span className='font-bold text-black'>Role:</span> {company.role}</p>
                <p><span className='font-bold text-black'>Regional Address:</span> {company.regional_address}</p>
                <p><span className='font-bold text-black'>ISM Address:</span> {company.ism_address}</p>
                <p><span className='font-bold text-black'>Type:</span> {company.type}</p>
                <p><span className='font-bold text-black'>Contact Person Name:</span> {company.contact_person_name}</p>
                <p><span className='font-bold text-black'>Phone Number:</span> {company.phone_no}</p>
                <p><span className='font-bold text-black'>Email ID:</span> {company.email}</p>
                <p><span className='font-bold text-black'>Username:</span> {company.username}</p>
                <p><span className='font-bold text-black'>Password:</span> {company.password_hash}</p>
              </div>

              <div className='bg-slate-50/50 px-6 py-4 border-t border-slate-100 flex items-center justify-between gap-3'>
                {/* ONLY Super Admin and Admin can Edit Company */}
                {canEditCompany && (
                  <button 
                    onClick={() => navigate(`/ships/editCompany/${company.company_id}`)}
                    className='flex-1 bg-[#264653] text-white px-4 py-2.5 rounded-xl text-sm font-bold hover:bg-[#1d353f]'
                  >
                    Edit Company
                  </button>
                )}
                
                <button 
                  onClick={() => navigate(`/ships/manageShip/${company.company_id}`)}
                  className='flex-1 border-2 border-[#2A9D8F] text-[#2A9D8F] px-4 py-2 rounded-xl text-sm font-bold'
                >
                  View Ships
                </button>
                <button 
                  onClick={() => navigate(`/ships/manageShip/${company.company_id}/addShip`)}
                  className='flex-1 border-2 border-[#2A9D8F] text-[#2A9D8F] px-4 py-2 rounded-xl text-sm font-bold'
                >
                  Add Ship
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Ships;