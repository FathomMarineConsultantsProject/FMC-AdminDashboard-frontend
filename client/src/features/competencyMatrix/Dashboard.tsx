import React, { useMemo } from 'react';
import {
    useExecutiveDashboard,
    useVesselReadiness
} from './api';
import { AdminFilters } from './types';

import {
    ResponsiveContainer,
    RadarChart,
    PolarGrid,
    PolarAngleAxis,
    PolarRadiusAxis,
    Radar,
    Tooltip
} from 'recharts';

interface DashboardTabProps {
    filters: AdminFilters;
    onSelectShip?: (shipId: number) => void;
}

// ==========================================
// DEPARTMENT ORDER FOR RADAR CHART
// ==========================================

const DEPARTMENTS = [
    { label: 'Navigation', aliases: ['navigation'] },
    { label: 'Deck', aliases: ['deck'] },
    { label: 'Engine', aliases: ['engine'] },
    { label: 'Galley', aliases: ['galley'] },
    { label: 'Shore', aliases: ['shore'] },
    { label: 'Safety', aliases: ['safety'] },
    { label: 'Environment', aliases: ['environment'] },
    {
        label: 'Human Res.',
        aliases: ['human', 'human res', 'human resources', 'hr']
    },
    {
        label: 'Cyber Security',
        aliases: ['cyber security', 'cybersecurity']
    },
    {
        label: 'Gen. Induction',
        aliases: ['gen induction', 'general induction']
    },
    {
        label: 'Catering',
        aliases: [
            'catering',
            'catering galley',
            'catering and galley'
        ]
    },
    { label: 'Cargo', aliases: ['cargo'] }
];

// ==========================================
// HELPER FUNCTIONS
// ==========================================

const normalizeDomain = (domain: string) => {
    return domain
        .toLowerCase()
        .replace(/&/g, ' and ')
        .replace(/[^a-z0-9]+/g, ' ')
        .trim();
};

const toPercent = (
    value: number | string
): number | null => {
    if (value == null || String(value).trim() === '') {
        return null;
    }

    const number = Number(value);

    return Number.isFinite(number)
        ? Math.min(100, Math.max(0, number))
        : null;
};

const readinessColor = (score: number) => {
    if (score >= 75) return '#2D6B63';
    if (score >= 50) return '#93A9A3';
    if (score >= 20) return '#D6A444';

    return '#BF5E4D';
};

// ==========================================
// DASHBOARD COMPONENT
// ==========================================

