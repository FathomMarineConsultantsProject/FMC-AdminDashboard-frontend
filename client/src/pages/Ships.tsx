
import React from 'react'
import { useNavigate } from 'react-router-dom'
interface company {
  id: string,
  name: string,
  role: string,
  address: string,
  ismCode: string,
  type: string,
  contactPerson: string,
  phoneNumber: string,
  email: string,
  userName: string,
  password: string,
}

const Ships = () => {
  //dummy organization data
  const companies: company[] = [
    {
      id: "COMP001",
      name: "Eastaway Ship Management",
      role: "Owner",
      address: "12 Marina View, Asia Square Tower 2 #23-01, Singapore 018961",
      ismCode: "30 Channel Way, Southampton, SO14 3TG, UK",
      type: "Methanol Powered Container Ships",
      contactPerson: "Capt. Maulik Hathi",
      phoneNumber: "+65 6500 1000",
      email: "contact@eastawayships.com",
      userName: "Eastaway",
      password: "Eastaway@123",
    },
    {
      id: "COMP002",
      name: "Seaspan Ship Management Ltd.",
      role: "Technical Manager",
      address: "900–1333 West Georgia Street, Vancouver, BC V6E 4V3, Canada",
      ismCode: "Seaspan ISM Office, Hong Kong",
      type: "Container and Bulk Carrier Fleet",
      contactPerson: "Capt. Daniel Morgan",
      phoneNumber: "+1 604 737 4000",
      email: "ops@seaspanfleet.com",
      userName: "SeaspanOps",
      password: "Seaspan@2024",
    },
    {
      id: "COMP003",
      name: "Pacific International Lines (PIL)",
      role: "Charterer",
      address: "140 Cecil Street, #03-00 PIL Building, Singapore 069540",
      ismCode: "PIL ISM Centre, Shanghai, China",
      type: "Liner Container Services",
      contactPerson: "Mr. Adrian Tan",
      phoneNumber: "+65 6221 8133",
      email: "fleet@pilship.com",
      userName: "PILFleet",
      password: "PIL@2024",
    },
    {
      id: "COMP004",
      name: "Oceanic Methanol Carriers",
      role: "Owner / Manager",
      address: "Pier 7, Harbour Road, Limassol, Cyprus",
      ismCode: "Oceanic Safety Dept., Piraeus, Greece",
      type: "Methanol and Chemical Tankers",
      contactPerson: "Capt. Elena Vassiliou",
      phoneNumber: "+357 25 123456",
      email: "hsse@oceanicmethanol.com",
      userName: "OceanicAdmin",
      password: "Oceanic@2024",
    },
  ];
  const navigate = useNavigate();

  return (
    <div className='min-h-screen p-8 animate-fade-in space-y-8'
      style={{ background: 'linear-gradient(135deg, rgba(0, 175, 185, 0.08) 0%, rgba(254,217,183,0.08) 100%)' }}>

      {/**Header */}
      <div className='flex flex-col border-b border-slate-200 pb-6'>
        <h1 className='text-3xl font-bold text-[#264653] tracking-tight'>
          Ships and Companies
        </h1>
        <p className='text-slate-500 mt-1 text-sm font-medium'>Manage your organization's fleet space and partnerships</p>
      </div>
      {/**Filters and add companies */}
      <div className='bg-white/40 backdrop-blur-md p-6 rounded-2xl border border-white/60 shadow-sm flex flex-col md:flex-row md:items-end justify-between gap-4'>
        <div className='flex-1 max-w-md'>
          <label className='block text-xs font-bold text-[#264653] uppercase tracking-widest mb-2'>
            Search Organization
          </label>
          <div className='relative'>
            <input type='text' placeholder='Search for organization'
              className='w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2A9D8F]/30 transition-all'
            />
          </div>
        </div>

        <button className='bg-[#2A9D8F] hover:bg-[#21867a] text-white px-6 py-2.5 rounded-xl font-bold text-sm shadow-md shadow-[#2A9D8F]/20 transition-all flex items-center gap-2'
          onClick={()=>navigate('/ships/addCompany')}>
          <span>+ </span>Add New Company
        </button>
      </div>
      {/**List of companies */}
      <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
        {companies.map((company, index) => (
          <div key={index} className='bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-md transition-shadow'>
            {/**Card Header */}
            <div className='bg-slate-50/50 px-6 py-4 border-b border-slate-100 flex justify-between items-center'>
              <h3 className='font-bold text-[#264653] text-lg'>{company.name}</h3>
              <span className='bg-[#E9C46A]/20 text-[#264653] text-[10px] font-bold px-2 py-1 rounded-md uppercase'>{company.role}</span>
            </div>
            {/**Card Body */}
            <div className='p-6 grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8 text-sm'>
              <div>
                <p className='text-slate-400 text-xs font-bold uppercase mb-1'>Company Id</p>
                <p className='text-slate-700 font-medium'>{company.id}</p>
              </div>
              <div>
                <p className='text-slate-400 text-xs font-bold uppercase mb-1'>Vessel Type</p>
                <p className='text-slate-700'>{company.type}</p>
              </div>
              <div className='md:col-span-2'>
                <p className='text-slate-400 text-xs font-bold uppercase mb-1'>Office Address</p>
                <p className='text-slate-600 leading-relaxed'>{company.address}</p>
              </div>
              <div>
                <p className='text-slate-400 text-xs font-bold uppercase mb-1'>Contact Person</p>
                <p>{company.contactPerson}</p>
              </div>
              <div>
                <p className='text-slate-400 text-xs font-bold uppercase mb-1'>Phone/Email</p>
                <p className='text-slate-700'>{company.phoneNumber}</p>
                <p className='text-slate-500 text-xs'>{company.email}</p>
              </div>
            </div>

            {/**Card Footer */}
            <div className='bg-slate-50/30 px-6 py-3 border-t border-slate-100 flex gap-6'>
              <div className='flex gap-2 items-center'>
                <span className='text-[12px] font-bold text-slate-400 uppercase'>User :</span>
                <span className='text-xs text-slate-600'>{company.userName}</span>
              </div>
              <div className='flex gap-2 items-center'>
                <span className='text-[12px] font-bold text-slate-400 uppercase'>Password:</span>
                <span className='text-xs text-slate-600'>••••••••</span>
              </div>
            </div>
            {/**View Ships, Add Ships, Edit Companies  */}
            <div className='bg-slate-50/50 px-6 py-4 border-t border-slate-100 flex items-center justify-between gap-4'>
              <button onClick={()=>navigate('/ships/editCompany')}
              className='flex-1 felx items-center justify-center gap-2 bg-[#264653] text-white px-4 py-2.5 rounded-xl text-sm font-bold hover:bg-[#1d353f] transition-all active:scale-95 shadow-sm shadow-[#264653]/20'>
                Edit Company Data
              </button>
              <button onClick={()=>navigate('/ships/manageShip')}
                className='flex-1 flex items-center justify-center gap-2 border-2 border-[#2A9D8F] text-[#2A9D8F] px-4 py-2 rounded-xl text-sm font-bold hover:bg-[#2A9D8F] hover:text-white transition-all active:scale-95'>
                Manage Ships
              </button>
            </div>
          </div>
          
          

        ))}
    </div>

    </div >
  )
}

export default Ships