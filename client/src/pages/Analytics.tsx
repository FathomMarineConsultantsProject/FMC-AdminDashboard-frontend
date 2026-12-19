import { useEffect, useState } from "react";

// Components
import AnalyticsHeader from "../features/analytics/components/AnalyticsHeader";
import AnalyticsFilterBar from "../features/analytics/components/AnalyticsFilters";

// Hooks
import { useAnalytics } from "../features/analytics/hooks/useAnalytics";

// Services
import { endpoints } from "../features/analytics/services/analyticsApi";

// Types and utilities
import {
    id,
    obj,
    rows,
    type AnalyticsFilters,
    type AnalyticsTab,
    type PageProps,
    type Row,
} from "../features/analytics/types/analytics.types";

// Analytics Pages
import ExecutiveAnalytics from "../features/analytics/pages/ExecutiveAnalytics";
import CompanyAnalytics from "../features/analytics/pages/CompanyAnalytics";
import ShipsAnalytics from "../features/analytics/pages/ShipsAnalytics";
import CrewAnalytics from "../features/analytics/pages/CrewAnalytics";
import TrainingAnalytics from "../features/analytics/pages/TrainingAnalytics";
import AssessmentAnalytics from "../features/analytics/pages/AssessmentAnalytics";
import ComplianceAnalytics from "../features/analytics/pages/ComplianceAnalytics";

// ============================================================
// ANALYTICS PAGE MAPPING
// ============================================================

const pages = {
    Executive: ExecutiveAnalytics,
    Company: CompanyAnalytics,
    Ships: ShipsAnalytics,
    Crew: CrewAnalytics,
    "Training": TrainingAnalytics,
     Assessment: AssessmentAnalytics,
     Compliance: ComplianceAnalytics,
};

// ============================================================
// PROPS
// ============================================================

export interface AnalyticsProps {
    // Optional authorized company and ship dropdown options
    companyOptions?: Row[];
    shipOptions?: Row[];

    // Authenticated company ID for Company Admin
    lockedCompanyId?: string;
}

// ============================================================
// MAIN ANALYTICS COMPONENT
// ============================================================

export default function Analytics({
    companyOptions,
    shipOptions,
    lockedCompanyId,
}: AnalyticsProps = {}) {

    // ========================================================
    // STATE
    // ========================================================

    const [active, setActive] = useState<AnalyticsTab>("Executive");

    const [filters, setFilters] = useState<AnalyticsFilters>({
        companyId: lockedCompanyId,
    });

    const [userId, setUserId] = useState<string>();

    // ========================================================
    // COMPANY AND SHIP OPTIONS
    // ========================================================

    const useSupplied =
        companyOptions !== undefined &&
        shipOptions !== undefined;

    const companyState = useAnalytics(
        useSupplied ? null : endpoints.companies
    );

    const fleetState = useAnalytics(
        useSupplied ? null : endpoints.ships
    );

    const companies = useSupplied
        ? companyOptions
        : rows(companyState.data?.companyPerformanceMatrix);

    const ships = useSupplied
        ? shipOptions
        : rows(fleetState.data?.vesselPerformanceMatrix);

    // ========================================================
    // COMPANY ADMIN SCOPE
    // ========================================================

    // The unfiltered combined response returns the company
    // scope for Company Admin (role_id = 2).

    const lockedCompany =
        lockedCompanyId ||
        id(obj(companyState.data?.filters).companyId) ||
        undefined;

    useEffect(() => {
        if (lockedCompany) {
            setFilters((previous) =>
                previous.companyId === lockedCompany
                    ? previous
                    : { companyId: lockedCompany }
            );
        }
    }, [lockedCompany]);

    const effectiveFilters: AnalyticsFilters = {
        ...filters,
        companyId: lockedCompany || filters.companyId,
    };

    // ========================================================
    // RESET FILTERS
    // ========================================================

    const reset = () => {
        setFilters({
            companyId: lockedCompany,
        });

        setUserId(undefined);
    };

    // ========================================================
    // COMPANY FILTER
    // ========================================================

    const selectCompany = (companyId: string) => {
        setFilters({
            companyId:
                lockedCompany ||
                companyId ||
                undefined,
        });

        // Clear the selected seafarer when company changes
        setUserId(undefined);
    };

    // ========================================================
    // SHIP FILTER
    // ========================================================

    const selectShip = (
        shipId: string,
        companyId?: string
    ) => {
        const ship = ships.find(
            (item) => id(item.ship_id) === shipId
        );

        setFilters((previous) => ({
            companyId:
                lockedCompany ||
                companyId ||
                previous.companyId ||
                (shipId
                    ? id(ship?.company_id) || undefined
                    : undefined),

            shipId: shipId || undefined,
        }));

        // Clear the selected seafarer when ship changes
        setUserId(undefined);
    };

    // ========================================================
    // TAB NAVIGATION
    // ========================================================

    const onTab = (tab: AnalyticsTab) => {
        setActive(tab);
        setUserId(undefined);
    };

    // ========================================================
    // RETRY FILTER OPTIONS
    // ========================================================

    const retryFilterOptions = () => {
        if (companyState.error) {
            companyState.retry();
        }

        if (fleetState.error) {
            fleetState.retry();
        }
    };

    // ========================================================
    // SHARED PAGE PROPS
    // ========================================================

    const props: PageProps = {
        filters: effectiveFilters,

        // Navigate from Company to Ships
        onCompany: (companyId) => {
            if (companyId) {
                selectCompany(companyId);
                setActive("Ships");
            }
        },

        // Select a specific ship
        onShip: selectShip,

        // Navigate to individual seafarer profile
        onCrew: (crewId) => {
            if (crewId) {
                setUserId(crewId);
                setActive("Crew");
            }
        },

        // Navigate between analytics tabs
        onTab,

        // Currently selected seafarer
        selectedUserId: userId,

        // Return to crew overview
        onBackToCrew: () => {
            setUserId(undefined);
        },
    };

    // ========================================================
    // ACTIVE ANALYTICS PAGE
    // ========================================================

    const Page = pages[active];

    // ========================================================
    // RENDER
    // ========================================================

    return (
        <main className="min-w-0 space-y-4 bg-slate-50 p-3 text-slate-900 sm:p-5 lg:p-6">

            {/* Header and Analytics Tabs */}
            <AnalyticsHeader
                active={active}
                onTab={onTab}
            />

            {/* Global Company and Ship Filters */}
            <AnalyticsFilterBar
                filters={effectiveFilters}
                companies={companies ?? []}
                ships={ships ?? []}
                lockedCompany={lockedCompany}
                loading={
                    companyState.loading ||
                    fleetState.loading
                }
                error={
                    companyState.error ||
                    fleetState.error
                }
                retry={retryFilterOptions}
                onCompany={selectCompany}
                onShip={selectShip}
                onReset={reset}
            />

            {/* Active Analytics Page */}
            <Page {...props} />

        </main>
    );
}