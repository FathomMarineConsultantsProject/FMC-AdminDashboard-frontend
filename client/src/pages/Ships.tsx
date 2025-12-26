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

  useEffect(() => {
    const getCompanies = async () => {
      try {
        setLoading(true);
        const data = await fetchAllCompanies();
        setCompanies(data);
      } catch (err: unknown) {
        if (axios.isAxiosError(err)) {
          // Backend typically returns { error: "message" }
          setError(err.response?.data?.error || "Failed to load companies.");
        } else if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("An unexpected error occurred.");
        }
      } finally {
        setLoading(false);
      }
    };

    getCompanies();
  }, []);

  // Filter logic based on the database key 'company_name'
  const filteredCompanies = companies.filter(c => 
    c.company_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.company_id?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2A9D8F]"></div>
        <span className="ml-3 text-slate-500 font-medium">Loading fleet data...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <div className="bg-red-50 text-red-600 p-6 rounded-2xl border border-red-100 text-center max-w-md">
          <p className="font-bold mb-2">Error Loading Data</p>
          <p className="text-sm">{error}</p>
          <button onClick={() => window.location.reload()} className="mt-4 text-xs font-bold uppercase tracking-widest underline">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className='min-h-screen p-8 animate-fade-in space-y-8'
      style={{ background: 'linear-gradient(135deg, rgba(0, 175, 185, 0.08) 0%, rgba(254,217,183,0.08) 100%)' }}>

      {/** Header */}
      <div className='flex flex-col border-b border-slate-200 pb-6'>
        <h1 className='text-3xl font-bold text-[#264653] tracking-tight'>
          Ships and Companies
        </h1>
        <p className='text-slate-500 mt-1 text-sm font-medium'>Manage your organization's fleet space and partnerships</p>
      </div>

      {/** Search and Add Button */}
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

        <button 
          className='bg-[#2A9D8F] hover:bg-[#21867a] text-white px-6 py-2.5 rounded-xl font-bold text-sm shadow-md shadow-[#2A9D8F]/20 transition-all flex items-center gap-2'
          onClick={() => navigate('/ships/addCompany')}
        >
          <span>+ </span>Add New Company
        </button>
      </div>

      {/** List of companies */}
      <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
        {filteredCompanies.length === 0 ? (
          <div className="col-span-full py-20 text-center text-slate-400 italic">
            No companies found.
          </div>
        ) : (
          filteredCompanies.map((company) => (
            <div key={company.company_id} className='bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-md transition-shadow'>
              <div className='bg-slate-50/50 px-6 py-4 border-b border-slate-100 flex justify-between items-center'>
                <h3 className='font-bold text-[#264653] text-lg'>{company.company_name}</h3>
                <span className='bg-[#E9C46A]/20 text-[#264653] text-[10px] font-bold px-2 py-1 rounded-md uppercase'>{company.role}</span>
              </div>

              <div className='p-6 grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8 text-sm'>
                <div>
                  <p className='text-slate-400 text-xs font-bold uppercase mb-1'>Company Id</p>
                  <p className='text-slate-700 font-medium truncate'>{company.company_id}</p>
                </div>
                <div>
                  <p className='text-slate-400 text-xs font-bold uppercase mb-1'>Vessel Type</p>
                  <p className='text-slate-700'>{company.type}</p>
                </div>
                <div className='md:col-span-2'>
                  <p className='text-slate-400 text-xs font-bold uppercase mb-1'>Office Address</p>
                  <p className='text-slate-600 leading-relaxed'>{company.regional_address}</p>
                </div>
                <div>
                  <p className='text-slate-400 text-xs font-bold uppercase mb-1'>Contact Person</p>
                  <p>{company.contact_person_name}</p>
                </div>
                <div>
                  <p className='text-slate-400 text-xs font-bold uppercase mb-1'>Phone/Email</p>
                  <p className='text-slate-700'>{company.phone_no}</p>
                  <p className='text-slate-500 text-xs'>{company.email}</p>
                </div>
              </div>

              <div className='bg-slate-50/30 px-6 py-3 border-t border-slate-100 flex gap-6'>
                <div className='flex gap-2 items-center'>
                  <span className='text-[12px] font-bold text-slate-400 uppercase'>User :</span>
                  <span className='text-xs text-slate-600 font-mono'>{company.username}</span>
                </div>
              </div>

              <div className='bg-slate-50/50 px-6 py-4 border-t border-slate-100 flex items-center justify-between gap-4'>
                <button 
                  onClick={() => navigate(`/ships/editCompany/${company.company_id}`)}
                  className='flex-1 flex items-center justify-center gap-2 bg-[#264653] text-white px-4 py-2.5 rounded-xl text-sm font-bold hover:bg-[#1d353f] transition-all active:scale-95 shadow-sm shadow-[#264653]/20'
                >
                  Edit Company
                </button>
                <button 
                  onClick={() => navigate('/ships/manageShip')}
                  className='flex-1 flex items-center justify-center gap-2 border-2 border-[#2A9D8F] text-[#2A9D8F] px-4 py-2 rounded-xl text-sm font-bold hover:bg-[#2A9D8F] hover:text-white transition-all active:scale-95'
                >
                  View Ships
                </button>
                <button 
                  onClick={() => navigate('/ships/manageShip/addShip')}
                  className='flex-1 flex items-center justify-center gap-2 border-2 border-[#2A9D8F] text-[#2A9D8F] px-4 py-2 rounded-xl text-sm font-bold hover:bg-[#2A9D8F] hover:text-white transition-all active:scale-95'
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