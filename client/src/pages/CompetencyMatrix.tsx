import React, { useState, useEffect } from 'react';

import { useMatrixData } from '../features/competencyMatrix/hooks/useMatrixData';

import MatrixTable from '../features/competencyMatrix/MatrixTable';
import DashboardTab from '../features/competencyMatrix/Dashboard';
import ReadinessTab from '../features/competencyMatrix/Readiness';

// ============================================================
// COMPETENCY TABS
// ============================================================

import PillarsAndRanks from '../features/competencyMatrix/PillarsAndRanks';
import GapsAndPlans from '../features/competencyMatrix/GapsAndPlans';
import Signoffs from '../features/competencyMatrix/Signoffs';

// ============================================================
// TYPES AND UTILITIES
// ============================================================

import { DEPARTMENT_COLUMNS } from '@/features/competencyMatrix/types';
import type { MatrixFilters } from '@/features/competencyMatrix/types';

import { getDecodedToken } from '@/config/auth';
import { fetchShipOptions } from '@/features/crew/api';

import type { Ships } from '@/types/ship';

// ============================================================
// TAB TYPES
// ============================================================

type TabType =
    | 'dashboard'
    | 'matrix'
    | 'readiness'
    | 'pillars'
    | 'gaps'
    | 'signoffs';

// ============================================================
// TAB CONFIGURATION
// ============================================================

interface TabConfig {
    id: TabType;
    label: string;
    adminOnly?: boolean;
}

const TABS: TabConfig[] = [
    {
        id: 'dashboard',
        label: 'Executive dashboard'
    },
    {
        id: 'matrix',
        label: 'Competency matrix'
    },
    {
        id: 'readiness',
        label: 'User readiness'
    },
    {
        id: 'pillars',
        label: 'Pillars and ranks',
        adminOnly: true
    },
    {
        id: 'gaps',
        label: 'Gaps and plans',
        adminOnly: true
    },
    {
        id: 'signoffs',
        label: 'Sign-offs',
        adminOnly: true
    }
];

// ============================================================
// COMPETENCY MATRIX COMPONENT
// ============================================================

const CompetencyMatrix: React.FC = () => {

    // ========================================================
    // 1. TAB STATE
    // ========================================================

    const [activeTab, setActiveTab] =
        useState<TabType>('dashboard');

    // ========================================================
    // 2. INCLUDE TEST DATA
    // Only applicable to Super Admin in Pillars and Ranks
    // ========================================================

    const [includeTestData, setIncludeTestData] =
        useState<boolean>(true);

    // ========================================================
    // 3. FILTER STATE
    // ========================================================

    const [filters, setFilters] =
        useState<MatrixFilters>(() => {

            const user = getDecodedToken();

            return {
                department: '',

                category: '',

                ship_id:
                    user?.ship_id?.toString() || '',

                company_id:
                    user?.company_id || '',

                role_id:
                    user?.role_id != null
                        ? Number(user.role_id)
                        : null
            };

        });

    // ========================================================
    // 4. ROLE BASED ACCESS
    // ========================================================

    const roleId = Number(filters.role_id);

    const isSuperAdmin = roleId === 1;

    const isAdmin = roleId === 2;

    const canManageCompetency =
        isSuperAdmin || isAdmin;

    // Only Super Admin and Admin can access:
    // - Pillars and ranks
    // - Gaps and plans
    // - Sign-offs

    const visibleTabs = TABS.filter(tab => {

        if (tab.adminOnly) {
            return canManageCompetency;
        }

        return true;

    });

    // ========================================================
    // 5. SHIPS STATE
    // ========================================================

    const [shipsList, setShipsList] =
        useState<Ships[]>([]);

    const [shipsLoading, setShipsLoading] =
        useState(false);

    // ========================================================
    // 6. FETCH SHIPS
    // ========================================================

    useEffect(() => {

        // Only roles that can change the vessel filter
        // need to fetch vessel options.

        if (!canManageCompetency) {
            return;
        }

        let isMounted = true;

        const loadShips = async () => {

            setShipsLoading(true);

            try {

                const targetCompanyId =
                    filters.company_id &&
                    filters.company_id !== 'All Companies'
                        ? filters.company_id
                        : undefined;

                const shipRes =
                    await fetchShipOptions(
                        targetCompanyId
                    );

                if (isMounted) {
                    setShipsList(shipRes || []);
                }

            } catch (error) {

                console.error(
                    'Failed to load ship options:',
                    error
                );

                if (isMounted) {
                    setShipsList([]);
                }

            } finally {

                if (isMounted) {
                    setShipsLoading(false);
                }

            }

        };

        loadShips();

        return () => {
            isMounted = false;
        };

    }, [
        filters.company_id,
        canManageCompetency
    ]);

    // ========================================================
    // 7. FETCH COMPETENCY MATRIX
    // ========================================================

    const {
        data,
        loading
    } = useMatrixData(filters);

    // ========================================================
    // 8. HANDLE SHIP SELECTION FROM DASHBOARD
    // ========================================================

    const handleShipSelection = (
        shipId: number
    ) => {

        if (!canManageCompetency) {
            return;
        }

        setFilters(previous => ({

            ...previous,

            // Clicking the selected vessel again
            // clears the vessel filter.

            ship_id:
                String(previous.ship_id) === String(shipId)
                    ? ''
                    : String(shipId)

        }));

    };

    // ========================================================
    // 9. HANDLE TAB CHANGE
    // ========================================================

    const handleTabChange = (
        tabId: TabType
    ) => {

        const selectedTab = TABS.find(
            tab => tab.id === tabId
        );

        if (!selectedTab) {
            return;
        }

        if (
            selectedTab.adminOnly &&
            !canManageCompetency
        ) {
            return;
        }

        setActiveTab(tabId);

    };

    // ========================================================
    // 10. MAIN UI
    // ========================================================

    return (

        <div className="p-6 bg-gray-50 min-h-screen">

            {/* ================================================
                PAGE HEADER AND FILTERS
            ================================================ */}

            <div className="flex flex-col md:flex-row md:justify-between md:items-end mb-6 gap-4">

                {/* PAGE HEADING */}

                <div>

                    <h1 className="text-2xl font-bold text-gray-900">

                        Competency & Readiness

                    </h1>

                    <p className="text-sm text-gray-500 mt-1">

                        Monitor fleet compliance and seafarer readiness

                    </p>

                </div>

                {/* ============================================
                    FILTERS
                ============================================ */}

                <div className="flex flex-wrap items-center gap-4">

                    {/* ========================================
                        INCLUDE TEST DATA
                        SUPER ADMIN ONLY
                        PILLARS AND RANKS TAB ONLY
                    ======================================== */}

                    {/* {isSuperAdmin && activeTab === 'pillars' && (

                        <label
                            className="
                                inline-flex
                                items-center
                                gap-2
                                cursor-pointer
                                border
                                border-gray-300
                                rounded-md
                                bg-white
                                px-3
                                py-2
                                text-sm
                                text-slate-700
                                select-none
                            "
                        >

                            <input
                                type="checkbox"
                                checked={includeTestData}
                                onChange={event =>
                                    setIncludeTestData(
                                        event.target.checked
                                    )
                                }
                                className="
                                    w-4
                                    h-4
                                    rounded
                                    border-gray-300
                                    accent-[#1C9290]
                                    cursor-pointer
                                "
                            />

                            <span className="font-medium">

                                Include test data

                            </span>

                        </label>

                    )} */}

                    {/* ========================================
                        VESSEL FILTER
                        SUPER ADMIN AND ADMIN ONLY
                    ======================================== */}

                    {canManageCompetency && (

                        <select
                            aria-label="Filter by vessel"
                            className="
                                border
                                border-gray-300
                                rounded-md
                                p-2
                                text-sm
                                bg-white
                                disabled:opacity-50
                            "
                            value={filters.ship_id || ''}
                            disabled={shipsLoading}
                            onChange={event =>

                                setFilters(previous => ({

                                    ...previous,

                                    ship_id:
                                        event.target.value

                                }))

                            }
                        >

                            <option value="">

                                {shipsLoading
                                    ? 'Loading ships...'
                                    : 'All Ships'}

                            </option>

                            {shipsList.map(ship => (

                                <option
                                    key={ship.ship_id}
                                    value={ship.ship_id}
                                >

                                    {ship.ship_name}

                                </option>

                            ))}

                        </select>

                    )}

                    {/* ========================================
                        DEPARTMENT FILTER
                        COMPETENCY MATRIX TAB ONLY
                    ======================================== */}

                    {activeTab === 'matrix' && (

                        <select
                            aria-label="Filter by department"
                            className="
                                border
                                border-gray-300
                                rounded-md
                                p-2
                                text-sm
                                bg-white
                                animate-fade-in
                            "
                            value={filters.department || ''}
                            onChange={event =>

                                setFilters(previous => ({

                                    ...previous,

                                    department:
                                        event.target.value

                                }))

                            }
                        >

                            <option value="">

                                All Departments

                            </option>

                            {DEPARTMENT_COLUMNS.map(column => (

                                <option
                                    key={column.prefix}
                                    value={column.label}
                                >

                                    {column.label}

                                </option>

                            ))}

                        </select>

                    )}

                </div>

            </div>

            {/* ================================================
                TAB NAVIGATION
            ================================================ */}

            <div className="mb-6 overflow-x-auto">

                <nav
                    className="
                        inline-flex
                        min-w-max
                        items-center
                        gap-1
                        bg-white
                        border
                        border-slate-200
                        rounded-md
                        p-1.5
                    "
                    aria-label="Competency navigation"
                >

                    {visibleTabs.map(tab => (

                        <button
                            key={tab.id}
                            type="button"
                            onClick={() =>
                                handleTabChange(tab.id)
                            }
                            aria-pressed={
                                activeTab === tab.id
                            }
                            className={`
                                whitespace-nowrap
                                px-5
                                py-3
                                rounded-md
                                text-sm
                                font-medium
                                cursor-pointer
                                transition-colors
                                duration-200

                                ${
                                    activeTab === tab.id

                                        ? 'bg-[#D4E5DB] text-[#245E51]'

                                        : 'text-slate-700 hover:bg-slate-50'
                                }
                            `}
                        >

                            {tab.label}

                        </button>

                    ))}

                </nav>

            </div>

            {/* ================================================
                TAB CONTENT
            ================================================ */}

            <div className="
                bg-white
                rounded-2xl
                shadow-sm
                border
                border-slate-100
                p-6
                min-h-[400px]
            ">

                {/* ============================================
                    TAB 1: EXECUTIVE DASHBOARD
                ============================================ */}

                {activeTab === 'dashboard' && (

                    <div className="animate-fade-in">

                        <DashboardTab

                            filters={filters}

                            onSelectShip={
                                canManageCompetency
                                    ? handleShipSelection
                                    : undefined
                            }

                        />

                    </div>

                )}

                {/* ============================================
                    TAB 2: COMPETENCY MATRIX
                ============================================ */}

                {activeTab === 'matrix' && (

                    <div className="animate-fade-in -mx-6 -my-6">

                        {loading ? (

                            <div
                                role="status"
                                className="
                                    text-center
                                    py-20
                                    text-slate-500
                                    flex
                                    flex-col
                                    items-center
                                "
                            >

                                <div className="
                                    animate-spin
                                    rounded-full
                                    h-8
                                    w-8
                                    border-b-2
                                    border-[#1C9290]
                                    mb-4
                                " />

                                Loading matrix...

                            </div>

                        ) : (

                            <MatrixTable

                                data={data}

                                selectedDepartment={
                                    filters.department
                                }

                            />

                        )}

                    </div>

                )}

                {/* ============================================
                    TAB 3: USER READINESS
                ============================================ */}

                {activeTab === 'readiness' && (

                    <div className="animate-fade-in">

                        <ReadinessTab
                            filters={filters}
                        />

                    </div>

                )}

                {/* ============================================
                    TAB 4: PILLARS AND RANKS
                    SUPER ADMIN AND ADMIN ONLY
                ============================================ */}

                {activeTab === 'pillars' &&
                    canManageCompetency && (

                        <div className="animate-fade-in">

                            <PillarsAndRanks

                                filters={filters}

                                includeTestData={
                                    isSuperAdmin && includeTestData
                                }

                            />

                        </div>

                    )}

                {/* ============================================
                    TAB 5: GAPS AND PLANS
                    SUPER ADMIN AND ADMIN ONLY
                ============================================ */}

                {activeTab === 'gaps' &&
                    canManageCompetency && (

                        <div className="animate-fade-in">

                            <GapsAndPlans
                                filters={filters}
                            />

                        </div>

                    )}

                {/* ============================================
                    TAB 6: SIGN-OFFS
                    SUPER ADMIN AND ADMIN ONLY
                ============================================ */}

                {activeTab === 'signoffs' &&
                    canManageCompetency && (

                        <div className="animate-fade-in">

                            <Signoffs
                                filters={filters}
                            />

                        </div>

                    )}

            </div>

        </div>

    );

};

export default CompetencyMatrix;