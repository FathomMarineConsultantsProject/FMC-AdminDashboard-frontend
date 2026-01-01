import { fetchAllCrewData } from '@/features/crew/api';
import React, { useState, useEffect } from 'react';

type Role = 'super_admin' | 'admin' | 'sub_admin';

const superAdminKPI = ["Total Seafarers", "Active Seafarers", "Total Company", "Total Ships"];
const adminKPI = ["Total Seafarers", "Total Ships", "Active Seafarers", "Training Completion"];
const subAdminKPI = ["Total Seafarers", "Active Seafarers", "Training Completion"];

interface KPIMetric {
  label: string;
  value: number;
}

const Dashboard: React.FC = () => {
  const storedRole = localStorage.getItem("role") as Role;
  const role = ['super_admin', 'admin', 'sub_admin'].includes(storedRole) ? storedRole : null;
  const [metrics, setMetrics] = useState<KPIMetric[]>([]);
  

  const kpiLabels = role === "super_admin" ? superAdminKPI : role === "admin" ? adminKPI : subAdminKPI;

  useEffect(() => {
    if (!role) return;

    const fetchMetrics = async () => {
      try {
        const crewData = await fetchAllCrewData();

        
        const totals = {
          totalCrew: crewData.length,
        
          activeCrew: crewData.filter((c: any) => c.status?.toLowerCase() === "onboard").length,
          
          totalCompanies: new Set(crewData.map((c: any) => c.company_id)).size,
          totalShips: new Set(crewData.map((s: any) => s.ship)).size,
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
      }
    };

    fetchMetrics();
  }, [role]);

  return (
    <div className="p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric, index) => (
          <div key={index} className="bg-white p-4 rounded-xl shadow-sm border border-slate-100">
            <p className="text-xs font-bold text-slate-500 uppercase">{metric.label}</p>
            <p className="text-2xl font-bold text-[#043E52]">{metric.value}</p>
          </div>
        ))}
      </div>
      <div>
        <div>
          <h1>Training wise Overview</h1>
          <div>
            <h1>Completed</h1>
            <h1>In Progress</h1>
            <h1>Not Starte</h1>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;