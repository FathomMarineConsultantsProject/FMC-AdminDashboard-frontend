import { fetchAllCrewData } from '@/features/crew/api';
import { fetchAllShips } from '@/features/ships/api';
import React, { useState, useEffect } from 'react';

type Role = 'super_admin' | 'admin' | 'sub_admin';

interface KPIMetric {
  label: string;
  value: number;
}

const Dashboard: React.FC = () => {
  const storedRole = localStorage.getItem("role") as Role;
  const role = ['super_admin', 'admin', 'sub_admin'].includes(storedRole) ? storedRole : null;
  const [metrics, setMetrics] = useState<KPIMetric[]>([]);
  const [loading, setLoading] = useState(true);

  const superAdminKPI = ["Total Seafarers", "Active Seafarers", "Total Company", "Total Ships"];
  const adminKPI = ["Total Seafarers", "Total Ships", "Active Seafarers", "Total Company"];
  const subAdminKPI = ["Total Seafarers", "Active Seafarers"];

  const kpiLabels = role === "super_admin" ? superAdminKPI : role === "admin" ? adminKPI : subAdminKPI;

  useEffect(() => {
    if (!role) return;

    const fetchMetrics = async () => {
      try {
        setLoading(true);
        const [crewData, shipData] = await Promise.all([
          fetchAllCrewData(),
          fetchAllShips()
        ]);
        
        const totals = {
          totalCrew: crewData.length,
          activeCrew: crewData.filter((c: any) => c.status?.toLowerCase() === "active" || c.status?.toLowerCase() === "onboard").length,
          totalCompanies: new Set(crewData.map((c: any) => c.company_id)).size,
          totalShips: shipData.length,
        };

        const roleMetrics: KPIMetric[] = kpiLabels.map(label => {
          switch (label) {
            case "Total Seafarers": return { label, value: totals.totalCrew };
            case "Active Seafarers": return { label, value: totals.activeCrew };
            case "Total Company": return { label, value: totals.totalCompanies };
            case "Total Ships": return { label, value: totals.totalShips };
            default: return { label, value: 0 };
          }
        });

        setMetrics(roleMetrics);
      } catch (error) {
        console.error('Failed to fetch metrics:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMetrics();
  }, [role]);

  // Native SVG Icons
  const getIcon = (label: string) => {
    const baseClass = "w-6 h-6";
    switch (label) {
      case "Total Seafarers": 
        return <svg className={`${baseClass} text-blue-500`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>;
      case "Active Seafarers": 
        return <svg className={`${baseClass} text-emerald-500`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
      case "Total Company": 
        return <svg className={`${baseClass} text-amber-500`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>;
      case "Total Ships": 
        return <svg className={`${baseClass} text-indigo-500`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>;
      default: return null;
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1C9290]"></div>
    </div>
  );

  return (
    <div className="p-6 md:p-10 space-y-10 bg-[#F8FAFC] min-h-screen font-sans">
      
      {/* Welcome Header */}
      <header className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-black text-[#043E52] tracking-tight">Dashboard Overview</h1>
        </div>
        <div className="hidden md:block text-right">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">System Status</p>
          <p className="text-sm font-bold text-emerald-500 flex items-center gap-2 justify-end">
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span> Operational
          </p>
        </div>
      </header>

      {/* KPI Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((metric, index) => (
          <div key={index} className="bg-white p-6 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 hover:border-[#1C9290]/30 transition-all group">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-slate-50 rounded-2xl group-hover:bg-white group-hover:shadow-md transition-all">
                {getIcon(metric.label)}
              </div>
              <div>
                <p className="text-[11px] font-black text-slate-400 uppercase tracking-wider">{metric.label}</p>
                <p className="text-2xl font-bold text-[#043E52]">{metric.value.toLocaleString()}</p>
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* Training Wise Overview */}
      <section className="bg-white rounded-[2.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.02)] border border-slate-100 overflow-hidden">
        <div className="px-8 py-6 border-b border-slate-50 flex items-center justify-between bg-slate-50/30">
          <h2 className="text-lg font-black text-[#043E52] uppercase tracking-wide">Training Wise Overview</h2>
        </div>

        <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          
          {/* Completed */}
          <div className="space-y-4">
            <div className="relative inline-flex items-center justify-center">
              <svg className="w-24 h-24 transform -rotate-90">
                <circle cx="48" cy="48" r="40" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-100" />
                <circle cx="48" cy="48" r="40" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray="251.2" strokeDashoffset="50" className="text-emerald-500" />
              </svg>
              <span className="absolute text-lg font-bold text-emerald-600">80%</span>
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest">Completed</h3>
              <p className="text-2xl font-bold text-slate-700 mt-1">1,284</p>
            </div>
          </div>

          {/* In Progress */}
          <div className="space-y-4">
            <div className="relative inline-flex items-center justify-center">
              <svg className="w-24 h-24 transform -rotate-90">
                <circle cx="48" cy="48" r="40" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-100" />
                <circle cx="48" cy="48" r="40" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray="251.2" strokeDashoffset="180" className="text-amber-500" />
              </svg>
              <span className="absolute text-lg font-bold text-amber-600">25%</span>
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest">In Progress</h3>
              <p className="text-2xl font-bold text-slate-700 mt-1">342</p>
            </div>
          </div>

          {/* Not Started */}
          <div className="space-y-4">
            <div className="relative inline-flex items-center justify-center">
              <svg className="w-24 h-24 transform -rotate-90">
                <circle cx="48" cy="48" r="40" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-100" />
                <circle cx="48" cy="48" r="40" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray="251.2" strokeDashoffset="220" className="text-rose-500" />
              </svg>
              <span className="absolute text-lg font-bold text-rose-600">12%</span>
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest">Not Started</h3>
              <p className="text-2xl font-bold text-slate-700 mt-1">94</p>
            </div>
          </div>

        </div>
      </section>
    </div>
  );
}

export default Dashboard;