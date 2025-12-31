import { fetchAllCrewData } from '@/features/crew/api';
import React, { useState } from 'react'


interface CrewMember {
  id: string;   
  seafarer_id: string; 
  name: string;
  trip: string;
  embark: string;
  disembark: string;
  userId: string;    
  password: string;
  status: string;
  rank: string;
  company: string;
}

interface RawUser {
  user_id: string;     
  seafarer_id: string; 
  full_name: string | null;
  rank: string | null;
  trip: number | null;
  embarkation_date: string | null;
  disembarkation_date: string | null;
  status: string | null;
  username: string | null;
  company_id: string | null;
  password_hash: string | null;
  plain_password?: string; // Decrypted if role allows
}

interface Company {
  company_id: string;
  company_name: string;
}

interface ApiErrorResponse {
  error: string;
}
const Table = () => {

    const [userRole] = useState<string>(()=>
    (localStorage.getItem('role') || "").toLowerString().trim());

    const [userCompanyId] = useState<string>(()=>
    (localStorage.getItem('company_id')?.toLowerCase().trim()));

    const [users, setUsers] = useState<CrewMember[]>([]);
    const [loading,setLoading] = useState<boolean>(false);
    const [error,setError] = useState<string| null>(null);
    const [companies,setCompanies] = useState<Company[]>([])
    const [searchedTerm, setSearchedTerm] = useState<string>("");
    const [selectedCompany,setSelectedCompan] = useState<string>("All Company");
    const [selectedRank, setSelectedRank] = useState<string>("All Rank");
    const [selectedStatus, setSelectedStatus] = useState<string>("All status");

    const isSuperAdmin = userRole==="superAdmin" || userRole==="super_admin"

    const handleStatusUpdate = async(dbId:string, newStatus:string)=>{
        try {
            await getStatusUpdate({dbId, newStatus})
            setSelectedStatus(prevUsers =>prevUsers.map(user =>
                user.userId ===userId? {...user, status:newStatus}: user
            ));
            alert("status updated successfully");
        } catch (error) {
            
        }
    }

    useEffect(()=>{
        const loadUsers = async()=>{
            try {
                setLoading(true);
                const response = await fetchAllCrewData();
                const formattedData : CrewMember[] = response.map((user: RawUser)=>(
                    {
                        id: user.seafarer_id,
                        name: user.full_name || 'Unknown',
                        trip:user.trip !=null ? String(user.trip):"N/A",
                    }
                ));
                setUsers(formattedData)
            } catch (error) {
                
            }
        }
    })


    return (
    <div>Table</div>
  )
}

export default Table;