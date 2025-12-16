import React, { useState } from 'react'

interface User {
    name: string;
    email: string;
    role: 'Super Admin' | 'Admin' | 'Sub Admin';
}
const Header: React.FC = () => {
    const [open, setOpen] = useState(false);
    //Mock data - replace this with Redux selector later
    const user: User = {
        name: "John Doe",
        email: "john@example.com",
        role: "Super Admin"
    };
    return (
        //Header
        <header className='sticky top-0 z-50 w-full backdrop-blur-xl bg-white/70 border-b border-white/40 shadow-sm transition-all duration-300'>
            <div className='flex justify-between items-center px-6 py-4 max-w-7xl mx-auto'>
                {/*Logo*/}
                <div className='flex items-center gap-3 cursor-pointer group'>
                    <div className='w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex flex intems-center justify-center text-white shadow-lg group-hover:shadow-cyan-500/30 transition-all duration-300'>
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 19.5v-15m0 0l-6.75 6.75M12 4.5l6.75 6.75" />
                        </svg>
                    </div>
                    <h1 className='text-xl font-bold bg-linear-to-r from-slate-800 to bg-slate-600 bg-clip-text text-transparent tracking-tight'>
                        Marine Dashboard
                    </h1>
                </div>
                {/*Greeting message, fetch the user and write the name*/}
                <div className='flex items-center gap-6'>
                    <div className='hidden md:block text-right'>
                        <span className='text-xs text-slate-500 font-medium block'>Welcome back, </span>
                        <span className='text-sm font-boldtext-slate-700'>{user.name}</span>
                    </div>
                    {/*user section profile and sign out, add user name*/}
                    <div className='relative'>
                        <button onClick={() => setOpen(!open)}
                            className={`flex items-center gap-2 pl-2 pr-1 py-1 rounded-full border transition-all duration-200 ${open ? 'bg-white border-blue-200 ring-2 ring-blue-100' : 'bg-transparent border-transparent hover:bg-white/50'
                                }`}>
                            {/*Avatar circle */}
                            <div className=' p-2 rounded-full bg-gradient-to-br from-blue-100 to-cyan-100 border border-white shadow-sm flex item-center justify-center text-blue-600 font-bold text-sm'>
                                {user.name.split(' ')[0]}
                            </div>
                            {/*Chevron Icon*/}
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={`w-4 h-4 text-slate-500 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                            </svg>
                        </button>
                        {/*drop down menu conditional rendering*/}
                        {open && (
                            <>
                                {/*Clicking dropdown to cloase the drop down */}
                                <div className='fixed inset-0 z-10'
                                    onClick={() => setOpen(false)}></div>
                                <div className='absolute right-0 mt-3 w-72 z-20 origin-top-right rounded-2xl bg-white/80 backfrop-blur-2xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.1)] border border-white ring-1 ring-black/5 animate-in fade-in zoom-in-95 duration-100'>

                                    <div className='p-5 border-b border-slate-100'>
                                        <div className='flex items-center gap-3 mb-3'>
                                            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-xl">
                                                👋
                                            </div>
                                            <div>
                                                <h2 className='font-bold text-slate-800'>{user.name}</h2>
                                                <p className='text-xs text-slate-500 font-medium'>{user.role}</p>
                                            </div>
                                        </div>
                                        <div className='bg-slate-50/80 rounded-lg p-2 text-center border border-slate-100'>
                                            <p className='text-xs text slate-500 break-all'>{user.email}</p>
                                        </div>
                                    </div>
                                    {/* down up button*/}
                                    <div className='p-2 space-y-1'>
                                        <button className='w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-white hover:shadow-sm transition-all-group'>
                                            <svg className="w-5 h-5 text-slate-400 group-hover:text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                            </svg>
                                            User Profile
                                        </button>

                                    </div>
                                    {/*Sign out*/}
                                    <div className='p-2 border-t border-slate-100'>
                                        <button className='w-full flex items-cneter gap-3 py-2.5 px-3 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 hover:text-red-600 transition-colors'>
                                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12" />
                                            </svg>
                                            Sign out
                                        </button>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </header>
    )
}

export default Header