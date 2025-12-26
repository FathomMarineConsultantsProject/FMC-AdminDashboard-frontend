import React, { useState, ChangeEvent, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { registerCompany } from './api';
import axios from 'axios';

interface CompanyData {
  companyName: string;
  addressRegional: string;
  addressIsm: string;
  role: string;
  shipType: string;
  personOfContact: string;
  phoneNumber: string;
  email: string;
  username: string;
  password?: string;
}

const AddCompany = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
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

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setCompany((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await registerCompany(company);
      navigate('/ships');
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.error || "Failed to register organization");
      } else {
        setError("An unexpected error occurred");
      }
    } finally {
      setLoading(false);
    }
  };

  // Reusable input style to match your original design
  const inputClass = "w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#2A9D8F]/20 focus:border-[#2A9D8F] transition-all outline-none text-sm";

  return (
    <div className='min-h-screen p-4 md:p-8 bg-slate-50 animate-fade-in'>
      <div className='max-w-5xl mx-auto mb-8 flex items-center justify-between'>
        <div>
          <h1 className='text-3xl font-bold text-[#264653] tracking-tight'>Register New Company</h1>
        </div>
        <button 
          onClick={() => navigate(-1)}
          className='text-slate-400 hover:text-[#2A9D8F] font-bold text-sm transition-colors'
        >
          &larr; Back to List
        </button>
      </div>

      <div className='max-w-5xl mx-auto bg-white rounded-[2rem] shadow-xl shadow-slate-200/60 border border-slate-100 overflow-hidden'>
        <form onSubmit={handleSubmit} className='p-8 md:p-12 space-y-10'>
          
          {error && (
            <div className="p-4 text-sm text-red-600 bg-red-50 rounded-xl border border-red-100 flex items-center gap-2">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {error}
            </div>
          )}

          {/* New 2-Column Grid using your original input styles */}
          <div className='grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-6'>
            
            <div className='space-y-2'>
              <label className='text-xs font-bold text-slate-600 ml-1'>Company Name</label>
              <input type="text" name="companyName" value={company.companyName} onChange={handleChange} 
                className={inputClass} placeholder='e.g. Eastaway Ship Management' />
            </div>

            <div className='space-y-2'>
              <label className='text-xs font-bold text-slate-600 ml-1'>Address (Regional)</label>
              <input type="text" name="addressRegional" value={company.addressRegional} onChange={handleChange} 
                className={inputClass} placeholder='Office address' />
            </div>

            <div className='space-y-2'>
              <label className='text-xs font-bold text-slate-600 ml-1'>Address (ISM)</label>
              <input type="text" name="addressIsm" value={company.addressIsm} onChange={handleChange} 
                className={inputClass} placeholder='ISM address' />
            </div>

            <div className='space-y-2'>
              <label className='text-xs font-bold text-slate-600 ml-1'>Company Role</label>
              <select name="role" value={company.role} onChange={handleChange}
                className={inputClass}>
                <option value="">-- Select Role --</option>
                <option value="Ship Owner">Ship Owner</option>
                <option value="Manager">Manager</option>
                <option value="Technical Manager">Technical Manager</option>
              </select>
            </div>

            <div className='space-y-2'>
              <label className='text-xs font-bold text-slate-600 ml-1'>Type of Ship</label>
              <input type="text" name="shipType" value={company.shipType} onChange={handleChange} 
                className={inputClass} placeholder='e.g. Container' />
            </div>

            <div className='space-y-2'>
              <label className='text-xs font-bold text-slate-600 ml-1'>Contact Person Name</label>
              <input type="text" name="personOfContact" value={company.personOfContact} onChange={handleChange} 
                className={inputClass} placeholder='Full name' />
            </div>

            <div className='space-y-2'>
              <label className='text-xs font-bold text-slate-600 ml-1'>Phone Number</label>
              <input type="tel" name="phoneNumber" value={company.phoneNumber} onChange={handleChange}
                className={inputClass} placeholder='+1...' />
            </div>

            <div className='space-y-2'>
              <label className='text-xs font-bold text-slate-600 ml-1'>Email ID</label>
              <input type="email" name="email" value={company.email} onChange={handleChange}
                className={inputClass} placeholder='email@domain.com' />
            </div>

            <div className='space-y-2'>
              <label className='text-xs font-bold text-slate-600 ml-1'>Username</label>
              <input type="text" name="username" value={company.username} onChange={handleChange}
                className={inputClass} placeholder='Login username' />
            </div>

            <div className='space-y-2'>
              <label className='text-xs font-bold text-slate-600 ml-1'>Password</label>
              <input type="password" name="password" value={company.password} onChange={handleChange}
                className={inputClass} placeholder='••••••••' />
            </div>
          </div>

          <div className='pt-6'>
            <button type="submit" disabled={loading}
              className='w-full py-4 bg-[#2A9D8F] hover:bg-[#21867a] text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-lg shadow-[#2A9D8F]/30 transition-all active:scale-[0.98] flex items-center justify-center gap-2'
            >
              {loading ? (
                <>
                  <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></div>
                  Processing...
                </>
              ) : "Register Company"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddCompany;