import React, { ChangeEvent, FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useParams } from 'react-router-dom';
import {registerShip} from './api'

interface NewShip {
    name: string;
    ImoNumber: string;
    flag: string;
    class: string;
    owner: string;
    validity: string;
    shipType: string; // Added field to interface
    username: string;
    password: string;
}

const AddShip = () => {
    const navigate = useNavigate();
    const [ship, setShip] = useState<NewShip>({
        name: "",
        ImoNumber: "",
        flag: "",
        class: "",
        owner: "",
        validity: "",
        shipType: "", 
        username: "",
        password: "",
    });
    const { companyId } = useParams<{ companyId: string }>();

    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setShip((prev) => ({ ...prev, [name]: value }));
    }

    const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await registerShip(ship, companyId); 
    navigate(-1);
  };

    return (
        <div className='min-h-screen p-8 animate-fade-in space-y-8'
            style={{ background: 'linear-gradient(135deg, rgba(0, 175, 185, 0.08) 0%, rgba(254,217,183,0.08) 100%)' }}>

            {/** Header */}
            <div className='flex items-center justify-between border-b border-slate-200 pb-6'>
                <div className='flex flex-col'>
                    <h1 className='text-3xl font-bold text-[#264653] tracking-tight'>
                        Add New Vessel
                    </h1>
                    <p className='text-slate-500 mt-1 text-sm font-medium'>Register a new ship into the fleet management system</p>
                </div>
                <button 
                    onClick={() => navigate(-1)}
                    className='text-slate-500 hover:text-[#264653] font-bold text-sm transition-colors'>
                    ← Back to Fleet
                </button>
            </div>

            {/** Form Container */}
            <div className='max-w-4xl mx-auto'>
                <form onSubmit={handleSubmit} className='bg-white/60 backdrop-blur-md p-8 rounded-3xl border border-white shadow-xl space-y-8'>
                    
                    <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                        {/** Section: Vessel Details */}
                        <div className='space-y-4 md:col-span-2'>
                            <h2 className='text-[#2A9D8F] font-bold text-xs uppercase tracking-widest border-b border-[#2A9D8F]/20 pb-2'>Vessel Identification</h2>
                        </div>

                        <div className='flex flex-col gap-2'>
                            <label className='text-xs font-bold text-[#264653] uppercase ml-1'>Vessel Name</label>
                            <input 
                                type='text' name='name' value={ship.name} onChange={handleChange}
                                placeholder='Enter Vessel Name'
                                className='px-4 py-3 bg-white/80 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2A9D8F]/30 transition-all'
                                required
                            />
                        </div>

                        <div className='flex flex-col gap-2'>
                            <label className='text-xs font-bold text-[#264653] uppercase ml-1'>IMO Number</label>
                            <input 
                                type='text' name='ImoNumber' value={ship.ImoNumber} onChange={handleChange}
                                placeholder='e.g. 9123456'
                                className='px-4 py-3 bg-white/80 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2A9D8F]/30 transition-all'
                                required
                            />
                        </div>

                        {/** Vessel Type Field */}
                        <div className='flex flex-col gap-2'>
                            <label className='text-xs font-bold text-[#264653] uppercase ml-1'>Vessel Type</label>
                            <input 
                                type='text' name='shipType' value={ship.shipType} onChange={handleChange}
                                placeholder='e.g. Container, Tanker, LNG'
                                className='px-4 py-3 bg-white/80 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2A9D8F]/30 transition-all'
                                required
                            />
                        </div>

                        <div className='flex flex-col gap-2'>
                            <label className='text-xs font-bold text-[#264653] uppercase ml-1'>Flag</label>
                            <input 
                                type='text' name='flag' value={ship.flag} onChange={handleChange}
                                placeholder='Enter Flag'
                                className='px-4 py-3 bg-white/80 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2A9D8F]/30 transition-all'
                            />
                        </div>

                        <div className='flex flex-col gap-2'>
                            <label className='text-xs font-bold text-[#264653] uppercase ml-1'>Owner</label>
                            <input 
                                type='text' name='owner' value={ship.owner} onChange={handleChange}
                                placeholder='Enter Owner'
                                className='px-4 py-3 bg-white/80 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2A9D8F]/30 transition-all'
                            />
                        </div>

                        <div className='flex flex-col gap-2'>
                            <label className='text-xs font-bold text-[#264653] uppercase ml-1'>Class</label>
                            <input 
                                type='text' name='class' value={ship.class} onChange={handleChange}
                                placeholder='Enter Class'
                                className='px-4 py-3 bg-white/80 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2A9D8F]/30 transition-all'
                            />
                        </div>

                        <div className='flex flex-col gap-2 md:col-span-2 lg:col-span-1'>
                            <label className='text-xs font-bold text-[#264653] uppercase ml-1'>Validity</label>
                            <input 
                                type='date' name='validity' value={ship.validity} onChange={handleChange}
                                className='px-4 py-3 bg-white/80 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2A9D8F]/30 transition-all'
                            />
                        </div>

                        {/** Section: Credentials */}
                    

                        <div className='flex flex-col gap-2'>
                            <label className='text-xs font-bold text-[#264653] uppercase ml-1'>Username</label>
                            <input 
                                type='text' name='username' value={ship.username} onChange={handleChange}
                                placeholder='Enter username'
                                className='px-4 py-3 bg-white/80 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2A9D8F]/30 transition-all'
                                required
                            />
                        </div>

                        <div className='flex flex-col gap-2'>
                            <label className='text-xs font-bold text-[#264653] uppercase ml-1'>Password</label>
                            <input 
                                type='password' name='password' value={ship.password} onChange={handleChange}
                                placeholder='Enter Password'
                                className='px-4 py-3 bg-white/80 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2A9D8F]/30 transition-all'
                                required
                            />
                        </div>
                    </div>

                    <div className='pt-6 flex justify-end gap-4'>
                        <button 
                            type='button'
                            onClick={() => navigate(-1)}
                            className='px-8 py-3 rounded-xl font-bold text-sm text-slate-500 hover:bg-slate-100 transition-all'>
                            Cancel
                        </button>
                        <button 
                            type='submit' 
                            className='bg-[#264653] hover:bg-[#1d353f] text-white px-10 py-3 rounded-xl font-bold text-sm shadow-lg shadow-[#264653]/20 transition-all active:scale-95'>
                            Create Ship
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default AddShip;