const Dashboard: React.FC<DashboardTabProps> = ({
    filters,
    onSelectShip
}) => {

    const {
        data: dashData,
        loading: dashLoading
    } = useExecutiveDashboard(filters);

    const {
        data: vesselData,
        loading: vesselLoading
    } = useVesselReadiness(filters);

    // ==========================================
    // SORT VESSELS BY READINESS SCORE
    // ==========================================

    const sortedVessels = useMemo(() => {
        return (vesselData || [])
            .map((vessel) => ({
                ...vessel,
                score: toPercent(vessel.readiness)
            }))
            .sort(
                (a, b) =>
                    (b.score ?? -1) - (a.score ?? -1) ||
                    a.vessel.localeCompare(b.vessel)
            );
    }, [vesselData]);

    // ==========================================
    // PREPARE RADAR CHART DATA
    // ==========================================

    const radarData = useMemo(() => {
        return (dashData?.competency_gaps || [])
            .map((gap) => {

                const normalized = normalizeDomain(gap.domain);

                const index = DEPARTMENTS.findIndex(
                    (department) =>
                        department.aliases.includes(normalized)
                );

                return {
                    domain:
                        index >= 0
                            ? DEPARTMENTS[index].label
                            : gap.domain,

                    score: toPercent(gap.score),

                    order:
                        index >= 0
                            ? index
                            : DEPARTMENTS.length
                };
            })
            .sort(
                (a, b) =>
                    a.order - b.order ||
                    a.domain.localeCompare(b.domain)
            );
    }, [dashData?.competency_gaps]);

    // ==========================================
    // LOADING STATE
    // ==========================================

    if (dashLoading || vesselLoading) {
        return (
            <div className="flex flex-col items-center justify-center py-20 text-slate-500">

                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#1C9290] mb-4" />

                <p>Loading Dashboard Data...</p>

            </div>
        );
    }

    // ==========================================
    // EMPTY DASHBOARD
    // ==========================================

    if (!dashData) {
        return (
            <div className="text-center py-20 text-slate-400">
                Failed to load dashboard data.
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-fade-in">

            {/* ==========================================
                1. TOP STAT CARDS
            ========================================== */}

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">

                {/* Total Seafarers */}

                <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">

                    <p className="text-sm text-slate-500 font-medium">
                        Total Seafarers
                    </p>

                    <p className="text-3xl font-bold text-slate-800 mt-1">
                        {dashData.total_seafarers}
                    </p>

                </div>

                {/* Fully Ready */}

                <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100 shadow-sm">

                    <p className="text-sm text-emerald-700 font-medium">
                        Fully Ready
                    </p>

                    <div className="flex items-end gap-2 mt-1">

                        <p className="text-3xl font-bold text-emerald-700">
                            {dashData.ready.count}
                        </p>

                        <p className="text-sm font-semibold text-emerald-600 mb-1">
                            ({dashData.ready.percentage}%)
                        </p>

                    </div>

                </div>

                {/* Conditionally Ready */}

                <div className="bg-amber-50 p-4 rounded-xl border border-amber-100 shadow-sm">

                    <p className="text-sm text-amber-700 font-medium">
                        Conditionally Ready
                    </p>

                    <p className="text-3xl font-bold text-amber-700 mt-1">
                        {dashData.conditionally_ready.count}
                    </p>

                </div>

                {/* Not Ready */}

                <div className="bg-red-50 p-4 rounded-xl border border-red-100 shadow-sm">

                    <p className="text-sm text-red-700 font-medium">
                        Not Ready (Hard Stop)
                    </p>

                    <p className="text-3xl font-bold text-red-700 mt-1">
                        {dashData.not_ready.count}
                    </p>

                </div>

            </div>

            {/* ==========================================
                2. CHARTS SECTION
            ========================================== */}

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-stretch">

                {/* ==========================================
                    FLEET READINESS BY VESSEL
                ========================================== */}

                <section className="min-w-0 bg-white p-6 rounded-lg border border-slate-200">

                    {/* Heading */}

                    <h3 className="text-xl font-semibold text-slate-800 mb-2">
                        Fleet readiness by vessel
                    </h3>

                    <p className="text-sm text-slate-500 mb-4">
                        Average compliance score of the crew onboard,
                        highest first.
                        {onSelectShip && ' Select a ship to filter.'}
                    </p>

                    {/* Scrollable Vessel List */}

                    {sortedVessels.length > 0 ? (

                        <div className="h-[420px] overflow-y-auto pr-3">

                            {sortedVessels.map((vessel) => {

                                const isSelected =
                                    Boolean(filters.ship_id) &&
                                    String(filters.ship_id) ===
                                    String(vessel.ship_id);

                                const score = vessel.score;

                                const rowClass = `
                                    grid
                                    grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)_48px]
                                    items-center
                                    gap-3
                                    w-full
                                    min-h-[39px]
                                    px-2
                                    py-1.5
                                    rounded
                                    text-left
                                    transition-colors
                                    ${
                                        onSelectShip
                                            ? 'hover:bg-slate-50 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#2D6B63]'
                                            : ''
                                    }
                                    ${
                                        isSelected
                                            ? 'bg-[#EAF3F0]'
                                            : ''
                                    }
                                `;

                                const content = (

                                    <>

                                        {/* Vessel Name and Crew Count */}

                                        <span
                                            className="min-w-0 truncate text-sm font-medium text-slate-800"
                                            title={`${vessel.vessel} · ${vessel.crew}`}
                                        >

                                            {vessel.vessel}

                                            <span className="font-normal text-slate-500">
                                                {' · '}
                                                {vessel.crew}
                                            </span>

                                        </span>

                                        {/* Progress Bar */}

                                        <span className="h-[14px] w-full rounded-[4px] bg-[#F1F0E8] overflow-hidden">

                                            {score !== null && (

                                                <span
                                                    className="block h-full rounded-[4px] transition-[width] duration-300"
                                                    style={{
                                                        width: `${score}%`,
                                                        backgroundColor:
                                                            readinessColor(score)
                                                    }}
                                                />

                                            )}

                                        </span>

                                        {/* Readiness Percentage */}

                                        <span className="text-right text-sm font-semibold tabular-nums text-slate-800">

                                            {score === null
                                                ? '—'
                                                : `${Math.round(score)}%`
                                            }

                                        </span>

                                    </>

                                );

                                return onSelectShip ? (

                                    <button
                                        key={vessel.ship_id}
                                        type="button"
                                        className={rowClass}
                                        aria-pressed={isSelected}
                                        aria-label={`${vessel.vessel}, ${
                                            score === null
                                                ? 'No readiness score'
                                                : `${Math.round(score)} percent readiness`
                                        }. ${
                                            isSelected
                                                ? 'Clear ship filter'
                                                : 'Filter by ship'
                                        }`}
                                        onClick={() =>
                                            onSelectShip(vessel.ship_id)
                                        }
                                    >
                                        {content}
                                    </button>

                                ) : (

                                    <div
                                        key={vessel.ship_id}
                                        className={rowClass}
                                    >
                                        {content}
                                    </div>

                                );

                            })}

                        </div>

                    ) : (

                        <div className="h-[420px] flex items-center justify-center text-sm text-slate-400">

                            No vessel data available.

                        </div>

                    )}

                </section>

                {/* ==========================================
                    COMPETENCY GAP ANALYSIS
                ========================================== */}

                <section className="min-w-0 bg-white p-6 rounded-lg border border-slate-200">

                    {/* Heading */}

                    <h3 className="text-xl font-semibold text-slate-800 mb-2">
                        Competency gap analysis
                    </h3>

                    <p className="text-sm text-slate-500 mb-4">
                        Fleet average completion by department
                    </p>

                    {/* Radar Chart */}

                    <div className="h-[420px] w-full overflow-x-auto">

                        {radarData.some(
                            (gap) => gap.score !== null
                        ) ? (

                            <div className="h-full min-w-[360px]">

                                <ResponsiveContainer
                                    width="100%"
                                    height="100%"
                                >

                                    <RadarChart
                                        data={radarData}
                                        cx="50%"
                                        cy="50%"
                                        outerRadius="72%"
                                        startAngle={90}
                                        endAngle={-270}
                                        margin={{
                                            top: 20,
                                            right: 48,
                                            bottom: 20,
                                            left: 48
                                        }}
                                    >

                                        {/* Radar Grid */}

                                        <PolarGrid
                                            stroke="#E1E1DB"
                                        />

                                        {/* Department Labels */}

                                        <PolarAngleAxis
                                            dataKey="domain"
                                            tick={{
                                                fill: '#465552',
                                                fontSize: 12
                                            }}
                                            tickSize={10}
                                        />

                                        {/* Radial Percentage Scale */}

                                        <PolarRadiusAxis
                                            domain={[0, 100]}
                                            ticks={[0, 25, 50, 75, 100]}
                                            tick={false}
                                            tickLine={false}
                                            axisLine={false}
                                        />

                                        {/* Radar Shape */}

                                        <Radar
                                            name="Completion"
                                            dataKey="score"
                                            stroke="#2D6B63"
                                            strokeWidth={2.5}
                                            fill="#2D6B63"
                                            fillOpacity={0.22}
                                        />

                                        {/* Hover Tooltip */}

                                        <Tooltip
                                            formatter={(value) => [
                                                `${Number(value).toFixed(0)}%`,
                                                'Completion'
                                            ]}
                                        />

                                    </RadarChart>

                                </ResponsiveContainer>

                            </div>

                        ) : (

                            <div className="h-full flex items-center justify-center text-sm text-slate-400">

                                No competency data available.

                            </div>

                        )}

                    </div>

                </section>

            </div>

        </div>
    );
};

export default Dashboard;