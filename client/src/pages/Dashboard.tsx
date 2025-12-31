import { fetchAllCrewData } from '@/features/crew/api';
import React,{useState, useEffect} from 'react'

type Role = 'super_admin' | 'admin' | 'sub_admin';

const superAdminKPI = ["Total Seafarers","Active Seafarers","Total Company", "Total Ships"];
const adminKPI = ["Total Seafarers", "Total ships","Active Seafarers","Training Completion"];
const subAdminKPI = ["Total Seafarers","Active Seafarers", "Training Completion"];

interface KPIMetric {
  label:string;
  value:number;
}

const Dashboard: React.FC = () => {
  const storedRole = localStorage.getItem("role") as Role;
  const role= ['super_admin','admin','sub_admin'].includes(storedRole)? storedRole:null;
  const [metrics,setMetrics] = useState<KPIMetric[]>([]);
  const kpiLabels= role==="super_admin"? superAdminKPI: role==="admin"? adminKPI :subAdminKPI;

  useEffect(()=>{
    if(!role || !kpiRole)
    {
      return;
    }
    const fetchMetrics = async()=>{
      try {
        const crewData = await fetchAllCrewData();

        const totals={
          totalCrew: crewData.length,
          activeCrew: crewData.filter(c=>c.status.toLoweCase()==="active").length,
          totalCompanies: new Set(crewData.map(c =>c.Company)).size,
          totalShips: new Set(crewData.map(s=>s.ship)).size,
        };
        const roleMetrics : KPIMetric[] = kpiLabels.map(label => {
          if(label==="Total Seafarers")
          {
            return {label,value:totals.totalCrew};
          }
          else if(label === "Active Seafarers")
          {
            return {label, value:totals.activeCrew};
          }
          else if(label === "Total Company")
          {
            return {label, value:totals.totalCompanies};
          }
          else if(label === "Total Ships")
          {
            return {label, value:totals.totalShips};
          }
            return {label,value:0};
          
        })
        setMetrics(roleMetrics);
      } catch (error) {
        console.error('Failed to fetch metrics:', error);
      }
    }
  })
  return (
    <div>
      <div>
          {/**KPI */}
          <div>
            {kpiRole.map((content,index)=>(
              <div key={index}>
                {content.label}
              </div>
            ))}
          </div>
      </div>
    </div>
  )
}

export default Dashboard