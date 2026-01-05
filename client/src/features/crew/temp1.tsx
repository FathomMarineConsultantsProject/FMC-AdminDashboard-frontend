import {useState, useEffect, useMemo} from 'react';
import * as XLSX from 'xlsx';
import CrewTable from '../features/crew/CrewTable';
import { fetchAllCompanies, fetchAllCrewData, fetchAllShips, updateCrew } from '@/features/crew/api';
import axios, { AxiosError } from 'axios';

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
    ship: string; 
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
    ship_id: string | null;
    password_hash: string | null;
    plain_password?: string;
}

interface Company {
    company_id: string;
    company_name: string;
}

interface Ship {
    ship_id: string;
    ship_name: string;
}

interface ApiErrorResponse {
    error: string;
}

const STATUS_MAP: Record<string, string> = {
    "onboard": "Active",
    "offboard": "Paused",
    "Onboard": "Active",
    "Offboard": "Paused",
    "Active": "Onboard",
    "Paused": "Offboard"
};

const Crew = () =>{
    const [userRole] = useState<string>(()=> (localStorage.getItem('role')));
    const [userCompanyId] = useState<string>(()=> (localStorage.getItem('company_id')));

    const [users, setUsers] = useState<CrewMember[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [companies, setCompanies] = useState<Company[]>([]);
    const [ships, setShips] = useState<Ship[]>([]);
    
    const [searchedTerm, setSearchedTerm] = useState("");
    const [selectedCompany, setSelectedCompany] = useState("All Companies");
    const [selectedRank, setSelectedRank] = useState("All Rank");
    const [selectedStatus, setSelectedStatus] = useState("All Status");
    const [selectedShip, setSelectedShip] = useState("All Ships");
    
    const isSuperAdmin = userRole === 'super_admin' || userRole === 'superadmin';
    const isAdmin = userRole === "admin";
    
    const statusOptions = ["All Status", "Active", "Paused"];

    const handleSearchedTerm

    return (
        <div>
            <div>Crew Management</div>

            <div>
                <div>
                    <div>
                        <label>Search</label>
                        <input
                            type='text'
                            value={searchedTerm}
                            placeholder='Name'
                            onChange={(e)=> setSearchedTerm(e.target.value)}/>
                    </div>
                    {isSuperAdmin && (
                        <div>
                            <label>Company</label>
                            <input 
                                list="company-options"
                                placeholder="Search Compnay"
                                value={selectedCompany === "All Companies" ?"":selectedCompany}
                                onChange={(e)=>setSelectedCompany(e.target.value || "All Companies")}
                                />
                                <datalist id='company-options'>
                                    {companies.map((comp)=><option key={comp.company_id}>{comp.company_name}</option>)}
                                </datalist>
                        </div>
                    )}
                    {(isSuperAdmin || isAdmin) && (
                        <div>
                            <label>Ship</label>
                            <input
                                list="ship-option"
                                placeholder='Search ship..'
                                value={selectedShip ==="All Ships" ? "":selectedShip}
                                onChange={(e)=>selectedShip(e.target.value || "All Ships")}
                                />
                                <datalist>
                                    {ships.map((ship)=><option></option>)}
                                </datalist>
                        </div>
                    )}
                </div>
            </div>
        </div>

    )
}