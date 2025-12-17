import React from 'react'

interface User {
    name: string;
    email: string;
    
}

const Header: React.FC = () => {

    const user: User = {
        name: "John Doe",
        email: "john@example.com",
        
    };

    // Sunset Orange: #E16A3D
    // Tangerine: #FFA45D
    // Sea Green: #1C9290
    // Nile Blue: #043E52

    return (
        
        <header className='sticky top-0 z-50 w-full backdrop-blur-xl bg-[#eefcfc]/80 border-b border-[#1C9290]/20 shadow-sm transition-all duration-300'>
            <div className='flex justify-between items-center px-6 py-4'>
                
                {/* Logo Section */}
                <div className='flex items-center gap-3 cursor-pointer group'>

                    {/* Logo Icon*/}
                    <div className='w-10 h-10 rounded-xl bg-gradient-to-br from-[#E16A3D] to-[#FFA45D] flex items-center justify-center text-white shadow-lg shadow-orange-500/20 group-hover:shadow-orange-500/40 transition-all duration-300'>
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 19.5v-15m0 0l-6.75 6.75M12 4.5l6.75 6.75" />
                        </svg>
                    </div>
                    {/* Logo Text: Updated to Nile Blue */}
                    <h1 className='text-xl font-bold text-[#043E52] tracking-tight'>
                        Marine Dashboard
                    </h1>
                </div>

                {/* Greeting Section */}
                <div className='flex items-center gap-6'>
                    <div className='hidden md:block text-right'>
                        <span className='text-md font-semibold text-[#1C9290] uppercase tracking-wider block mb-0.5'>
                            Welcome back
                        </span>
                        {/* User Name in Nile Blue */}
                        <span className='text-xs font-bold text-[#043E52]'>
                            {user.name}
                        </span>
                    </div>
                </div>

            </div>
        </header>
    )
}

export default Header