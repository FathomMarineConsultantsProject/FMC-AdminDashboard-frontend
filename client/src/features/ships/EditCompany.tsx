
import React, { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { editCompany, fetchCompanyById, CompanyData } from './api';

const EditCompany = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  
  const [company, setCompany] = useState<CompanyData>({
  companyName: "",
  addressRegional: "",
  addressIsm: "",
  role: "",
  shipType: "", 
  personOfContact: "", 
  phoneNumber: "",
  email: "",
  username: "",
  password: "", 
});

  const vesselTypes = ["Container", "Tankers", "Bunker Barges LPG", "Bulk Carriers"];

  useEffect(() => {
  const loadData = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const data = await fetchCompanyById(id);
      setCompany(data);
    } catch (err: unknown) { // Change 'any' to 'unknown'
      if (axios.isAxiosError(err)) {
        // Backend returns errors in { error: "message" } format
        setError(err.response?.data?.error || "Failed to load data");
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("An unexpected error occurred");
      }
    } finally {
      setLoading(false);
    }
  };
  loadData();
}, [id]);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setCompany((prev) => ({ ...prev, [name]: value }));
    if (error) setError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!id) return;

    try {
      setLoading(true);
      setError(null);
      // Ensure data is sent with keys the backend expects
      await editCompany(id, company);
      navigate('/ships');
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.error || "Failed to update organization");
      } else {
        setError("An unexpected error occurred");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='min-h-screen p-8 animate-fade-in space-y-8'
      style={{ background: 'linear-gradient(135deg, rgba(0, 175, 185, 0.08) 0%, rgba(254,217,183,0.08) 100%)' }}>

      <div className='flex items-center justify-between border-b border-slate-200 pb-6'>
        <div className='flex flex-col'>
          <h1 className='text-3xl font-bold text-[#264653] tracking-tight'>Edit Company Profile</h1>
          <p className='text-slate-500 mt-1 text-sm font-medium'>Update organization details and partnership information</p>
        </div>
        <button onClick={() => navigate(-1)} className='text-slate-400 hover:text-[#264653] font-bold text-sm transition-colors'>
          ← Cancel Changes
        </button>
      </div>

      <div className='max-w-4xl mx-auto'>
        <form onSubmit={handleSubmit} className='bg-white/60 backdrop-blur-md p-8 rounded-3xl border border-white shadow-xl space-y-8'>
          
          {error && (
            <div className="p-4 bg-red-50 border border-red-200 text-red-600 rounded-xl text-sm flex items-center gap-2">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
              {error}
            </div>
          )}

          <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
            <div className='space-y-4 md:col-span-2'>
                <h2 className='text-[#2A9D8F] font-bold text-xs uppercase tracking-widest border-b border-[#2A9D8F]/20 pb-2'>General Information</h2>
            </div>

            <div className='flex flex-col gap-2'>
              <label className='text-xs font-bold text-[#264653] uppercase ml-1'>Company Name</label>
              <input type='text' name='companyName' value={company.companyName} onChange={handleChange} required
                className='px-4 py-3 bg-white/80 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2A9D8F]/30 transition-all' />
            </div>

            <div className='flex flex-col gap-2'>
              <label className='text-xs font-bold text-[#264653] uppercase ml-1'>Vessel Type</label>
              <select name="shipType" value={company.shipType} onChange={handleChange} required
                className='px-4 py-3 bg-white/80 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2A9D8F]/30 transition-all'>
                <option value="">Select Vessel Type</option>
                {vesselTypes.map((v, i) => <option key={i} value={v}>{v}</option>)}
              </select>
            </div>

            <div className='flex flex-col gap-2'>
              <label className='text-xs font-bold text-[#264653] uppercase ml-1'>Email Address</label>
              <input type='email' name='email' value={company.email} onChange={handleChange} required
                className='px-4 py-3 bg-white/80 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2A9D8F]/30 transition-all' />
            </div>

            <div className='flex flex-col gap-2'>
              <label className='text-xs font-bold text-[#264653] uppercase ml-1'>Phone Number</label>
              <input type='text' name='phoneNumber' value={company.phoneNumber} onChange={handleChange} required
                className='px-4 py-3 bg-white/80 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2A9D8F]/30 transition-all' />
            </div>

            <div className='flex flex-col gap-2 md:col-span-2'>
              <label className='text-xs font-bold text-[#264653] uppercase ml-1'>Role</label>
              <input type='text' name='role' value={company.role} onChange={handleChange} required
                className='px-4 py-3 bg-white/80 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2A9D8F]/30 transition-all' />
            </div>

            <div className='space-y-4 md:col-span-2 pt-4'>
                <h2 className='text-[#E9C46A] font-bold text-xs uppercase tracking-widest border-b border-[#E9C46A]/20 pb-2'>Office Locations</h2>
            </div>

            <div className='flex flex-col gap-2'>
              <label className='text-xs font-bold text-[#264653] uppercase ml-1'>Regional Address</label>
              <input type='text' name='addressRegional' value={company.addressRegional} onChange={handleChange} required
                className='px-4 py-3 bg-white/80 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2A9D8F]/30 transition-all' />
            </div>

            <div className='flex flex-col gap-2'>
              <label className='text-xs font-bold text-[#264653] uppercase ml-1'>ISM Address</label>
              <input type='text' name='addressIsm' value={company.addressIsm} onChange={handleChange} required
                className='px-4 py-3 bg-white/80 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2A9D8F]/30 transition-all' />
            </div>
          </div>

          <div className='pt-6 flex justify-end gap-4'>
            <button type='button' onClick={() => navigate(-1)}
              className='px-8 py-3 rounded-xl font-bold text-sm text-slate-400 hover:bg-slate-50 transition-all'>Discard</button>
            <button type='submit' disabled={loading}
              className='bg-[#264653] hover:bg-[#1d353f] disabled:bg-slate-300 text-white px-10 py-3 rounded-xl font-bold text-sm shadow-lg transition-all flex items-center gap-2'>
              {loading ? (
                <>
                  <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Updating...
                </>
              ) : 'Save Updates'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditCompany;

