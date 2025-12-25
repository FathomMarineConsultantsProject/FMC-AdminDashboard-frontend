import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface Ship {
  name: string;
  imo: string;
  flag: string;
  class: string;
  owner: string;
}

const ManageShips = () => {
  const navigate = useNavigate();

  const rowHeader = [
    "Name",
    "IMO",
    "Flag",
    "Class",
    "Owner",
    "File",
    "Actions",
  ];

  const [ships, setShips] = useState<Ship[]>([]);

  return (
    <div className="min-h-screen p-4 md:p-8 bg-slate-50 animate-fade-in space-y-8">
      
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-8">
        <div>
          <h1 className="text-3xl font-bold text-[#264653] tracking-tight">
            Manage Fleet
          </h1>
          <p className="text-slate-500 mt-1 text-sm font-medium">
            View ship details and upload crew manifests via Excel.
          </p>
        </div>
        <button 
          onClick={() => navigate('/ships/manageShip/addShip')}
          className="bg-[#2A9D8F] hover:bg-[#21867a] text-white px-6 py-2.5 rounded-xl font-bold text-sm shadow-lg shadow-[#2A9D8F]/20 transition-all active:scale-95 flex items-center gap-2"
        >
          <span>+</span> Add New Ship
        </button>
      </div>

      {/* Table Section */}
      <div className="bg-white rounded-[2rem] shadow-xl shadow-slate-200/60 border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                {rowHeader.map((row, index) => (
                  <th key={index} className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                    {row}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-50">
              {ships.length > 0 ? (
                ships.map((ship, index) => (
                  <tr key={index} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 py-4 text-sm font-bold text-[#264653]">{ship.name}</td>
                    <td className="px-6 py-4 text-sm text-slate-600 font-mono">{ship.imo}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{ship.flag}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{ship.class}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{ship.owner}</td>
                    <td className="px-6 py-4">
                      <label className="cursor-pointer bg-slate-100 hover:bg-slate-200 text-slate-500 px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all inline-block">
                        Choose File
                        <input type="file" className="hidden" />
                      </label>
                    </td>
                    <td className="px-6 py-4">
                      <button className="bg-[#264653] hover:bg-[#1d353f] text-white px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider shadow-sm transition-all active:scale-95">
                        Upload Crew
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={rowHeader.length} className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center space-y-2">
                      <div className="p-4 bg-slate-50 rounded-full">
                        <svg className="w-8 h-8 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                        </svg>
                      </div>
                      <p className="text-slate-400 font-medium italic text-sm">No ships registered in the fleet yet.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ManageShips;