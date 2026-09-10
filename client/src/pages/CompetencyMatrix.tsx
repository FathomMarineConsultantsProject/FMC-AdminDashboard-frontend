import React, { useState, useEffect } from 'react';
import { useMatrixData } from '../features/competencyMatrix/hooks/useMatrixData';
import MatrixTable from '../features/competencyMatrix/MatrixTable';
import DashboardTab from '../features/competencyMatrix/Dashboard';
import ReadinessTab from '../features/competencyMatrix/Readiness';
import { MatrixFilters, DEPARTMENT_COLUMNS } from '@/features/competencyMatrix/types';
import { getDecodedToken } from '@/config/auth';
import { fetchShipOptions } from '@/features/crew/api';
import { Ships } from '@/types/ship';

const CompetencyMatrix: React.FC = () => {
    // 1. State for Tabs
    const [activeTab, setActiveTab] = useState<'dashboard' | 'matrix' | 'readiness'>('dashboard');

    const [filters, setFilters] = useState<MatrixFilters>(() => {
        const user = getDecodedToken();
        return {
            department: '',
            category: '',
            ship_id: user?.ship_id?.toString() || '',
            company_id: user?.company_id || '',
            role_id: user?.role_id || null
        };
    });
    
    const [shipsList, setShipsList] = useState<Ships[]>([]);
    const isSuperAdmin = filters.role_id === 1; 

    // INITIAL LOAD: Fetch ships
    useEffect(() => {
        const loadInitialShips = async () => {
            try {
                const targetCompanyId = isSuperAdmin ? undefined : filters.company_id;
                const shipRes = await fetchShipOptions(targetCompanyId);
                setShipsList(shipRes);
            } catch (error) {
                console.error("Failed to load initial ships:", error);
            }
        };
        loadInitialShips();
    }, [isSuperAdmin, filters.company_id]);

    // DYNAMIC LOAD: If a Super Admin changes the Company filter
    useEffect(() => {
        const updateShipsForSelectedCompany = async () => {
            if (!isSuperAdmin) return;
            try {
                const targetId = filters.company_id === "All Companies" ? undefined : filters.company_id;
                const updatedShips = await fetchShipOptions(targetId);
                setShipsList(updatedShips);
            } catch (err) {
                console.error("Dynamic Ship Fetch Error", err);
            }
        };
        updateShipsForSelectedCompany();
    }, [filters.company_id, isSuperAdmin]);

    // Fetch data for the Matrix tab
    const { data, loading } = useMatrixData(filters);

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            {/* Header & Filters */}
            <div className="flex flex-col md:flex-row md:justify-between md:items-end mb-6 gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Competency & Readiness</h1>
                    <p className="text-sm text-gray-500 mt-1">Monitor fleet compliance and seafarer readiness</p>
                </div>

                <div className="flex flex-wrap space-x-4">
                    {/* Ship Filter: Applies to ALL tabs */}
                    {filters.role_id != null && filters.role_id <= 2 && (
                        <select
                            className="border border-gray-300 rounded-md p-2 text-sm bg-white"
                            value={filters.ship_id || ''}
                            onChange={(e) => setFilters(prev => ({ ...prev, ship_id: e.target.value }))}
                        >
                            <option value="">All Ships</option>
                            {shipsList.map((ship) => (
                                <option key={ship.ship_id} value={ship.ship_id}>
                                    {ship.ship_name}
                                </option>
                            ))}
                        </select>
                    )}

                    {/* Department Filter: Only visible on Matrix tab */}
                    {activeTab === 'matrix' && (
                        <select
                            className="border border-gray-300 rounded-md p-2 text-sm bg-white animate-fade-in"
                            value={filters.department}
                            onChange={(e) => setFilters(prev => ({ ...prev, department: e.target.value }))}
                        >
                            <option value="">All Departments</option>
                            {DEPARTMENT_COLUMNS.map((col) => (
                                <option key={col.prefix} value={col.label}>
                                    {col.label}
                                </option>
                            ))}
                        </select>
                    )}
                </div>
            </div>

            {/* 2. Tab Navigation Bar */}
            <div className="border-b border-gray-200 mb-6">
                <nav className="-mb-px flex space-x-8">
                    <button
                        onClick={() => setActiveTab('dashboard')}
                        className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                            activeTab === 'dashboard'
                                ? 'border-[#1C9290] text-[#1C9290]'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                        }`}
                    >
                        Executive Dashboard
                    </button>
                    <button
                        onClick={() => setActiveTab('matrix')}
                        className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                            activeTab === 'matrix'
                                ? 'border-[#1C9290] text-[#1C9290]'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                        }`}
                    >
                        Competency Matrix
                    </button>
                    <button
                        onClick={() => setActiveTab('readiness')}
                        className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                            activeTab === 'readiness'
                                ? 'border-[#1C9290] text-[#1C9290]'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                        }`}
                    >
                        User Readiness
                    </button>
                </nav>
            </div>

            {/* 3. Tab Content Areas */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 min-h-[400px]">
                
                {/* --- TAB 1: DASHBOARD --- */}
                {activeTab === 'dashboard' && (
                    <div className="animate-fade-in">
                        <DashboardTab filters={filters} />
                    </div>
                )}

                {/* --- TAB 2: COMPETENCY MATRIX --- */}
                {activeTab === 'matrix' && (
                    <div className="animate-fade-in -mx-6 -my-6">
                        {loading ? (
                            <div className="text-center py-20 text-slate-500 flex flex-col items-center">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#1C9290] mb-4"></div>
                                Loading matrix...
                            </div>
                        ) : (
                            <MatrixTable 
                                data={data} 
                                selectedDepartment={filters.department} 
                            />
                        )}
                    </div>
                )}

                {/* --- TAB 3: USER READINESS --- */}
                {activeTab === 'readiness' && (
                    <div className="animate-fade-in">
                        <ReadinessTab filters={filters} />
                    </div>
                )}

            </div>
        </div>
    );
};

export default CompetencyMatrix;