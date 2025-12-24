import React, { useState, ChangeEvent, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';

interface EditOrganization {
  role: string;
  regionalAddress: string;
  ismAddress: string;
  type: string;
  name: string;
  phoneNumber: string;
  email: string;
}

const EditCompany = () => {
  const navigate = useNavigate();
  const [company, setCompany] = useState<EditOrganization>({
    role: "",
    regionalAddress: "",
    ismAddress: "",
    type: "",
    name: "",
    phoneNumber: "",
    email: "",
  });

  const vesselTypes = [
    "Container",
    "Tankers",
    "Bunker Barges LPG",
    "Bulk Carriers"
  ];

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setCompany((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    console.log("Updated Company Data:", company);
  };

  return (
    <div className='min-h-screen p-8 animate-fade-in space-y-8'
      style={{ background: 'linear-gradient(135deg, rgba(0, 175, 185, 0.08) 0%, rgba(254,217,183,0.08) 100%)' }}>

      {/** Header */}
      <div className='flex items-center justify-between border-b border-slate-200 pb-6'>
        <div className='flex flex-col'>
          <h1 className='text-3xl font-bold text-[#264653] tracking-tight'>
            Edit Company Profile
          </h1>
          <p className='text-slate-500 mt-1 text-sm font-medium'>Update organization details and partnership information</p>
        </div>
        <button 
          onClick={() => navigate(-1)}
          className='text-slate-500 hover:text-[#264653] font-bold text-sm transition-colors'>
          ← Cancel Changes
        </button>
      </div>

      {/** Form Container */}
      <div className='max-w-4xl mx-auto'>
        <form onSubmit={handleSubmit} className='bg-white/60 backdrop-blur-md p-8 rounded-3xl border border-white shadow-xl space-y-8'>
          
          <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
            {/** Section Header */}
            <div className='space-y-4 md:col-span-2'>
                <h2 className='text-[#2A9D8F] font-bold text-xs uppercase tracking-widest border-b border-[#2A9D8F]/20 pb-2'>General Information</h2>
            </div>

            <div className='flex flex-col gap-2'>
              <label className='text-xs font-bold text-[#264653] uppercase ml-1'>Company Name</label>
              <input 
                type='text' name='name' value={company.name} onChange={handleChange}
                placeholder='Enter Name'
                className='px-4 py-3 bg-white/80 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2A9D8F]/30 transition-all'
              />
            </div>

            <div className='flex flex-col gap-2'>
              <label className='text-xs font-bold text-[#264653] uppercase ml-1'>Vessel Type</label>
              <select 
                name="type" value={company.type} onChange={handleChange}
                className='px-4 py-3 bg-white/80 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2A9D8F]/30 transition-all'
              >
                <option value="">Select Vessel Type</option>
                {vesselTypes.map((vessel, index) => (
                  <option key={index} value={vessel}>{vessel}</option>
                ))}
              </select>
            </div>

            <div className='flex flex-col gap-2'>
              <label className='text-xs font-bold text-[#264653] uppercase ml-1'>Email Address</label>
              <input 
                type='email' name='email' value={company.email} onChange={handleChange}
                placeholder='Enter email'
                className='px-4 py-3 bg-white/80 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2A9D8F]/30 transition-all'
              />
            </div>

            <div className='flex flex-col gap-2'>
              <label className='text-xs font-bold text-[#264653] uppercase ml-1'>Phone Number</label>
              <input 
                type='text' name='phoneNumber' value={company.phoneNumber} onChange={handleChange}
                placeholder='Enter Phone Number'
                className='px-4 py-3 bg-white/80 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2A9D8F]/30 transition-all'
              />
            </div>

            <div className='flex flex-col gap-2 md:col-span-2'>
              <label className='text-xs font-bold text-[#264653] uppercase ml-1'>Role</label>
              <input 
                type='text' name='role' value={company.role} onChange={handleChange}
                placeholder='e.g. Technical Manager, Owner'
                className='px-4 py-3 bg-white/80 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2A9D8F]/30 transition-all'
              />
            </div>

            {/** Addresses Section */}
            <div className='space-y-4 md:col-span-2 pt-4'>
                <h2 className='text-[#E9C46A] font-bold text-xs uppercase tracking-widest border-b border-[#E9C46A]/20 pb-2'>Office Locations</h2>
            </div>

            <div className='flex flex-col gap-2'>
              <label className='text-xs font-bold text-[#264653] uppercase ml-1'>Regional Address</label>
              <input 
                type='text' name='regionalAddress' value={company.regionalAddress} onChange={handleChange}
                placeholder='Enter regional Address'
                className='px-4 py-3 bg-white/80 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2A9D8F]/30 transition-all'
              />
            </div>

            <div className='flex flex-col gap-2'>
              <label className='text-xs font-bold text-[#264653] uppercase ml-1'>ISM Address</label>
              <input 
                type='text' name='ismAddress' value={company.ismAddress} onChange={handleChange}
                placeholder='ISM Address'
                className='px-4 py-3 bg-white/80 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2A9D8F]/30 transition-all'
              />
            </div>
          </div>

          <div className='pt-6 flex justify-end gap-4'>
            <button 
              type='button'
              onClick={() => navigate(-1)}
              className='px-8 py-3 rounded-xl font-bold text-sm text-slate-500 hover:bg-slate-100 transition-all'>
              Discard
            </button>
            <button 
              type='submit' 
              className='bg-[#264653] hover:bg-[#1d353f] text-white px-10 py-3 rounded-xl font-bold text-sm shadow-lg shadow-[#264653]/20 transition-all active:scale-95'>
              Save Updates
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditCompany;