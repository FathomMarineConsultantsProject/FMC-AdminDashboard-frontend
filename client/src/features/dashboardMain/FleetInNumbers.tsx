import {
    useEffect,
    useState,
    type ReactNode,
} from "react";

import { useNavigate } from "react-router-dom";

import {
    Ship,
    ArrowRight,
    RefreshCw,
} from "lucide-react";

import {
    getFleetInNumbers,
    type FleetInNumbersData,
    type FleetReadinessKPI,
    type FleetTrainingKPI,
    type FleetActiveLearnersKPI,
    type ShipTrainingCompletion,
    type CompetencyGap,
    type VesselReadiness,
} from "./api";

// ============================================================
// FORMATTING UTILITIES
// ============================================================

const formatNumber = (
    value?: number | null
): string => {
    if (
        value == null ||
        !Number.isFinite(Number(value))
    ) {
        return "—";
    }

    return new Intl.NumberFormat("en-IN").format(value);
};

const formatPercentage = (
    value?: number | null
): string => {
    if (
        value == null ||
        !Number.isFinite(Number(value))
    ) {
        return "—";
    }

    return `${Number(value).toLocaleString("en-IN", {
        maximumFractionDigits: 1,
    })}%`;
};

const clampPercentage = (
    value?: number | null
): number => {
    const number = Number(value);

    if (!Number.isFinite(number)) {
        return 0;
    }

    return Math.min(
        100,
        Math.max(0, number)
    );
};

// ============================================================
// COMMON STYLES
// ============================================================

const CARD_CLASS = `
    w-full
    min-w-0
    rounded-[6px]
    border border-[#D9D9D9]
    bg-white
`;

const KPI_CARD_CLASS = `
    ${CARD_CLASS}
    min-h-[132px]
    p-5
`;

const LINK_CLASS = `
    inline-flex
    items-center
    gap-1.5
    text-[16px]
    font-medium
    text-[#205C58]
    shrink-0
    cursor-pointer
    hover:underline
    underline-offset-4
`;

interface FleetInNumbersProps {
    trainingAnalyticsPath?: string;
    competencyMatrixPath?: string;
    vesselReadinessPath?: string;
}

// ============================================================
// TRAINING COMPLETION BAR COLOURS
// ============================================================

function getTrainingBarColor(score: number): string {
    if (score >= 70) {
        return "bg-[#2F6E69]";
    }

    if (score >= 40) {
        return "bg-[#8FA5A2]";
    }

    if (score >= 20) {
        return "bg-[#D9A441]";
    }

    return "bg-[#C4604F]";
}

// ============================================================
// COMPETENCY GAP COLOURS
// ============================================================

function getCompetencyStyle(score: number) {
    if (score >= 70) {
        return {
            background: "bg-[#E1EBE6]",
            text: "text-[#1D4F47]",
        };
    }

    if (score >= 50) {
        return {
            background: "bg-[#E5ECEB]",
            text: "text-[#1B5553]",
        };
    }

    if (score >= 20) {
        return {
            background: "bg-[#F8EBCF]",
            text: "text-[#6A4500]",
        };
    }

    return {
        background: "bg-[#F7E3DD]",
        text: "text-[#8C2F23]",
    };
}

// ============================================================
// VESSEL READINESS COLOURS
// ============================================================

function getVesselReadinessStyle(score: number) {
    if (score >= 70) {
        return {
            background: "bg-[#E1EBE6]",
            text: "text-[#1D4F47]",
        };
    }

    if (score >= 40) {
        return {
            background: "bg-[#E5ECEB]",
            text: "text-[#1B5553]",
        };
    }

    if (score >= 20) {
        return {
            background: "bg-[#F8EBCF]",
            text: "text-[#6A4500]",
        };
    }

    return {
        background: "bg-[#F7E3DD]",
        text: "text-[#8C2F23]",
    };
}

// ============================================================
// SHORT COMPETENCY DOMAIN LABELS
// ============================================================

function formatDomainName(domain: string): string {
    switch (domain.trim().toLowerCase()) {
        case "human resources":
            return "Human Res.";

        case "general induction":
            return "Gen. Induction";

        default:
            return domain;
    }
}

// ============================================================
// SECTION HEADER
// ============================================================

function SectionHeader({
    title,
    description,
    action,
}: {
    title: string;
    description?: string;
    action?: ReactNode;
}) {
    return (
        <div className="mb-3.5">
            <div
                className="
                    flex flex-wrap
                    items-center
                    justify-between
                    gap-x-3
                    gap-y-1
                "
            >
                <h3
                    className="
                        text-[22px]
                        font-semibold
                        text-black
                        leading-[1.4]
                        tracking-[0.2px]
                    "
                >
                    {title}
                </h3>

                {action}
            </div>

            {description && (
                <p
                    className="
                        mt-1
                        text-[16px]
                        font-normal
                        text-[#555555]
                        leading-[1.5]
                        tracking-[0.2px]
                    "
                >
                    {description}
                </p>
            )}
        </div>
    );
}

// ============================================================
// PROGRESS BAR
// ============================================================

function ProgressBar({
    value,
    color = "bg-[#2F6E69]",
    label = "Completion",
}: {
    value: number;
    color?: string;
    label?: string;
}) {
    const percentage =
        clampPercentage(value);

    return (
        <div
            role="progressbar"
            aria-label={label}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percentage}
            className="
                w-full
                h-[14px]
                bg-[#F2F1E8]
                rounded-[3px]
                overflow-hidden
            "
        >
            <div
                className={`
                    h-full
                    rounded-[3px]
                    transition-all
                    duration-500
                    ${color}
                `}
                style={{
                    width: `${percentage}%`,
                }}
            />
        </div>
    );
}

// ============================================================
// KPI 1 - FULLY READY SEAFARERS
// ============================================================

function FullyReadyCard({
    data,
}: {
    data: FleetReadinessKPI;
}) {
    const ready = clampPercentage(
        data.fully_ready_percentage
    );

    const conditional =
        data.total_seafarers > 0
            ? clampPercentage(
                (
                    data.conditionally_ready /
                    data.total_seafarers
                ) * 100
            )
            : 0;

    const combined = Math.min(
        100,
        ready + conditional
    );

    return (
        <div
            className={`
                ${KPI_CARD_CLASS}
                flex items-center
                gap-5
            `}
        >
            {/* Readiness Donut */}

            <div
                role="img"
                aria-label={`${ready}% fully ready, ${conditional}% conditionally ready`}
                className="
                    w-[84px]
                    h-[84px]
                    shrink-0
                    rounded-full
                    flex items-center
                    justify-center
                "
                style={{
                    background: `
                        conic-gradient(
                            #2F6E69 0% ${ready}%,
                            #D9A441 ${ready}% ${combined}%,
                            #E2DACE ${combined}% 100%
                        )
                    `,
                }}
            >
                <div
                    className="
                        w-[64px]
                        h-[64px]
                        rounded-full
                        bg-white
                        flex items-center
                        justify-center
                    "
                >
                    <span
                        className="
                            text-[20px]
                            font-semibold
                            text-[#17292B]
                            tabular-nums
                        "
                    >
                        {formatPercentage(
                            data.fully_ready_percentage
                        )}
                    </span>
                </div>
            </div>

            {/* Readiness Details */}

            <div className="min-w-0">
                <h3
                    className="
                        text-[17px]
                        font-medium
                        text-[#3E4F50]
                        leading-[1.5]
                    "
                >
                    Fully ready seafarers
                </h3>

                <p
                    className="
                        mt-0.5
                        text-[20px]
                        font-semibold
                        text-[#17292B]
                        leading-[1.4]
                        tabular-nums
                    "
                >
                    {formatNumber(data.fully_ready)}

                    {" of "}

                    {formatNumber(data.total_seafarers)}
                </p>

                <p
                    className="
                        mt-0.5
                        text-[15px]
                        font-medium
                        text-[#7A4F00]
                        leading-[1.5]
                    "
                >
                    {formatNumber(
                        data.conditionally_ready
                    )}

                    {" conditionally ready"}
                </p>
            </div>
        </div>
    );
}

// ============================================================
// KPI 2 - TRAINING COMPLETION
// ============================================================

function TrainingCompletionCard({
    data,
}: {
    data: FleetTrainingKPI;
}) {
    return (
        <div
            className={`
                ${KPI_CARD_CLASS}
                flex flex-col
                items-center
                justify-between
                gap-4
                text-center
            `}
        >
            <div>
                <h3
                    className="
                        text-[17px]
                        font-medium
                        text-[#3E4F50]
                        leading-[1.5]
                    "
                >
                    Training completion
                </h3>

                <p
                    className="
                        mt-1
                        text-[30px]
                        font-semibold
                        text-[#765800]
                        leading-[1.3]
                        tabular-nums
                    "
                >
                    {formatPercentage(
                        data.completion_percentage
                    )}
                </p>
            </div>

            {/* Completion Summary */}

            <p
                className="
                    text-[15px]
                    font-normal
                    text-[#3E4F50]
                    leading-[1.5]
                "
            >
                {formatNumber(data.total_completed)}

                {" of "}

                {formatNumber(data.total_assigned)}

                {" assigned courses completed"}
            </p>
        </div>
    );
}

// ============================================================
// KPI 3 - ACTIVE LEARNERS
// ============================================================

function ActiveLearnersCard({
    data,
}: {
    data: FleetActiveLearnersKPI;
}) {
    return (
        <div
            title="Active learners in the last 30 days"
            className={`
                ${KPI_CARD_CLASS}
                flex flex-col
                items-center
                justify-between
                gap-4
                text-center
            `}
        >
            <div>
                <h3
                    className="
                        text-[17px]
                        font-medium
                        text-[#3E4F50]
                        leading-[1.5]
                    "
                >
                    Active learners
                </h3>

                <div
                    className="
                        flex flex-wrap
                        items-baseline
                        justify-center
                        gap-x-2
                        mt-1
                    "
                >
                    <span
                        className="
                            text-[30px]
                            font-semibold
                            text-[#655174]
                            leading-[1.3]
                            tabular-nums
                        "
                    >
                        {formatNumber(
                            data.active_learners
                        )}
                    </span>

                    <span
                        className="
                            text-[16px]
                            font-medium
                            text-[#3E4F50]
                        "
                    >
                        of {formatNumber(
                            data.total_seafarers
                        )}
                    </span>
                </div>
            </div>

            {/* Courses and Assessments */}

            <p
                className="
                    text-[15px]
                    font-normal
                    text-[#3E4F50]
                    leading-[1.5]
                "
            >
                {formatNumber(data.total_courses)}

                {" courses · "}

                {formatNumber(data.total_assessments)}

                {" assessments"}
            </p>
        </div>
    );
}

// ============================================================
// TRAINING COMPLETION BY SHIP
// ============================================================

function TrainingCompletionByShip({
    ships,
    onViewReport,
}: {
    ships: ShipTrainingCompletion[];
    onViewReport: () => void;
}) {
    const sortedShips = [...ships].sort(
        (a, b) =>
            Number(b.completion_percentage) -
            Number(a.completion_percentage)
    );

    return (
        <div className={`${CARD_CLASS} p-5 sm:p-6`}>
            <SectionHeader
                title="Training completion by ship"
                description="All ships, highest completion first"
                action={
                    <button
                        type="button"
                        onClick={onViewReport}
                        className={LINK_CLASS}
                    >
                        Full report

                        <ArrowRight size={14} />
                    </button>
                }
            />

            {sortedShips.length === 0 ? (
                <p className="py-5 text-[16px] text-[#555555]">
                    No vessels available.
                </p>
            ) : (
                <div
                    className="
                        max-h-[228px]
                        overflow-y-auto
                        space-y-[6px]
                        pr-3
                    "
                >
                    {sortedShips.map((ship) => {
                        const percentage =
                            clampPercentage(
                                ship.completion_percentage
                            );

                        const barColor =
                            getTrainingBarColor(percentage);

                        return (
                            <div
                                key={ship.ship_id}
                                className="
                                    grid
                                    grid-cols-[minmax(0,1fr)_minmax(0,2fr)_54px]
                                    items-center
                                    gap-3
                                    min-h-[20px]
                                "
                                title={`${
                                    ship.ship_name
                                }: ${formatNumber(
                                    ship.training_completed
                                )} of ${formatNumber(
                                    ship.training_assigned
                                )} assignments completed`}
                            >
                                {/* Ship Name */}

                                <span
                                    className="
                                        min-w-0
                                        text-[16px]
                                        font-medium
                                        text-black
                                        leading-[20px]
                                        truncate
                                    "
                                >
                                    {ship.ship_name}
                                </span>

                                {/* Completion Bar */}

                                <ProgressBar
                                    value={percentage}
                                    color={barColor}
                                    label={`${ship.ship_name} training completion`}
                                />

                                {/* Completion Percentage */}

                                <span
                                    className="
                                        text-[16px]
                                        font-medium
                                        text-right
                                        text-black
                                        leading-[20px]
                                        tabular-nums
                                    "
                                >
                                    {formatPercentage(
                                        ship.completion_percentage
                                    )}
                                </span>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

// ============================================================
// COMPETENCY GAPS
// ============================================================

function CompetencyGaps({
    gaps,
    onOpenMatrix,
}: {
    gaps: CompetencyGap[];
    onOpenMatrix: () => void;
}) {
    return (
        <div className={`${CARD_CLASS} p-5 sm:p-6`}>
            <SectionHeader
                title="Competency gaps"
                description="Fleet average score by domain, from the Competency Matrix"
                action={
                    <button
                        type="button"
                        onClick={onOpenMatrix}
                        className={LINK_CLASS}
                    >
                        Open matrix

                        <ArrowRight size={14} />
                    </button>
                }
            />

            {gaps.length === 0 ? (
                <p className="py-5 text-[16px] text-[#555555]">
                    No competency data available.
                </p>
            ) : (
                <div
                    className="
                        grid
                        grid-cols-2
                        sm:grid-cols-4
                        gap-2
                    "
                >
                    {gaps.map((domain) => {
                        const style =
                            getCompetencyStyle(
                                clampPercentage(domain.score)
                            );

                        return (
                            <div
                                key={domain.key}
                                title={domain.domain}
                                className={`
                                    min-w-0
                                    min-h-[68px]
                                    rounded-[4px]
                                    px-3 py-2.5
                                    flex flex-col
                                    justify-center
                                    ${style.background}
                                `}
                            >
                                {/* Domain Label */}

                                <p
                                    className={`
                                        text-[14px]
                                        font-medium
                                        leading-[1.5]
                                        tracking-[0.1px]
                                        break-words
                                        ${style.text}
                                    `}
                                >
                                    {formatDomainName(
                                        domain.domain
                                    )}
                                </p>

                                {/* Competency Score */}

                                <p
                                    className={`
                                        mt-0.5
                                        text-[26px]
                                        font-medium
                                        leading-[1.3]
                                        tabular-nums
                                        ${style.text}
                                    `}
                                >
                                    {formatPercentage(
                                        domain.score
                                    )}
                                </p>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

// ============================================================
// MOST READY VESSELS
// ============================================================

function MostReadyVessels({
    vessels,
    onViewAll,
}: {
    vessels: VesselReadiness[];
    onViewAll: () => void;
}) {
    const topVessels = [...vessels]
        .sort(
            (a, b) =>
                Number(b.readiness_percentage) -
                Number(a.readiness_percentage) ||
                Number(b.assessed_crew) -
                Number(a.assessed_crew)
        )
        .slice(0, 6);

    return (
        <div className={`${CARD_CLASS} p-5 sm:p-6`}>
            <SectionHeader
                title="Most ready vessels"
                action={
                    <button
                        type="button"
                        onClick={onViewAll}
                        className={LINK_CLASS}
                    >
                        All ships
                    </button>
                }
            />

            {topVessels.length === 0 ? (
                <p className="py-5 text-[16px] text-[#555555]">
                    No vessels available.
                </p>
            ) : (
                <div
                    className="
                        grid
                        grid-cols-1
                        sm:grid-cols-2
                        xl:grid-cols-4
                        gap-x-6
                        gap-y-4
                    "
                >
                    {topVessels.map((vessel) => {
                        const style =
                            getVesselReadinessStyle(
                                clampPercentage(
                                    vessel.readiness_percentage
                                )
                            );

                        return (
                            <div
                                key={vessel.ship_id}
                                className="
                                    flex items-center
                                    gap-3
                                    min-w-0
                                "
                            >
                                {/* Ship Icon */}

                                <div
                                    className="
                                        w-10 h-10
                                        rounded-[4px]
                                        bg-[#E8EDEA]
                                        shrink-0
                                        flex items-center
                                        justify-center
                                    "
                                >
                                    <Ship
                                        size={19}
                                        strokeWidth={1.8}
                                        className="text-[#205C58]"
                                    />
                                </div>

                                {/* Vessel Information */}

                                <div className="min-w-0 flex-1">
                                    <h4
                                        className="
                                            text-[16px]
                                            font-medium
                                            text-black
                                            leading-[1.5]
                                            break-words
                                        "
                                    >
                                        {vessel.ship_name}
                                    </h4>

                                    <p
                                        className="
                                            text-[14px]
                                            font-normal
                                            text-[#555555]
                                            leading-[1.4]
                                        "
                                    >
                                        {formatNumber(
                                            vessel.total_crew
                                        )}

                                        {" crew · "}

                                        {vessel.company_name || "—"}
                                    </p>

                                    {/* Assessed Crew */}

                                    <p
                                        className="
                                            text-[14px]
                                            font-normal
                                            text-[#555555]
                                            leading-[1.4]
                                        "
                                    >
                                        {formatNumber(
                                            vessel.assessed_crew
                                        )}

                                        {" of "}

                                        {formatNumber(
                                            vessel.total_crew
                                        )}

                                        {" assessed"}
                                    </p>
                                </div>

                                {/* Readiness Percentage */}

                                <span
                                    className={`
                                        inline-flex
                                        items-center
                                        justify-center
                                        min-w-[46px]
                                        shrink-0
                                        rounded-[3px]
                                        px-2 py-0.5
                                        text-[14px]
                                        font-medium
                                        leading-[1.5]
                                        tabular-nums
                                        ${style.background}
                                        ${style.text}
                                    `}
                                >
                                    {formatPercentage(
                                        vessel.readiness_percentage
                                    )}
                                </span>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

// ============================================================
// MAIN FLEET IN NUMBERS COMPONENT
// ============================================================

export default function FleetInNumbers({
    trainingAnalyticsPath = "/training-dashboard",
    competencyMatrixPath = "/competency-matrix",
    vesselReadinessPath = "/competency-matrix",
}: FleetInNumbersProps) {
    const navigate = useNavigate();

    const [data, setData] =
        useState<FleetInNumbersData | null>(null);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState<string | null>(null);

    const [refreshKey, setRefreshKey] =
        useState(0);

    // ========================================================
    // FETCH FLEET IN NUMBERS
    // ========================================================

    useEffect(() => {
        const controller = new AbortController();

        const fetchFleetInNumbers = async () => {
            try {
                setLoading(true);
                setError(null);

                const response =
                    await getFleetInNumbers(
                        controller.signal
                    );

                if (!controller.signal.aborted) {
                    setData(response);
                }
            } catch (err) {
                if (!controller.signal.aborted) {
                    console.error(
                        "Error fetching fleet in numbers:",
                        err
                    );

                    setError(
                        "Unable to load fleet information."
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchFleetInNumbers();

        return () => controller.abort();

    }, [refreshKey]);

    // ========================================================
    // REFRESH
    // ========================================================

    const refresh = () => {
        setRefreshKey(
            (previous) => previous + 1
        );
    };

    // ========================================================
    // UI
    // ========================================================

    return (
        <section className="w-full min-w-0 space-y-5">

            {/* Section Heading */}

            <h2
                className="
                    text-[26px]
                    font-semibold
                    text-black
                    leading-[1.4]
                    tracking-[0.3px]
                "
            >
                The fleet in numbers
            </h2>

            {/* ============================================= */}
            {/* LOADING STATE                                 */}
            {/* ============================================= */}

            {loading && !data && (
                <div
                    className="grid gap-4"
                    style={{
                        gridTemplateColumns:
                            "repeat(auto-fit, minmax(min(250px, 100%), 1fr))",
                    }}
                >
                    {[1, 2, 3].map((item) => (
                        <div
                            key={item}
                            className={`
                                ${KPI_CARD_CLASS}
                                animate-pulse
                                space-y-4
                            `}
                        >
                            <div
                                className="
                                    w-2/3 h-4
                                    rounded
                                    bg-gray-200
                                "
                            />

                            <div
                                className="
                                    w-1/3 h-8
                                    rounded
                                    bg-gray-200
                                "
                            />

                            <div
                                className="
                                    w-full h-3
                                    rounded
                                    bg-gray-100
                                "
                            />
                        </div>
                    ))}
                </div>
            )}

            {/* ============================================= */}
            {/* ERROR STATE                                   */}
            {/* ============================================= */}

            {error && (
                <div
                    role="alert"
                    className={`
                        ${CARD_CLASS}
                        p-5
                        flex items-center
                        justify-between
                        gap-3
                        text-[16px]
                        text-[#8B2525]
                    `}
                >
                    <span>{error}</span>

                    <button
                        type="button"
                        onClick={refresh}
                        disabled={loading}
                        className="
                            flex items-center
                            gap-2
                            font-medium
                            cursor-pointer
                            disabled:opacity-50
                        "
                    >
                        <RefreshCw size={14} />

                        Retry
                    </button>
                </div>
            )}

            {/* ============================================= */}
            {/* MAIN CONTENT                                  */}
            {/* ============================================= */}

            {data && !error && (
                <>
                    {/* ROW 1 - THREE FLEET KPIs */}

                    <div
                        className="
                            grid
                            gap-4
                            items-stretch
                        "
                        style={{
                            gridTemplateColumns:
                                "repeat(auto-fit, minmax(min(250px, 100%), 1fr))",
                        }}
                    >
                        <FullyReadyCard
                            data={
                                data.kpis.fully_ready_seafarers
                            }
                        />

                        <TrainingCompletionCard
                            data={
                                data.kpis.training_completion
                            }
                        />

                        <ActiveLearnersCard
                            data={
                                data.kpis.active_learners
                            }
                        />
                    </div>

                    {/* ROW 2 - TRAINING AND COMPETENCY */}

                    <div
                        className="
                            w-full
                            min-w-0
                            grid
                            gap-4
                            items-stretch
                        "
                        style={{
                            gridTemplateColumns:
                                "repeat(auto-fit, minmax(min(420px, 100%), 1fr))",
                        }}
                    >
                        {/* Training Completion by Ship */}

                        <TrainingCompletionByShip
                            ships={
                                data.training_completion_by_ship ??
                                []
                            }
                            onViewReport={() =>
                                navigate(
                                    trainingAnalyticsPath
                                )
                            }
                        />

                        {/* Competency Gaps */}

                        <CompetencyGaps
                            gaps={
                                data.competency_gaps ?? []
                            }
                            onOpenMatrix={() =>
                                navigate(
                                    competencyMatrixPath
                                )
                            }
                        />
                    </div>

                    {/* ROW 3 - MOST READY VESSELS */}

                    <MostReadyVessels
                        vessels={
                            data.most_ready_vessels ?? []
                        }
                        onViewAll={() =>
                            navigate(
                                vesselReadinessPath
                            )
                        }
                    />
                </>
            )}
        </section>
    );
}