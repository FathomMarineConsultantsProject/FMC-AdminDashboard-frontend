import React,{useState, useEffect} from 'react'
import { fetchAllCrewData } from '../crew/api';

type Role = 'super_admin' | 'admin' | 'sub_admin';

const superAdminKPI = ["Total Seafarers", "Active Seafarers", "Total Company", "Total Ships"];
const adminKPI = ["Total Seafarers", "Total Ships", "Active Seafarers", "Training Completion"];
const subAdminKPI = ["Total Seafarers", "Active Seafarers", "Training Completion"];

interface KPIMetric {
    label: string;
    value: number;
}
useEffect (()=>{
    
    if(!role)
    {
        return;
    }
    const fetchMetrics = async()=>{
        try {
            const data = await fetchAllCrewData();
            cosnt totals={

                totalCrew: data.length,
                activeCrew: data.filter((c)=> c.status?.toLowerCase()==="onboard").length,
                totalCompanies: new Set(crewdata.map((c)=>c.company_id)).size,
                totalShip: new Set(crewData.map((c)=>c.ship_id)).size();
            }
        } catch (error) {
            
        }
    }
})

const temp = () => {
    return (
        <div>temp</div>
    )
}

export default temp