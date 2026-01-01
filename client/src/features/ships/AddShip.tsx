// AddShip.tsx
import React, { ChangeEvent, FormEvent, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { registerShip, NewShip } from './api';

const AddShip = () => {
    const navigate = useNavigate();
    const { companyId } = useParams<{ companyId: string }>(); // Successfully captures UUID from URL
    
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [ship, setShip] = useState<NewShip>({
        name: "",
        ImoNumber: "",
        flag: "",
        class: "",
        owner: "",
        validity: "",
        shipType: "", 
    });

    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setShip((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            // Logs the data to prove it is being captured before sending
            console.log("Submitting Ship:", ship, "for Company:", companyId);
            await registerShip(ship, companyId); 
            navigate(-1);
        } catch (err: any) {
            setError(err.message); // Captures the 500 error from backend
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className='min-h-screen p-8 animate-fade-in space-y-8'
            style={{ background: 'linear-gradient(135deg, rgba(0, 175, 185, 0.08) 0%, rgba(254,217,183,0.08) 100%)' }}>

            <div className='flex items-center justify-between border-b border-slate-200 pb-6'>
                <div className='flex flex-col'>
                    <h1 className='text-3xl font-bold text-[#264653] tracking-tight'>Add New Vessel</h1>
                    <p className='text-slate-500 mt-1 text-sm font-medium'>Adding to Company: {companyId}</p>
                </div>
                <button onClick={() => navigate(-1)} className='text-slate-500 hover:text-[#264653] font-bold text-sm'>
                    ← Back
                </button>
            </div>

            <div className='max-w-4xl mx-auto'>
                <form onSubmit={handleSubmit} className='bg-white/60 backdrop-blur-md p-8 rounded-3xl border border-white shadow-xl space-y-8'>
                    
                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm font-bold">
                            Server Error: {error}
                        </div>
                    )}

                    <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                        <div className='flex flex-col gap-2'>
                            <label className='text-xs font-bold text-[#264653] uppercase ml-1'>Vessel Name</label>
                            <input type='text' name='name' value={ship.name} onChange={handleChange} placeholder='Enter Vessel Name' className='px-4 py-3 bg-white/80 border border-slate-200 rounded-xl text-sm' required />
                        </div>

                        <div className='flex flex-col gap-2'>
                            <label className='text-xs font-bold text-[#264653] uppercase ml-1'>IMO Number</label>
                            <input type='text' name='ImoNumber' value={ship.ImoNumber} onChange={handleChange} placeholder='e.g. 9123456' className='px-4 py-3 bg-white/80 border border-slate-200 rounded-xl text-sm' required />
                        </div>

                        <div className='flex flex-col gap-2'>
                            <label className='text-xs font-bold text-[#264653] uppercase ml-1'>Vessel Type</label>
                            <input type='text' name='shipType' value={ship.shipType} onChange={handleChange} placeholder='e.g. Tanker' className='px-4 py-3 bg-white/80 border border-slate-200 rounded-xl text-sm' required />
                        </div>

                        <div className='flex flex-col gap-2'>
                            <label className='text-xs font-bold text-[#264653] uppercase ml-1'>Flag</label>
                            <input type='text' name='flag' value={ship.flag} onChange={handleChange} className='px-4 py-3 bg-white/80 border border-slate-200 rounded-xl text-sm' />
                        </div>

                        <div className='flex flex-col gap-2'>
                            <label className='text-xs font-bold text-[#264653] uppercase ml-1'>Owner</label>
                            <input type='text' name='owner' value={ship.owner} onChange={handleChange} className='px-4 py-3 bg-white/80 border border-slate-200 rounded-xl text-sm' />
                        </div>

                        <div className='flex flex-col gap-2'>
                            <label className='text-xs font-bold text-[#264653] uppercase ml-1'>Class</label>
                            <input type='text' name='class' value={ship.class} onChange={handleChange} className='px-4 py-3 bg-white/80 border border-slate-200 rounded-xl text-sm' />
                        </div>

                        <div className='flex flex-col gap-2'>
                            <label className='text-xs font-bold text-[#264653] uppercase ml-1'>Validity</label>
                            <input type='date' name='validity' value={ship.validity} onChange={handleChange} className='px-4 py-3 bg-white/80 border border-slate-200 rounded-xl text-sm' />
                        </div>
                    </div>

                    <div className='pt-6 flex justify-end gap-4'>
                        <button type='button' disabled={loading} onClick={() => navigate(-1)} className='px-8 py-3 rounded-xl font-bold text-sm text-slate-500'>
                            Cancel
                        </button>
                        <button type='submit' disabled={loading} className='bg-[#264653] text-white px-10 py-3 rounded-xl font-bold text-sm'>
                            {loading ? "Registering..." : "Create Ship"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default AddShip;