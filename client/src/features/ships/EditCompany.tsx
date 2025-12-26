import React, { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { editCompany, fetchCompanyById, CompanyData, BackendCompanyResponse} from './api';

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

  useEffect(() => {
  const loadData = async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError(null);
      
      // Replace : any with the specific backend response interface
      const data = await fetchCompanyById(id) as unknown as BackendCompanyResponse;
      
      // Mapping logic remains the same but is now type-safe
      setCompany({
        companyName: data.company_name || "",
        addressRegional: data.regional_address || "",
        addressIsm: data.ism_address || "",
        role: data.role || "",
        shipType: data.type || "",
        personOfContact: data.contact_person_name || "",
        phoneNumber: data.phone_no || "",
        email: data.email || "",
        username: data.username || "",
        password: "" 
      });
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.error || "Failed to load data");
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
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!id) return;
    try {
      setLoading(true);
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

  // Original Template Styles
  const labelStyle = "text-xs font-bold text-[#264653] uppercase tracking-wider ml-1 mb-2 block";
  const inputStyle = "w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#2A9D8F]/20 focus:border-[#2A9D8F] transition-all outline-none text-sm text-slate-700";

  return (
    <div className='min-h-screen p-4 md:p-8 bg-slate-50 animate-fade-in'>
      {/* Header Section */}
      <div className='max-w-3xl mx-auto mb-8 flex items-center justify-between'>
        <div>
          <h1 className='text-3xl font-bold text-[#264653] tracking-tight'>Edit Organization</h1>
          <p className='text-slate-500 font-medium'>Update profile details for {company.companyName || "Partner"}</p>
        </div>
        <button 
          onClick={() => navigate(-1)}
          className='text-slate-400 hover:text-[#2A9D8F] font-bold text-sm transition-colors'
        >
          &larr; Back to List
        </button>
      </div>

      <div className='max-w-3xl mx-auto bg-white rounded-[2rem] shadow-xl shadow-slate-200/60 border border-slate-100 overflow-hidden'>
        <form onSubmit={handleSubmit} className='p-8 md:p-12 space-y-8'>
          
          {error && (
            <div className="p-4 bg-red-50 border border-red-100 text-red-600 rounded-xl text-sm flex items-center gap-2">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {error}
            </div>
          )}

          <div className='space-y-6'>
            {/* Role Dropdown */}
            <div>
              <label className={labelStyle}>Partner Role</label>
              <select name="role" value={company.role} onChange={handleChange} className={inputStyle}>
                <option value="Owner">Owner</option>
                <option value="Manager">Manager</option>
                <option value="Technical Manager">Technical Manager</option>
                <option value="Ship Owner">Ship Owner</option>
              </select>
            </div>

            {/* Regional Address */}
            <div>
              <label className={labelStyle}>Regional Address</label>
              <input type='text' name='addressRegional' value={company.addressRegional} onChange={handleChange} className={inputStyle} />
            </div>

            {/* ISM Address */}
            <div>
              <label className={labelStyle}>ISM Address</label>
              <input type='text' name='addressIsm' value={company.addressIsm} onChange={handleChange} className={inputStyle} />
            </div>

            {/* Type */}
            <div>
              <label className={labelStyle}>Vessel Type Focus</label>
              <input type='text' name='shipType' value={company.shipType} onChange={handleChange} className={inputStyle} />
            </div>

            {/* Contact Person Name */}
            <div>
              <label className={labelStyle}>Primary Contact Person</label>
              <input type='text' name='personOfContact' value={company.personOfContact} onChange={handleChange} className={inputStyle} />
            </div>

            {/* Phone Number */}
            <div>
              <label className={labelStyle}>Business Phone</label>
              <input type='text' name='phoneNumber' value={company.phoneNumber} onChange={handleChange} className={inputStyle} />
            </div>

            {/* Email ID */}
            <div>
              <label className={labelStyle}>Official Email Address</label>
              <input type='email' name='email' value={company.email} onChange={handleChange} className={inputStyle} />
            </div>
          </div>

          {/* Action Buttons */}
          <div className='pt-8 border-t border-slate-100 flex items-center justify-between'>
            <button 
              type='button' 
              onClick={() => navigate(-1)} 
              className='text-slate-400 hover:text-red-500 font-bold text-sm transition-all'
            >
              Discard Changes
            </button>
            <button 
              type='submit' 
              disabled={loading}
              className='bg-[#264653] hover:bg-[#1d353f] text-white px-10 py-3.5 rounded-2xl font-black text-sm uppercase tracking-widest shadow-lg shadow-[#264653]/20 transition-all active:scale-95 flex items-center gap-2'
            >
              {loading ? (
                <>
                  <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                  Saving...
                </>
              ) : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditCompany;