import React, { useState, useEffect } from 'react';

import api from '@/config/axios';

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

import type { MatrixFilters } from '@/features/competencyMatrix/types';

import { getDecodedToken } from '@/config/auth';

import { fetchShipOptions } from '@/features/crew/api';

import type { Ships } from '@/types/ship';

// ============================================================
// COMPANY TYPES
// ============================================================

interface CompanyOption {

    companyId: string;

    name: string;

}

interface CompaniesApiResponse {

    success: boolean;

    data: {

        companies: CompanyOption[];

    };

}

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
// COMMON FILTER STYLES
// ============================================================

const FILTER_SELECT = `
    w-full
    sm:w-[250px]
    h-11
    px-3
    border
    border-gray-300
    rounded-md
    bg-white
    text-[14px]
    text-slate-800
    cursor-pointer
    outline-none
    focus:border-[#1C9290]
    focus:ring-1
    focus:ring-[#1C9290]
    disabled:opacity-50
    disabled:cursor-not-allowed
`;

const FILTER_LABEL = `
    text-[14px]
    font-medium
    text-slate-700
    whitespace-nowrap
`;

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
    // 2. GLOBAL FILTER STATE
    // ========================================================

    const [filters, setFilters] =
        useState<MatrixFilters>(() => {

            const user = getDecodedToken();

            const roleId =

                user?.role_id != null

                    ? Number(user.role_id)

                    : null;

            return {

                department: '',

                category: '',

                // Super Admin starts with all companies.

                company_id:

                    roleId === 1

                        ? ''

                        : user?.company_id || '',

                // Super Admin starts with all vessels.

                ship_id:

                    roleId === 1

                        ? ''

                        : user?.ship_id?.toString() || '',

                role_id: roleId

            };

        });

    // ========================================================
    // 3. ROLE BASED ACCESS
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
    // 4. COMPANIES STATE
    // ========================================================

    const [companiesList, setCompaniesList] =
        useState<CompanyOption[]>([]);

    const [companiesLoading, setCompaniesLoading] =
        useState(false);

    const [companiesError, setCompaniesError] =
        useState(false);

    // ========================================================
    // 5. SHIPS STATE
    // ========================================================

    const [shipsList, setShipsList] =
        useState<Ships[]>([]);

    const [shipsLoading, setShipsLoading] =
        useState(false);

    const [shipsError, setShipsError] =
        useState(false);

    // ========================================================
    // 6. FETCH COMPANIES
    //
    // Super Admin only.
    // Fetch once when the component is mounted.
    // ========================================================

    useEffect(() => {

        if (!isSuperAdmin) {

            return;

        }

        let isMounted = true;

        const controller =
            new AbortController();

        const loadCompanies = async () => {

            setCompaniesLoading(true);

            setCompaniesError(false);

            try {

                const response =
                    await api.get<CompaniesApiResponse>(

                        '/api/analytics-live/companies',

                        {

                            params: {

                                excludeTest: false

                            },

                            signal: controller.signal

                        }

                    );

                if (

                    !response.data.success ||

                    !Array.isArray(
                        response.data.data?.companies
                    )

                ) {

                    throw new Error(
                        'Invalid company response'
                    );

                }

                const companies = [

                    ...response.data.data.companies

                ].sort((a, b) =>

                    a.name.localeCompare(b.name)

                );

                if (isMounted) {

                    setCompaniesList(companies);

                }

            } catch (error) {

                if (

                    !isMounted ||

                    controller.signal.aborted

                ) {

                    return;

                }

                console.error(

                    'Failed to fetch company options:',

                    error

                );

                setCompaniesList([]);

                setCompaniesError(true);

            } finally {

                if (isMounted) {

                    setCompaniesLoading(false);

                }

            }

        };

        loadCompanies();

        return () => {

            isMounted = false;

            controller.abort();

        };

    }, [isSuperAdmin]);

    // ========================================================
    // 7. FETCH SHIPS
    //
    // Super Admin:
    // All companies -> all vessels
    // Selected company -> company vessels
    //
    // Admin:
    // Own company vessels
    // ========================================================

    useEffect(() => {

        if (!canManageCompetency) {

            return;

        }

        let isMounted = true;

        const loadShips = async () => {

            setShipsLoading(true);

            setShipsError(false);

            setShipsList([]);

            try {

                const targetCompanyId =

                    filters.company_id &&

                    filters.company_id !== 'All Companies'

                        ? filters.company_id

                        : undefined;

                // Do not request unrestricted vessel options
                // for an Admin without a valid company scope.

                if (!isSuperAdmin && !targetCompanyId) {

                    return;

                }

                const shipRes =
                    await fetchShipOptions(
                        targetCompanyId
                    );

                if (isMounted) {

                    const sortedShips = [

                        ...(shipRes || [])

                    ].sort((a, b) =>

                        a.ship_name.localeCompare(
                            b.ship_name
                        )

                    );

                    setShipsList(sortedShips);

                }

            } catch (error) {

                console.error(

                    'Failed to load ship options:',

                    error

                );

                if (isMounted) {

                    setShipsList([]);

                    setShipsError(true);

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

        canManageCompetency,

        isSuperAdmin

    ]);

    // ========================================================
    // 8. FETCH COMPETENCY MATRIX
    // ========================================================

    const {

        data,

        loading

    } = useMatrixData(filters);

    // ========================================================
    // 9. HANDLE COMPANY CHANGE
    //
    // Reset the vessel filter whenever the company changes.
    // ========================================================

    const handleCompanyChange = (
        companyId: string
    ) => {

        if (!isSuperAdmin) {

            return;

        }

        if (companyId === (filters.company_id || '')) {

            return;

        }

        setShipsList([]);

        setShipsLoading(true);

        setFilters(previous => ({

            ...previous,

            company_id: companyId,

            ship_id: ''

        }));

    };

    // ========================================================
    // 10. HANDLE VESSEL CHANGE
    // ========================================================

    const handleVesselChange = (
        shipId: string
    ) => {

        if (!canManageCompetency) {

            return;

        }

        setFilters(previous => ({

            ...previous,

            ship_id: shipId

        }));

    };

    // ========================================================
    // 11. HANDLE SHIP SELECTION FROM DASHBOARD
    // ========================================================

    const handleShipSelection = (
        shipId: number
    ) => {

        if (!canManageCompetency) {

            return;

        }

        setFilters(previous => ({

            ...previous,

            // Clicking the same vessel again clears
            // only the vessel filter.
            // The selected company remains unchanged.

            ship_id:

                String(previous.ship_id) === String(shipId)

                    ? ''

                    : String(shipId)

        }));

    };

    // ========================================================
    // 12. HANDLE TAB CHANGE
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
    // 13. SCOPE KEY
    //
    // Reset tab-local state when the company or vessel changes.
    // Prevent previous scope data from remaining visible.
    // ========================================================

    const scopeKey = JSON.stringify([

        filters.company_id || '',

        filters.ship_id || ''

    ]);

    // ========================================================
    // 14. MAIN UI
    // ========================================================

    return (

        <div className="p-6 bg-gray-50 min-h-screen">

            {/* ================================================
                PAGE HEADER
            ================================================ */}

            <div className="mb-5">

                <h1 className="text-2xl font-bold text-gray-900">

                    Competency & Readiness

                </h1>

                <p className="text-sm text-gray-500 mt-1">

                    Monitor fleet compliance and seafarer readiness

                </p>

            </div>

            {/* ================================================
                GLOBAL COMPANY AND VESSEL FILTERS
            ================================================ */}

            {canManageCompetency && (

                <div className="
                    flex
                    flex-col
                    sm:flex-row
                    sm:flex-wrap
                    sm:items-center
                    gap-4
                    mb-6
                ">

                    {/* ========================================
                        COMPANY FILTER

                        SUPER ADMIN ONLY
                    ======================================== */}

                    {isSuperAdmin && (

                        <div className="flex items-center gap-3">

                            <label

                                htmlFor="competency-company-filter"

                                className={FILTER_LABEL}

                            >

                                Company

                            </label>

                            <select

                                id="competency-company-filter"

                                className={FILTER_SELECT}

                                value={filters.company_id || ''}

                                disabled={

                                    companiesLoading ||

                                    companiesError

                                }

                                onChange={event =>

                                    handleCompanyChange(
                                        event.target.value
                                    )

                                }

                            >

                                <option value="">

                                    {companiesLoading

                                        ? 'Loading companies...'

                                        : companiesError

                                            ? 'Unable to load companies'

                                            : 'All companies'}

                                </option>

                                {companiesList.map(company => (

                                    <option

                                        key={company.companyId}

                                        value={company.companyId}

                                    >

                                        {company.name}

                                    </option>

                                ))}

                            </select>

                        </div>

                    )}

                    {/* ========================================
                        VESSEL FILTER

                        SUPER ADMIN AND ADMIN ONLY
                    ======================================== */}

                    <div className="flex items-center gap-3">

                        <label

                            htmlFor="competency-vessel-filter"

                            className={FILTER_LABEL}

                        >

                            Vessel

                        </label>

                        <select

                            id="competency-vessel-filter"

                            className={FILTER_SELECT}

                            value={filters.ship_id || ''}

                            disabled={

                                shipsLoading ||

                                shipsError

                            }

                            onChange={event =>

                                handleVesselChange(
                                    event.target.value
                                )

                            }

                        >

                            <option value="">

                                {shipsLoading

                                    ? 'Loading vessels...'

                                    : shipsError

                                        ? 'Unable to load vessels'

                                        : 'All vessels'}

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

                    </div>

                </div>

            )}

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

            <div

                key={scopeKey}

                className="
                    bg-white
                    rounded-2xl
                    shadow-sm
                    border
                    border-slate-100
                    p-6
                    min-h-[400px]
                "

            >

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

                    Includes:
                    - Search by name or rank
                    - Department filter
                    - Export CSV
                    - Competency matrix table

                    These controls are managed internally
                    by the MatrixTable component.
                ============================================ */}

                {activeTab === 'matrix' && (

                    <div className="animate-fade-in">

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

                    INCLUDE ALL DATA
                ============================================ */}

                {activeTab === 'pillars' &&

                    canManageCompetency && (

                        <div className="animate-fade-in">

                            <PillarsAndRanks

                                filters={filters}

                                includeTestData={true}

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