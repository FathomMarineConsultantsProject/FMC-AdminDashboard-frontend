// import { useState, useEffect } from 'react';
// import { useMatrixData} from './hooks/useMatrixData'
// import MatrixTable from './MatrixTable';
// import { MatrixFilters, DEPARTMENT_COLUMNS } from '@/features/competencyMatrix/types';
// import { getDecodedToken } from '@/config/auth';
// import { fetchShipOptions } from '@/features/crew/api';
// import { Ships } from '@/types/ship';

// const CompetencyMatrix: React.FC = () => {
//     const [filters, setFilters] = useState<MatrixFilters>(() => {
//         const user = getDecodedToken();
//         return {
//             department: '',
//             category: '',
//             ship_id: user?.ship_id?.toString() || '',
//             company_id: user?.company_id || '',
//             role_id: user?.role_id || null
//         };
//     });
    
//     const [shipsList, setShipsList] = useState<Ships[]>([]);

//     // Determine role 
//     const isSuperAdmin = filters.role_id === 1; 

//     // INITIAL LOAD: Fetch ships when the component mounts
//     useEffect(() => {
//         const loadInitialShips = async () => {
//             try {
//                 // If Super Admin, fetch all ships (pass undefined or no company ID)
//                 // If Standard Admin, fetch only their company's ships
//                 const targetCompanyId = isSuperAdmin ? undefined : filters.company_id;
//                 const shipRes = await fetchShipOptions(targetCompanyId);
//                 setShipsList(shipRes);
//             } catch (error) {
//                 console.error("Failed to load initial ships:", error);
//             }
//         };

//         loadInitialShips();
//     }, [isSuperAdmin, filters.company_id]);

//     // DYNAMIC LOAD: If a Super Admin changes the Company filter
//     useEffect(() => {
//         const updateShipsForSelectedCompany = async () => {
//             // Stop immediately if they are not a Super Admin
//             if (!isSuperAdmin) return;

//             try {
//                 const targetId = filters.company_id === "All Companies" ? undefined : filters.company_id;
//                 const updatedShips = await fetchShipOptions(targetId);
//                 setShipsList(updatedShips);
//             } catch (err) {
//                 console.error("Dynamic Ship Fetch Error", err);
//             }
//         };

//         updateShipsForSelectedCompany();
//     }, [filters.company_id, isSuperAdmin]);

//     const { data, loading } = useMatrixData(filters);

//     return (
//         <div className="p-6 bg-gray-50 min-h-screen">
//             <div className="flex justify-between items-center mb-6">
//                 <div>
//                     <h1 className="text-2xl font-bold text-gray-900">Competency Matrix</h1>
//                     <p className="text-sm text-gray-500">Cross-reference seafarers against required competencies</p>
//                 </div>

//                 <div className="flex space-x-4">
//                     {filters.role_id != null && filters.role_id <= 2 && (
//                         <select
//                             className="border border-gray-300 rounded-md p-2 text-sm bg-white"
//                             value={filters.ship_id || ''}
//                             onChange={(e) => setFilters(prev => ({ ...prev, ship_id: e.target.value }))}
//                         >
//                             <option value="">All Ships</option>
//                             {shipsList.map((ship) => (
//                                 <option key={ship.ship_id} value={ship.ship_id}>
//                                     {ship.ship_name}
//                                 </option>
//                             ))}
//                         </select>
//                     )}

//                     <select
//                         className="border border-gray-300 rounded-md p-2 text-sm bg-white"
//                         value={filters.department}
//                         onChange={(e) => setFilters(prev => ({ ...prev, department: e.target.value }))}
//                     >
//                         <option value="">All Departments</option>
//                         {/* Map directly over our single source of truth for departments */}
//                         {DEPARTMENT_COLUMNS.map((col) => (
//                             <option key={col.prefix} value={col.label}>
//                                 {col.label}
//                             </option>
//                         ))}
//                     </select>
//                 </div>
//             </div>

//             {loading ? (
//                 <div className="text-center py-10">Loading matrix...</div>
//             ) : (
//                 <MatrixTable 
//                     data={data} 
//                     selectedDepartment={filters.department} 
//                 />
//             )}
//         </div>
//     );
// };

// export default CompetencyMatrix;