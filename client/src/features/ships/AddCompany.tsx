import React, { useState, ChangeEvent, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';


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
  password: string;
}

const AddCompany = () => {
  const navigate = useNavigate();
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

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    console.log("Submitting Company Data:", company);
    // Logic for api.post('/addCompany', company)
  };

  return (
    <div className='min-h-screen p-4 md:p-8 bg-slate-50 animate-fade-in'>
      {/* Header */}
      <div className='max-w-4xl mx-auto mb-8 flex items-center justify-between'>
        <div>
          <h1 className='text-3xl font-bold text-[#264653] tracking-tight'>Register New Partner</h1>
          <p className='text-slate-500 font-medium'>Expand your fleet network by adding a new organization</p>
        </div>
        <button 
          onClick={() => navigate(-1)}
          className='text-slate-400 hover:text-[#2A9D8F] font-bold text-sm transition-colors'
        >
          &larr; Back to List
        </button>
      </div>

      {/* Form Container */}
      <div className='max-w-4xl mx-auto bg-white rounded-[2rem] shadow-xl shadow-slate-200/60 border border-slate-100 overflow-hidden'>
        <form onSubmit={handleSubmit} className='p-8 md:p-12 space-y-10'>
          
          {/* Section 1: Basic Information */}
          <section className='space-y-6'>
            <div className='flex items-center gap-4 mb-2'>
              <span className='h-8 w-8 rounded-full bg-[#2A9D8F]/10 text-[#2A9D8F] flex items-center justify-center font-black text-xs'>01</span>
              <h2 className='text-sm font-black text-slate-400 uppercase tracking-widest'>Core Identity</h2>
            </div>
            
            <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
              <div className='space-y-2'>
                <label className='text-xs font-bold text-slate-600 ml-1'>Company Name</label>
                <input type="text" name="companyName" value={company.companyName} onChange={handleChange} 
                  className='w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#2A9D8F]/20 focus:border-[#2A9D8F] transition-all outline-none text-sm'
                  placeholder='e.g. Eastaway Ship Management' />
              </div>
              <div className='space-y-2'>
                <label className='text-xs font-bold text-slate-600 ml-1'>Company Role</label>
                <select name="role" value={company.role} onChange={handleChange}
                  className='w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#2A9D8F]/20 focus:border-[#2A9D8F] transition-all outline-none text-sm cursor-pointer'>
                  <option value="">Select Role</option>
                  <option value="Owner">Owner</option>
                  <option value="Manager">Manager</option>
                  <option value="Technical Manager">Technical Manager</option>
                  <option value="Charterer">Charterer</option>
                </select>
              </div>
            </div>
          </section>

          {/* Section 2: Contact Details */}
          <section className='space-y-6'>
            <div className='flex items-center gap-4 mb-2'>
              <span className='h-8 w-8 rounded-full bg-[#E9C46A]/10 text-[#E9C46A] flex items-center justify-center font-black text-xs'>02</span>
              <h2 className='text-sm font-black text-slate-400 uppercase tracking-widest'>Global Reach</h2>
            </div>

            <div className='grid grid-cols-1 gap-6'>
              <div className='space-y-2'>
                <label className='text-xs font-bold text-slate-600 ml-1'>Regional Office Address</label>
                <textarea name="addressRegional" value={company.addressRegional} onChange={handleChange} rows={2}
                  className='w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#2A9D8F]/20 transition-all outline-none text-sm resize-none' />
              </div>
            </div>

            <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
              <div className='space-y-2'>
                <label className='text-xs font-bold text-slate-600 ml-1'>Point of Contact</label>
                <input type="text" name="personOfContact" value={company.personOfContact} onChange={handleChange} 
                  className='w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-[#2A9D8F]/20 transition-all outline-none' />
              </div>
              <div className='space-y-2'>
                <label className='text-xs font-bold text-slate-600 ml-1'>Phone Number</label>
                <input type="tel" name="phoneNumber" value={company.phoneNumber} onChange={handleChange}
                  className='w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-[#2A9D8F]/20 transition-all outline-none' />
              </div>
              <div className='space-y-2'>
                <label className='text-xs font-bold text-slate-600 ml-1'>Email Address</label>
                <input type="email" name="email" value={company.email} onChange={handleChange}
                  className='w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-[#2A9D8F]/20 transition-all outline-none' />
              </div>
            </div>
          </section>

          {/* Section 3: Credentials */}
          <section className='p-6 bg-[#264653]/5 rounded-2xl space-y-6'>
            <div className='flex items-center gap-4 mb-2'>
              <span className='h-8 w-8 rounded-full bg-[#264653]/10 text-[#264653] flex items-center justify-center font-black text-xs'>03</span>
              <h2 className='text-sm font-black text-[#264653] uppercase tracking-widest'>System Access</h2>
            </div>

            <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
              <div className='space-y-2'>
                <label className='text-xs font-bold text-slate-600 ml-1'>Username</label>
                <input type="text" name="username" value={company.username} onChange={handleChange}
                  className='w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-[#2A9D8F]/20 transition-all outline-none' />
              </div>
              <div className='space-y-2'>
                <label className='text-xs font-bold text-slate-600 ml-1'>Password</label>
                <input type="password" name="password" value={company.password} onChange={handleChange}
                  className='w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-[#2A9D8F]/20 transition-all outline-none' />
              </div>
            </div>
          </section>

          <div className='pt-6'>
            <button type="submit" 
              className='w-full py-4 bg-[#2A9D8F] hover:bg-[#21867a] text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-lg shadow-[#2A9D8F]/30 transition-all active:scale-[0.98]'>
              Register Organization
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddCompany;