import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react";

import type {
    FormEvent,
    ReactNode,
} from "react";

import { getDecodedToken } from "@/config/auth";

import {
    getMySeaMilesWallet,
    getSeaMilesEngagement,
    buildSeaMilesQuery,
    fetchCompanyOptions,
    fetchShipOptions,
    getSeaMilesRules,
    updateSeaMilesRule,
    getSeaMilesResults,
    getSeaMilesInformation,
    createSeaMilesInformation,
    updateSeaMilesInformation,
    deleteSeaMilesInformation,
} from "./services/api";

import type {
    Option,
    SeaMilesWallet,
    SeaMilesFleet,
    SeaMilesRule,
    SeaMilesEventType,
    SeaMilesRulesData,
    SeaMilesResult,
    SeaMilesInformation,
    SeaMilesInformationData,
    SeaMilesInformationSection,
} from "./services/api";


// ======================================================
// TYPES
// ======================================================

type Track = "deck" | "engine";

type LeaderboardType =
    | "ships"
    | "companies"
    | "crew";

type ResourceStatus =
    | "idle"
    | "loading"
    | "success"
    | "error";

interface ResourceState<T> {
    key: string;
    data: T | null;
    status: ResourceStatus;
    error?: string;
}

interface LeaderboardRow {
    id: string;
    rank: number;
    name: string;
    description: string;
    miles: number;
}

interface StaticEarningRule {
    id: number;
    pillar: string;
    activity: string;
    miles: number;
    rule: string;
}

type InformationModalState =
    | {
        mode: "add";
        section: SeaMilesInformationSection;
    }
    | {
        mode: "edit";
        record: SeaMilesInformation;
    }
    | {
        mode: "delete";
        record: SeaMilesInformation;
    };


// ======================================================
// SHARED UI STYLES
// ======================================================

const BUTTON_STYLE = `
    rounded-md border border-[#C8DAEE]
    bg-white px-4 py-2.5 text-[18px]
    font-medium text-slate-700
    transition-colors hover:bg-blue-50
    disabled:cursor-not-allowed disabled:opacity-50
`;

const PRIMARY_BUTTON_STYLE = `
    rounded-md bg-[#0B7285]
    px-4 py-2.5 text-[18px]
    font-medium text-white
    transition-colors hover:bg-[#095D6D]
    disabled:cursor-not-allowed disabled:opacity-50
`;

const EDIT_BUTTON_STYLE = `
    inline-flex items-center justify-center gap-1.5
    rounded-md border border-[#B7D7E2]
    bg-white px-3 py-2 text-[16px]
    font-medium text-[#0B7285]
    hover:bg-teal-50
    disabled:cursor-not-allowed disabled:opacity-50
`;

const DELETE_BUTTON_STYLE = `
    inline-flex items-center justify-center gap-1.5
    rounded-md border border-red-200
    bg-white px-3 py-2 text-[16px]
    font-medium text-red-600 hover:bg-red-50
    disabled:cursor-not-allowed disabled:opacity-50
`;

const SELECT_STYLE = `
    min-w-0 flex-1 rounded-md
    border border-[#D6E5F3] bg-white
    px-3 py-3 text-[18px] text-slate-700
    outline-none focus:border-teal-500
    focus:ring-2 focus:ring-teal-100
    disabled:bg-slate-50 sm:w-60
`;

const INPUT_STYLE = `
    w-full rounded-md border border-[#D6E5F3]
    bg-white px-3 py-3
    text-[18px] text-slate-800 outline-none
    focus:border-teal-500 focus:ring-2
    focus:ring-teal-100 disabled:bg-slate-100
`;

const TABLE_WRAPPER_STYLE = `
    overflow-x-auto rounded-md
    border border-[#D6E5F3] bg-white
`;

const TABLE_STYLE = `
    w-full min-w-[760px]
    border-collapse bg-white text-left
`;

const TABLE_HEADER_STYLE = `
    bg-[#F4FAFC] border-b border-[#D6E5F3]
`;

const TABLE_ROW_STYLE = `
    bg-white border-b border-[#D6E5F3]
    last:border-b-0 text-[18px]
`;


// ======================================================
// PILLAR COLORS
// ======================================================

const PILLAR_COLORS: Record<string, string> = {
    Learn: "bg-violet-100 text-violet-700",

    Competency: "bg-blue-100 text-blue-700",

    Immersive: "bg-teal-100 text-teal-700",

    Assurance: "bg-amber-100 text-amber-800",

    Intelligence: "bg-pink-100 text-pink-700",
};


// ======================================================
// STATIC EARNING RULES
// ======================================================

const STATIC_EARNING_RULES: StaticEarningRule[] = [
    {
        id: 1,
        pillar: "Learn",
        activity: "Complete an e-learning module",
        miles: 10,
        rule: "5 more if done before the due date",
    },
    {
        id: 2,
        pillar: "Learn",
        activity: "Seven-day learning streak",
        miles: 25,
        rule: "Once a week",
    },
    {
        id: 3,
        pillar: "Competency",
        activity: "Pass an assessment first time",
        miles: 25,
        rule: "Once per assessment",
    },
    {
        id: 4,
        pillar: "Competency",
        activity: "Pass an assessment on a retake",
        miles: 10,
        rule: "Once per assessment",
    },
    {
        id: 5,
        pillar: "Competency",
        activity: "Competency signed off by an assessor",
        miles: 40,
        rule: "Counts once per competency",
    },
    {
        id: 6,
        pillar: "Immersive",
        activity:
            "Finish a VR, bridge or engine-room simulator scenario",
        miles: 20,
        rule: "15 more for a score of 80% or above",
    },
    {
        id: 7,
        pillar: "Immersive",
        activity: "Incident-linked training within 14 days",
        miles: 30,
        rule: "Double miles while the incident is open",
    },
    {
        id: 8,
        pillar: "Assurance",
        activity: "Take part in a drill on board",
        miles: 15,
        rule: "Logged by the Master",
    },
    {
        id: 9,
        pillar: "Assurance",
        activity: "Report a near miss",
        miles: 10,
        rule: "For reporting, never for the outcome",
    },
    {
        id: 10,
        pillar: "Assurance",
        activity: "Vessel passes an audit with no findings",
        miles: 50,
        rule: "Shared by the crew on board",
    },
    {
        id: 11,
        pillar: "Intelligence",
        activity: "Complete a recommended next action",
        miles: 20,
        rule: "Assigned by the risk model",
    },
    {
        id: 12,
        pillar: "Intelligence",
        activity: "Weekly fatigue and wellbeing self-check",
        miles: 5,
        rule: "Answers stay private, only completion counts",
    },
];


// ======================================================
// FIVE TIERS
// ======================================================

const TIERS = [
    {
        id: 1,
        name: "The Explorer",
        subtitle: "The Curious Mind",
        min: 0,
        max: 500,
        color: "bg-[#D4E5DA] text-[#205E50]",
        deck: "Ship familiarisation and safety induction",
        engine: "Engine-room familiarisation and PPE",
        perks: "Welcome badge, weekly challenges unlocked",
    },
    {
        id: 2,
        name: "The Navigator of Knowledge",
        subtitle: "Developing knowledge",
        min: 500,
        max: 1500,
        color: "bg-[#FCE9C1] text-[#795800]",
        deck: "Passage planning and ECDIS basics",
        engine: "Watchkeeping routines and machinery basics",
        perks: "Redeem rewards, name on the ship leaderboard",
    },
    {
        id: 3,
        name: "The Specialist",
        subtitle: "Operations expertise",
        min: 1500,
        max: 3000,
        color: "bg-[#D5E7E5] text-[#245E63]",
        deck: "Cargo operations module set",
        engine: "Fuel, lube oil and purifier systems",
        perks: "Priority on bridge and engine-room simulators",
    },
    {
        id: 4,
        name: "The Expert",
        subtitle: "Troubleshooter and firefighter",
        min: 3000,
        max: 5000,
        color: "bg-[#F8DDCF] text-[#984D32]",
        deck: "Bridge resource management simulator",
        engine: "Engine-room resource management simulator",
        perks: "Double-miles weekends, assessor nomination",
    },
    {
        id: 5,
        name: "The Master Commander",
        subtitle: "With a curious mind",
        min: 5000,
        max: null,
        color: "bg-[#E3DBE9] text-[#685079]",
        deck: "Command and emergency leadership",
        engine: "Chief Engineer plant management",
        perks: "Mentor role, company recognition",
    },
];


// ======================================================
// SIX WAYS TO LIFT ENGAGEMENT
// ======================================================

const ENGAGEMENT_STRATEGIES = [
    {
        title: "Short modules that work offline",
        description:
            "Ten-minute lessons that download in port and sync when the ship is back online.",
        improve: "On-time completion",
    },
    {
        title: "Streaks and weekly ship challenges",
        description:
            "A small weekly goal for each ship, with bonus miles for the whole crew.",
        improve: "Weekly active learners",
    },
    {
        title: "Ship against ship",
        description:
            "Compare vessels to encourage teamwork and collective improvement.",
        improve: "Vessels above target",
    },
    {
        title: "Reminders at the right moment",
        description:
            "Sent before a certificate or course falls due, and at crew change.",
        improve: "Overdue training",
    },
    {
        title: "Training after an incident",
        description:
            "Assign matching 3D or VR modules to similar ships, with proposed double miles for 14 days.",
        improve: "Repeat incidents",
    },
    {
        title: "Recognition from the Master",
        description:
            "A ship of the month and messages of thanks, worth bonus miles.",
        improve: "Assessment pass rate",
    },
];


// ======================================================
// FORMATTING UTILITIES
// ======================================================

const formatNumber = (
    value: number | string | null | undefined,
    decimals = 0
): string => {

    if (value == null || value === "") {
        return "—";
    }

    const number = Number(value);

    if (!Number.isFinite(number)) {
        return "—";
    }

    return number.toLocaleString("en-US", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: Math.max(decimals, 2),
    });
};

const formatMiles = (
    value: number | string | null | undefined
): string => {

    return formatNumber(value, 2);
};

const formatSignedMiles = (
    value: number | string | null | undefined
): string => {

    if (
        value == null ||
        value === "" ||
        !Number.isFinite(Number(value))
    ) {
        return "—";
    }

    const number = Number(value);

    return `${number > 0 ? "+" : ""}${formatMiles(number)}`;
};

const formatPercentage = (
    value: number | null | undefined
): string => {

    if (
        value == null ||
        !Number.isFinite(Number(value))
    ) {
        return "—";
    }

    return `${Math.round(Number(value))}%`;
};

const formatTierRange = (
    min: number,
    max: number | null
): string => {

    if (max === null) {
        return `${formatNumber(min)} miles and up`;
    }

    return `${formatNumber(min)} to <${formatNumber(max)} miles`;
};

const getErrorMessage = (
    error: unknown,
    fallback: string
): string => {

    return error instanceof Error
        ? error.message
        : fallback;
};


// ======================================================
// REUSABLE RESOURCE HOOK
// ======================================================

function useResource<T>(
    key: string,
    loader: (signal: AbortSignal) => Promise<T>,
    enabled = true
): ResourceState<T> {

    const [state, setState] =
        useState<ResourceState<T>>({
            key: "",
            data: null,
            status: "idle",
        });

    useEffect(() => {

        if (!enabled) {
            return;
        }

        const controller = new AbortController();

        setState({
            key,
            data: null,
            status: "loading",
        });

        const loadData = async () => {

            try {

                const data = await loader(
                    controller.signal
                );

                if (!controller.signal.aborted) {

                    setState({
                        key,
                        data,
                        status: "success",
                    });
                }

            } catch (error) {

                if (!controller.signal.aborted) {

                    console.error(
                        "SeaMiles resource error:",
                        error
                    );

                    setState({
                        key,
                        data: null,
                        status: "error",
                        error: getErrorMessage(
                            error,
                            "Failed to fetch information"
                        ),
                    });
                }
            }
        };

        void loadData();

        return () => {
            controller.abort();
        };

    }, [key, loader, enabled]);

    if (!enabled) {

        return {
            key,
            data: null,
            status: "idle",
        };
    }

    if (state.key !== key) {

        return {
            key,
            data: null,
            status: "loading",
        };
    }

    return state;
}


// ======================================================
// REUSABLE CARD
// ======================================================

const Card = ({
    children,
    className = "",
}: {
    children: ReactNode;
    className?: string;
}) => (

    <section
        className={`
            rounded-lg border border-[#D6E5F3]
            bg-[#F4FAFC] p-5 sm:p-6 text-[18px]
            ${className}
        `}
    >
        {children}
    </section>
);


// ======================================================
// SECTION HEADING
// ======================================================

const SectionHeading = ({
    title,
    children,
}: {
    title: string;
    children?: ReactNode;
}) => (

    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

        <h2 className="text-[22px] font-semibold leading-snug text-slate-900">
            {title}
        </h2>

        {children}

    </div>
);


// ======================================================
// PROPOSED LABEL
// ======================================================

const ProposedLabel = () => (

    <span className="
        rounded border border-[#D6E5F3]
        bg-[#E4EFFA] px-2.5 py-1
        text-[16px] font-medium text-slate-600
    ">
        Proposed
    </span>
);


// ======================================================
// PILLAR BADGE
// ======================================================

const PillarBadge = ({
    pillar,
}: {
    pillar: string;
}) => (

    <span
        className={`
            inline-flex rounded-full px-3 py-1
            text-[16px] font-semibold
            ${
                PILLAR_COLORS[pillar] ||
                "bg-slate-100 text-slate-700"
            }
        `}
    >
        {pillar}
    </span>
);


// ======================================================
// INFORMATION SOURCE BADGE
// ======================================================

const InformationSourceBadge = ({
    source,
}: {
    source: SeaMilesInformation["source"];
}) => {

    const styles = {
        GLOBAL: "bg-slate-100 text-slate-600",
        COMPANY: "bg-teal-100 text-teal-700",
        COMPANY_OVERRIDE: "bg-blue-100 text-blue-700",
    };

    const labels = {
        GLOBAL: "General",
        COMPANY: "Company specific",
        COMPANY_OVERRIDE: "Company override",
    };

    return (

        <span
            className={`
                mt-2 inline-flex rounded px-2 py-1
                text-[13px] font-medium
                ${styles[source]}
            `}
        >
            {labels[source]}
        </span>
    );
};


// ======================================================
// TAB BUTTON
// ======================================================

const TabButton = ({
    active,
    children,
    onClick,
}: {
    active: boolean;
    children: ReactNode;
    onClick: () => void;
}) => (

    <button
        type="button"
        onClick={onClick}
        aria-pressed={active}
        className={`
            rounded-md border px-4 py-2.5
            text-[16px] sm:text-[18px]
            font-medium transition-colors
            ${
                active
                    ? "border-teal-300 bg-teal-50 text-teal-900"
                    : "border-[#D6E5F3] bg-white text-slate-600 hover:bg-blue-50"
            }
        `}
    >
        {children}
    </button>
);


// ======================================================
// MESSAGE
// ======================================================

const Message = ({
    children,
}: {
    children: ReactNode;
}) => (

    <div className="
        rounded-md border border-[#D6E5F3]
        bg-white px-4 py-6 text-center
        text-[18px] text-slate-600
    ">
        {children}
    </div>
);


// ======================================================
// SUCCESS / ERROR MESSAGE
// ======================================================

const StatusMessage = ({
    message,
    type,
}: {
    message: string;
    type: "success" | "error";
}) => {

    if (!message) {
        return null;
    }

    return (

        <div
            role={type === "error" ? "alert" : "status"}
            className={`
                mb-4 rounded-md border px-4 py-3
                text-[16px]
                ${
                    type === "success"
                        ? "border-green-200 bg-green-50 text-green-700"
                        : "border-red-200 bg-red-50 text-red-700"
                }
            `}
        >
            {message}
        </div>
    );
};


// ======================================================
// ICONS
// ======================================================

const EditIcon = () => (

    <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-4 w-4"
        aria-hidden="true"
    >
        <path d="m16 3 5 5" />
        <path d="M4 20l5-1 12-12-5-5L4 14z" />
    </svg>
);

const DeleteIcon = () => (

    <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-4 w-4"
        aria-hidden="true"
    >
        <path d="M3 6h18" />
        <path d="M9 6V3h6v3" />
        <path d="M5 6l1 15h12l1-15" />
        <path d="M10 10v7M14 10v7" />
    </svg>
);


// ======================================================
// KPI ITEM
// ======================================================

const KPI = ({
    label,
    value,
    description,
    color,
}: {
    label: string;
    value: string;
    description: string;
    color: string;
}) => (

    <div className="min-w-0">

        <p className="text-[18px] font-medium text-slate-700">
            {label}
        </p>

        <div
            className={`
                mt-2 text-[38px] font-semibold
                tracking-tight leading-tight tabular-nums
                ${color}
            `}
        >
            {value}
        </div>

        <p className="mt-2 text-[16px] leading-relaxed text-slate-500">
            {description}
        </p>

    </div>
);


// ======================================================
// LEADERBOARD DATA TRANSFORMATION
// ======================================================

const getLeaderboardRows = (
    fleet: SeaMilesFleet | null,
    type: LeaderboardType
): LeaderboardRow[] => {

    if (!fleet?.leaderboards) {
        return [];
    }

    if (type === "ships") {

        return (fleet.leaderboards.ships ?? [])
            .map((row) => ({
                id: String(row.ship_id),
                rank: Number(row.rank),
                name: row.ship_name || "Unnamed vessel",

                description:
                    row.crew_count != null
                        ? `${formatNumber(row.crew_count)} people`
                        : row.company_name || "",

                miles: Number(
                    row.total_seamiles_earned
                ),
            }))
            .sort((a, b) => a.rank - b.rank)
            .slice(0, 10);
    }

    if (type === "companies") {

        return (fleet.leaderboards.companies ?? [])
            .map((row, index) => ({
                id: String(
                    row.company_id ??
                    `unassigned-${index}`
                ),

                rank: Number(row.rank),

                name:
                    row.company_name ||
                    "Unassigned company",

                description:
                    row.crew_count != null
                        ? `${formatNumber(row.crew_count)} people`
                        : "",

                miles: Number(
                    row.total_seamiles_earned
                ),
            }))
            .sort((a, b) => a.rank - b.rank)
            .slice(0, 10);
    }

    return (fleet.leaderboards.crew ?? [])
        .map((row) => ({
            id: String(row.user_id),
            rank: Number(row.rank),

            name:
                row.full_name ||
                `Crew #${row.user_id}`,

            description: [
                row.crew_rank,
                row.ship_name || row.company_name,
            ]
                .filter(Boolean)
                .join(", "),

            miles: Number(
                row.total_seamiles_earned
            ),
        }))
        .sort((a, b) => a.rank - b.rank)
        .slice(0, 10);
};


// ======================================================
// LEADERBOARD COMPONENT
// ======================================================

const Leaderboard = ({
    fleet,
    status,
}: {
    fleet: SeaMilesFleet | null;
    status: ResourceStatus;
}) => {

    const [type, setType] =
        useState<LeaderboardType>("ships");

    const rows = getLeaderboardRows(fleet, type);

    const maxMiles = Math.max(
        0,
        ...rows
            .map((row) => row.miles)
            .filter(Number.isFinite)
    );

    return (

        <Card>

            <SectionHeading title="Leaderboard">

                <div className="flex flex-wrap items-center gap-2">

                    <TabButton
                        active={type === "ships"}
                        onClick={() => setType("ships")}
                    >
                        Ships
                    </TabButton>

                    <TabButton
                        active={type === "companies"}
                        onClick={() => setType("companies")}
                    >
                        Companies
                    </TabButton>

                    <TabButton
                        active={type === "crew"}
                        onClick={() => setType("crew")}
                    >
                        People
                    </TabButton>

                </div>

            </SectionHeading>

            <p className="mb-5 text-[16px] text-slate-600">
                Ranked by lifetime SeaMiles earned
            </p>

            {status === "loading" ? (

                <Message>
                    Loading leaderboard...
                </Message>

            ) : status !== "success" ||
                !fleet?.leaderboards ? (

                <Message>
                    Leaderboard information unavailable.
                </Message>

            ) : rows.length === 0 ? (

                <Message>
                    No SeaMiles earnings recorded for
                    the selected filters.
                </Message>

            ) : (

                <div className="
                    overflow-hidden rounded-md
                    border border-[#D6E5F3] bg-white
                    divide-y divide-[#D6E5F3]
                ">

                    {rows.map((row) => {

                        const width =
                            maxMiles > 0 &&
                            Number.isFinite(row.miles)
                                ? Math.min(
                                    100,
                                    Math.max(
                                        0,
                                        (row.miles / maxMiles) * 100
                                    )
                                )
                                : 0;

                        return (

                            <div
                                key={`${type}-${row.id}`}
                                className="
                                    grid
                                    grid-cols-[24px_minmax(0,1fr)_auto]
                                    sm:grid-cols-[24px_minmax(0,1.2fr)_minmax(60px,1fr)_auto]
                                    items-center gap-x-3 gap-y-2
                                    bg-white px-4 py-3
                                "
                            >

                                <span className="text-[18px] text-slate-500">
                                    {row.rank}
                                </span>

                                <div className="min-w-0">

                                    <p className="break-words text-[18px] font-medium text-slate-800">
                                        {row.name}
                                    </p>

                                    {row.description && (

                                        <p className="text-[16px] leading-relaxed text-slate-500">
                                            {row.description}
                                        </p>

                                    )}

                                </div>

                                <div
                                    aria-hidden="true"
                                    className="
                                        col-start-2 col-end-4 row-start-2
                                        sm:col-start-3 sm:col-end-4 sm:row-start-1
                                        h-2.5 overflow-hidden rounded-sm
                                        bg-[#DDE8F2]
                                    "
                                >

                                    <div
                                        className="h-full rounded-sm bg-[#30766F] transition-all duration-500"
                                        style={{
                                            width: `${width}%`,
                                        }}
                                    />

                                </div>

                                <div className="
                                    col-start-3 row-start-1
                                    sm:col-start-4 text-right
                                    text-[18px] font-semibold
                                    tabular-nums text-slate-800
                                ">
                                    {formatNumber(row.miles)}
                                </div>

                            </div>
                        );
                    })}

                </div>
            )}

        </Card>
    );
};


// ======================================================
// FIVE TIERS COMPONENT
// ======================================================

const FiveTiers = ({
    fleet,
    status,
}: {
    fleet: SeaMilesFleet | null;
    status: ResourceStatus;
}) => {

    const [track, setTrack] =
        useState<Track>("deck");

    return (

        <Card>

            <SectionHeading title="Five tiers">

                <div className="flex flex-wrap items-center gap-2">

                    <TabButton
                        active={track === "deck"}
                        onClick={() => setTrack("deck")}
                    >
                        Deck track
                    </TabButton>

                    <TabButton
                        active={track === "engine"}
                        onClick={() => setTrack("engine")}
                    >
                        Engine track
                    </TabButton>

                </div>

            </SectionHeading>

            <div className="
                grid grid-cols-1 sm:grid-cols-2
                lg:grid-cols-3 xl:grid-cols-5 gap-5
            ">

                {TIERS.map((tier) => {

                    const distribution =
                        fleet?.tier_distribution?.find(
                            (row) =>
                                Number(row.tier_id) === tier.id
                        );

                    const count =
                        distribution?.crew_count ?? null;

                    const min =
                        distribution?.min_seamiles != null
                            ? Number(distribution.min_seamiles)
                            : tier.min;

                    const max = distribution
                        ? distribution.max_seamiles_exclusive == null
                            ? null
                            : Number(
                                distribution.max_seamiles_exclusive
                            )
                        : tier.max;

                    return (

                        <article
                            key={tier.id}
                            className="min-w-0"
                        >

                            <div
                                className={`
                                    min-h-[130px] rounded
                                    px-3.5 py-3
                                    ${tier.color}
                                `}
                            >

                                <p className="text-[16px] font-medium leading-relaxed">
                                    Tier {tier.id},{" "}
                                    {formatTierRange(min, max)}
                                </p>

                                <p className="mt-1 text-[32px] font-semibold tabular-nums">
                                    {status === "loading"
                                        ? "..."
                                        : formatNumber(count)}
                                </p>

                                <p className="mt-0.5 text-[16px]">
                                    people today
                                </p>

                            </div>

                            <div className="space-y-3 pt-4">

                                <div>

                                    <h3 className="text-[18px] font-semibold leading-relaxed text-slate-900">
                                        {tier.name}
                                    </h3>

                                    <p className="mt-1 text-[18px] text-slate-600">
                                        {tier.subtitle}
                                    </p>

                                </div>

                                <div>

                                    <p className="text-[16px] font-semibold text-slate-900">
                                        To unlock
                                    </p>

                                    <p className="mt-1 text-[18px] leading-relaxed text-slate-600">
                                        {track === "deck"
                                            ? tier.deck
                                            : tier.engine}
                                    </p>

                                </div>

                                <div>

                                    <p className="text-[16px] font-semibold text-slate-900">
                                        Perks
                                    </p>

                                    <p className="mt-1 text-[18px] leading-relaxed text-slate-600">
                                        {tier.perks}
                                    </p>

                                </div>

                            </div>

                        </article>
                    );
                })}

            </div>

            <p className="
                mt-6 border-t border-[#D6E5F3]
                pt-4 text-[16px] leading-relaxed
                text-slate-500
            ">
                Tiers are calculated using lifetime SeaMiles earned.
                Deck and engine tracks share the same thresholds and
                crew counts. Achievement requirements and perks
                are proposed and are not automatically activated.
            </p>

        </Card>
    );
};


// ======================================================
// EARNING RULES PROPS
// ======================================================

interface EarningRulesProps {

    companyId: string;

    refreshCount: number;

    isSuperAdmin: boolean;

    roleId: number;

    resultsState: ResourceState<SeaMilesResult[]>;
}


// ======================================================
// HOW CREW EARN SEAMILES
// ======================================================

const EarningRules = ({
    companyId,
    refreshCount,
    isSuperAdmin,
    roleId,
    resultsState,
}: EarningRulesProps) => {

    const [editingEvent, setEditingEvent] =
        useState<SeaMilesEventType | null>(null);

    const [editedMiles, setEditedMiles] =
        useState("");

    const [isSaving, setIsSaving] =
        useState(false);

    const [saveError, setSaveError] =
        useState("");

    const [successMessage, setSuccessMessage] =
        useState("");

    const [reloadCount, setReloadCount] =
        useState(0);


    // ==================================================
    // FETCH DYNAMIC RULES
    // ==================================================

    const loadRules = useCallback(
        (signal: AbortSignal) =>

            getSeaMilesRules(
                companyId || null,
                signal
            ),

        [companyId]
    );

    const rulesState =
        useResource<SeaMilesRulesData>(
            `rules:${companyId}:${refreshCount}:${reloadCount}`,
            loadRules
        );

    const rulesResponse = rulesState.data;

    const rules = rulesResponse?.data ?? [];


    // ==================================================
    // EDIT PERMISSIONS
    // ==================================================

    const isGlobalRule =
        isSuperAdmin &&
        !companyId &&
        rulesResponse?.company_id === null;

    const canEdit = Boolean(
        rulesResponse?.can_edit &&
        (
            isGlobalRule ||
            (
                rulesResponse.company_id &&
                (
                    !isSuperAdmin ||
                    rulesResponse.company_id.toLowerCase() ===
                    companyId.toLowerCase()
                )
            )
        )
    );

    const columnCount = canEdit ? 6 : 5;


    // ==================================================
    // LIVE RESULTS SCOPE
    // ==================================================

    const resultsScope =
        roleId === 1
            ? "All users within the selected company and vessel filters"
            : roleId === 2
                ? "Crew members in your company within the selected filters"
                : "Your personal activities";


    // ==================================================
    // GET LIVE RESULTS
    // ==================================================

    const getResultValue = (
        eventType: SeaMilesEventType
    ): string => {

        if (resultsState.status === "loading") {
            return "...";
        }

        if (resultsState.status !== "success") {
            return "—";
        }

        const result = resultsState.data?.find(
            (row) =>
                row.event_type === eventType
        );

        return formatNumber(
            result?.results_so_far
        );
    };


    // ==================================================
    // START EDITING
    // ==================================================

    const handleEdit = (
        rule: SeaMilesRule
    ) => {

        if (
            !canEdit ||
            isSaving ||
            editingEvent !== null
        ) {
            return;
        }

        setEditingEvent(rule.event_type);

        setEditedMiles(
            String(rule.seamiles)
        );

        setSaveError("");
        setSuccessMessage("");
    };


    // ==================================================
    // CANCEL EDITING
    // ==================================================

    const handleCancel = () => {

        if (isSaving) {
            return;
        }

        setEditingEvent(null);
        setEditedMiles("");
        setSaveError("");
    };


    // ==================================================
    // SAVE EARNING RULE
    // ==================================================

    const handleSave = async (
        rule: SeaMilesRule
    ) => {

        if (
            !canEdit ||
            !rulesResponse ||
            isSaving ||
            editingEvent !== rule.event_type
        ) {
            return;
        }

        const targetCompanyId =
            rulesResponse.company_id;

        if (
            targetCompanyId === null &&
            !isGlobalRule
        ) {
            setSaveError(
                "Only Super Admin can update general earning rules."
            );

            return;
        }

        setSaveError("");
        setSuccessMessage("");

        const trimmedValue =
            editedMiles.trim();

        if (
            !/^-?\d{1,8}(\.\d{1,2})?$/.test(
                trimmedValue
            )
        ) {
            setSaveError(
                "Enter a valid SeaMiles amount with up to two decimal places."
            );

            return;
        }

        const amount = Number(trimmedValue);

        if (
            !Number.isFinite(amount) ||
            Math.abs(amount) > 99999999.99
        ) {
            setSaveError(
                "The SeaMiles amount is invalid."
            );

            return;
        }

        if (
            rule.event_type === "AI_USED" &&
            amount >= 0
        ) {
            setSaveError(
                "AI chatbot usage must have a negative SeaMiles value."
            );

            return;
        }

        if (
            rule.event_type !== "AI_USED" &&
            amount <= 0
        ) {
            setSaveError(
                "Earning activities must have a positive SeaMiles value."
            );

            return;
        }

        try {

            setIsSaving(true);

            await updateSeaMilesRule(
                rule.event_type,
                amount,
                targetCompanyId
            );

            setEditingEvent(null);
            setEditedMiles("");

            setSuccessMessage(
                isGlobalRule
                    ? "General SeaMiles rule updated successfully."
                    : "Company SeaMiles rule updated successfully."
            );

            setReloadCount(
                (previous) => previous + 1
            );

        } catch (error) {

            setSaveError(
                getErrorMessage(
                    error,
                    "Failed to update SeaMiles rule."
                )
            );

        } finally {

            setIsSaving(false);
        }
    };


    // ==================================================
    // RETRY
    // ==================================================

    const handleRetry = () => {

        setSaveError("");
        setSuccessMessage("");
        setEditingEvent(null);
        setEditedMiles("");

        setReloadCount(
            (previous) => previous + 1
        );
    };


    // ==================================================
    // EARNING RULES UI
    // ==================================================

    return (

        <Card>

            <SectionHeading title="How crew earn SeaMiles (SM)">

                {canEdit && (

                    <span
                        className={`
                            rounded-md border px-3 py-1.5
                            text-[16px] font-medium
                            ${
                                isGlobalRule
                                    ? "border-blue-200 bg-blue-100 text-blue-700"
                                    : "border-teal-200 bg-teal-50 text-teal-700"
                            }
                        `}
                    >
                        {isGlobalRule
                            ? "General default rules"
                            : "Company-specific rules"}
                    </span>

                )}

            </SectionHeading>


            {/* RESULTS SCOPE */}

            <div className="
                mb-4 rounded-md border border-[#D6E5F3]
                bg-white px-4 py-3
                text-[16px] text-slate-600
            ">

                <span className="font-semibold text-slate-800">
                    Results scope:{" "}
                </span>

                {resultsScope}

            </div>


            {/* CONFIGURATION SCOPE */}

            {canEdit && (

                <div className="
                    mb-5 rounded-md border border-[#D6E5F3]
                    bg-white px-4 py-3
                    text-[16px] leading-relaxed text-slate-700
                ">

                    {isGlobalRule
                        ? "Changes apply to all companies without company-specific overrides. Historical SeaMiles remain unchanged."
                        : "Changes apply only to this company and override general values for future transactions."}

                </div>

            )}


            <StatusMessage
                type="success"
                message={successMessage}
            />

            <StatusMessage
                type="error"
                message={saveError}
            />

            {resultsState.status === "error" && (

                <StatusMessage
                    type="error"
                    message="Live result counts are temporarily unavailable. Refresh the page to try again."
                />

            )}


            {/* COMBINED TABLE */}

            <div className={TABLE_WRAPPER_STYLE}>

                <table className="
                    w-full min-w-[1050px]
                    border-collapse bg-white text-left
                ">

                    <thead className={TABLE_HEADER_STYLE}>

                        <tr className="text-[16px] font-semibold text-slate-700">

                            <th className="px-4 py-4">
                                Pillar
                            </th>

                            <th className="px-4 py-4">
                                Activity
                            </th>

                            <th className="px-4 py-4 text-center">
                                Miles
                            </th>

                            <th className="px-4 py-4">
                                Rule
                            </th>

                            <th className="px-4 py-4 text-right">
                                Results so far
                            </th>

                            {canEdit && (

                                <th className="px-4 py-4 text-right">
                                    Action
                                </th>

                            )}

                        </tr>

                    </thead>

                    <tbody>


                        {/* LOADING */}

                        {rulesState.status === "loading" && (

                            <tr className={TABLE_ROW_STYLE}>

                                <td
                                    colSpan={columnCount}
                                    className="px-4 py-6 text-center text-slate-500"
                                >
                                    Loading SeaMiles rules...
                                </td>

                            </tr>

                        )}


                        {/* ERROR */}

                        {rulesState.status === "error" && (

                            <tr className={TABLE_ROW_STYLE}>

                                <td
                                    colSpan={columnCount}
                                    className="px-4 py-6 text-center"
                                >

                                    <p className="mb-3 text-slate-600">
                                        Unable to load active SeaMiles rules.
                                    </p>

                                    <button
                                        type="button"
                                        onClick={handleRetry}
                                        className={BUTTON_STYLE}
                                    >
                                        Retry
                                    </button>

                                </td>

                            </tr>

                        )}


                        {rulesState.status === "success" &&
                            rules.length === 0 && (

                            <tr className={TABLE_ROW_STYLE}>

                                <td
                                    colSpan={columnCount}
                                    className="px-4 py-6 text-center text-slate-500"
                                >
                                    No active SeaMiles rules configured.
                                </td>

                            </tr>
                        )}


                        {/* FOUR ACTIVE DYNAMIC RULES */}

                        {rules.map((rule) => {

                            const isEditing =
                                editingEvent === rule.event_type;

                            return (

                                <tr
                                    key={rule.event_type}
                                    className={TABLE_ROW_STYLE}
                                >

                                    <td className="px-4 py-5">

                                        <PillarBadge
                                            pillar={rule.pillar}
                                        />

                                    </td>

                                    <td className="
                                        px-4 py-5 font-medium
                                        leading-relaxed text-slate-800
                                    ">

                                        {rule.activity}

                                        {canEdit && (

                                            <div className="mt-1">

                                                <span
                                                    className={`
                                                        inline-flex rounded px-2 py-0.5
                                                        text-[12px] font-medium
                                                        ${
                                                            rule.source === "COMPANY"
                                                                ? "bg-teal-100 text-teal-700"
                                                                : "bg-slate-100 text-slate-500"
                                                        }
                                                    `}
                                                >
                                                    {rule.source === "COMPANY"
                                                        ? "Company override"
                                                        : "General default"}
                                                </span>

                                            </div>

                                        )}

                                    </td>


                                    {/* MILES */}

                                    <td className="px-4 py-5 text-center">

                                        {isEditing ? (

                                            <input
                                                type="number"
                                                step="0.01"
                                                value={editedMiles}
                                                onChange={(event) =>
                                                    setEditedMiles(
                                                        event.target.value
                                                    )
                                                }
                                                aria-label={`${rule.activity} SeaMiles`}
                                                disabled={isSaving}
                                                className="
                                                    w-28 rounded-md border border-teal-300
                                                    bg-white px-3 py-2 text-center
                                                    text-[18px] outline-none
                                                    focus:ring-2 focus:ring-teal-100
                                                "
                                            />

                                        ) : (

                                            <span
                                                className={`
                                                    font-semibold tabular-nums
                                                    ${
                                                        Number(rule.seamiles) < 0
                                                            ? "text-red-600"
                                                            : "text-teal-700"
                                                    }
                                                `}
                                            >
                                                {formatSignedMiles(
                                                    rule.seamiles
                                                )}
                                            </span>

                                        )}

                                    </td>


                                    <td className="
                                        px-4 py-5 leading-relaxed
                                        text-slate-600
                                    ">
                                        {rule.rule}
                                    </td>


                                    {/* REAL RESULTS FROM DATABASE */}

                                    <td className="
                                        px-4 py-5 text-right
                                        font-semibold tabular-nums
                                        text-slate-800
                                    ">

                                        {getResultValue(
                                            rule.event_type
                                        )}

                                    </td>


                                    {/* EDIT ACTION */}

                                    {canEdit && (

                                        <td className="px-4 py-5 text-right">

                                            {isEditing ? (

                                                <div className="
                                                    flex flex-wrap
                                                    justify-end gap-2
                                                ">

                                                    <button
                                                        type="button"
                                                        disabled={isSaving}
                                                        onClick={() =>
                                                            void handleSave(rule)
                                                        }
                                                        className={PRIMARY_BUTTON_STYLE}
                                                    >
                                                        {isSaving
                                                            ? "Saving..."
                                                            : "Save"}
                                                    </button>

                                                    <button
                                                        type="button"
                                                        disabled={isSaving}
                                                        onClick={handleCancel}
                                                        className={BUTTON_STYLE}
                                                    >
                                                        Cancel
                                                    </button>

                                                </div>

                                            ) : (

                                                <button
                                                    type="button"
                                                    disabled={
                                                        isSaving ||
                                                        editingEvent !== null
                                                    }
                                                    onClick={() =>
                                                        handleEdit(rule)
                                                    }
                                                    className={EDIT_BUTTON_STYLE}
                                                >

                                                    <EditIcon />

                                                    Edit

                                                </button>

                                            )}

                                        </td>

                                    )}

                                </tr>
                            );
                        })}


                        {/* TWELVE STATIC PROPOSED RULES */}

                        {STATIC_EARNING_RULES.map((rule) => (

                            <tr
                                key={`static-${rule.id}`}
                                className={TABLE_ROW_STYLE}
                            >

                                <td className="px-4 py-5">

                                    <PillarBadge
                                        pillar={rule.pillar}
                                    />

                                </td>

                                <td className="
                                    px-4 py-5 font-medium
                                    leading-relaxed text-slate-800
                                ">

                                    {rule.activity}

                                    <div className="mt-1">

                                        <span className="
                                            inline-flex rounded
                                            border border-[#D6E5F3]
                                            bg-[#F4FAFC] px-2 py-0.5
                                            text-[12px] font-medium
                                            text-slate-500
                                        ">
                                            Proposed
                                        </span>

                                    </div>

                                </td>

                                <td className="px-4 py-5 text-center">

                                    <span className="font-semibold tabular-nums text-teal-700">

                                        +{formatNumber(rule.miles)}

                                    </span>

                                </td>

                                <td className="
                                    px-4 py-5 leading-relaxed
                                    text-slate-600
                                ">
                                    {rule.rule}
                                </td>

                                <td className="
                                    px-4 py-5 text-right
                                    text-[16px] text-slate-500
                                ">
                                    Not recorded yet
                                </td>

                                {canEdit && (

                                    <td className="
                                        px-4 py-5 text-right
                                        text-[14px] text-slate-500
                                    ">
                                        Read only
                                    </td>

                                )}

                            </tr>

                        ))}

                    </tbody>

                </table>

            </div>

            <p className="
                mt-4 text-[16px]
                leading-relaxed text-slate-500
            ">
                Results for active activities are calculated from
                the SeaMiles ledger.{" "}

                {roleId === 1 || roleId === 2
                    ? "Company and vessel filters apply to the results."
                    : "Only your own recorded activities are counted."}

                {" "}Proposed activities are read-only and are not
                currently applied to SeaMiles transactions.
            </p>

        </Card>
    );
};


// ======================================================
// INFORMATION MODAL PROPS
// ======================================================

interface InformationModalProps {

    modal: InformationModalState;

    scopeCompanyId: string | null;

    onClose: () => void;

    onSuccess: (message: string) => void;
}


// ======================================================
// ADD / EDIT / DELETE INFORMATION MODAL
// ======================================================

const InformationModal = ({
    modal,
    scopeCompanyId,
    onClose,
    onSuccess,
}: InformationModalProps) => {

    const dialogRef =
        useRef<HTMLDialogElement>(null);

    const [title, setTitle] = useState(
        modal.mode === "add"
            ? ""
            : modal.record.title
    );

    const [description, setDescription] =
        useState(
            modal.mode === "add"
                ? ""
                : modal.record.description
        );

    const [isSaving, setIsSaving] =
        useState(false);

    const [error, setError] =
        useState("");

    const section =
        modal.mode === "add"
            ? modal.section
            : modal.record.section;

    const sectionName =
        section === "REWARDS"
            ? "reward"
            : "limit";

    const isDelete =
        modal.mode === "delete";

    const isInherited =
        modal.mode !== "add" &&
        modal.record.source === "GLOBAL" &&
        Boolean(scopeCompanyId);

    const scopeLabel =
        scopeCompanyId === null
            ? "General information"
            : "Company-specific information";


    // ==================================================
    // OPEN MODAL
    // ==================================================

    useEffect(() => {

        const dialog = dialogRef.current;

        if (dialog && !dialog.open) {
            dialog.showModal();
        }

        return () => {

            if (dialog?.open) {
                dialog.close();
            }
        };

    }, []);


    // ==================================================
    // HANDLE SUBMIT
    // ==================================================

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {

        event.preventDefault();

        if (isSaving) {
            return;
        }

        setError("");

        if (!isDelete) {

            if (!title.trim()) {

                setError("Title is required.");

                return;
            }

            if (title.trim().length > 255) {

                setError(
                    "Title cannot exceed 255 characters."
                );

                return;
            }

            if (!description.trim()) {

                setError("Description is required.");

                return;
            }

            if (description.trim().length > 5000) {

                setError(
                    "Description cannot exceed 5000 characters."
                );

                return;
            }
        }

        try {

            setIsSaving(true);

            const label =
                sectionName === "reward"
                    ? "Reward"
                    : "Limit";

            if (modal.mode === "add") {

                await createSeaMilesInformation(
                    {
                        section: modal.section,
                        title: title.trim(),
                        description: description.trim(),
                    },
                    scopeCompanyId
                );

                onSuccess(
                    `${label} added successfully.`
                );

            } else if (modal.mode === "edit") {

                await updateSeaMilesInformation(
                    modal.record.id,
                    {
                        title: title.trim(),
                        description: description.trim(),
                    },
                    scopeCompanyId
                );

                onSuccess(
                    `${label} updated successfully.`
                );

            } else {

                await deleteSeaMilesInformation(
                    modal.record.id,
                    scopeCompanyId
                );

                onSuccess(
                    `${label} deleted successfully.`
                );
            }

        } catch (error) {

            setError(
                getErrorMessage(
                    error,
                    "Failed to save SeaMiles information."
                )
            );

        } finally {

            setIsSaving(false);
        }
    };


    // ==================================================
    // MODAL UI
    // ==================================================

    return (

        <dialog
            ref={dialogRef}
            aria-labelledby="seamiles-information-modal-title"
            onCancel={(event) => {

                event.preventDefault();

                if (!isSaving) {
                    onClose();
                }
            }}
            className="
                m-auto w-[calc(100%-24px)] max-w-xl
                max-h-[90vh] overflow-y-auto
                rounded-xl border border-[#D6E5F3]
                bg-[#F4FAFC] p-0 shadow-2xl
                backdrop:bg-slate-900/50
            "
        >

            <form onSubmit={handleSubmit}>

                {/* HEADER */}

                <div className="
                    flex items-start justify-between gap-4
                    border-b border-[#D6E5F3] px-6 py-5
                ">

                    <div>

                        <h2
                            id="seamiles-information-modal-title"
                            className="text-[24px] font-semibold text-slate-900"
                        >
                            {modal.mode === "add"
                                ? `Add ${sectionName}`
                                : modal.mode === "edit"
                                    ? `Edit ${sectionName}`
                                    : `Delete ${sectionName}`}
                        </h2>

                        <p className="mt-1 text-[16px] text-slate-500">
                            {scopeLabel}
                        </p>

                    </div>

                    <button
                        type="button"
                        aria-label="Close modal"
                        onClick={onClose}
                        disabled={isSaving}
                        className="
                            rounded-md border border-[#D6E5F3]
                            bg-white px-3 py-1 text-[24px]
                            leading-none text-slate-500
                            hover:bg-slate-100 disabled:opacity-50
                        "
                    >
                        ×
                    </button>

                </div>


                {/* BODY */}

                <div className="space-y-4 px-6 py-5">

                    <StatusMessage
                        message={error}
                        type="error"
                    />

                    {isDelete ? (

                        <>

                            <p className="text-[18px] leading-relaxed text-slate-700">

                                Are you sure you want to delete
                                this {sectionName}?

                            </p>

                            <div className="
                                rounded-md border border-[#D6E5F3]
                                bg-white p-4
                            ">

                                <p className="text-[18px] font-semibold text-slate-900">
                                    {title}
                                </p>

                                <p className="
                                    mt-2 text-[16px]
                                    leading-relaxed text-slate-600
                                    whitespace-pre-wrap break-words
                                ">
                                    {description}
                                </p>

                            </div>

                            <div className="
                                rounded-md border border-amber-200
                                bg-amber-50 p-4 text-[16px]
                                leading-relaxed text-amber-800
                            ">

                                {scopeCompanyId === null
                                    ? "Deleting this general record removes it from companies that inherit it, including company overrides."
                                    : isInherited
                                        ? "This general record will be hidden only for the selected company. Other companies will not be affected."
                                        : "This record will be removed only for the selected company."}

                            </div>

                        </>

                    ) : (

                        <>

                            {isInherited && (

                                <div className="
                                    rounded-md border border-blue-200
                                    bg-blue-50 p-3 text-[16px]
                                    text-blue-800
                                ">
                                    Editing this general record creates
                                    a company-specific override.
                                </div>

                            )}

                            {scopeCompanyId === null && (

                                <div className="
                                    rounded-md border border-blue-200
                                    bg-blue-50 p-3 text-[16px]
                                    text-blue-800
                                ">
                                    This change affects general information
                                    shared by companies. Existing company
                                    overrides remain unchanged.
                                </div>

                            )}


                            {/* TITLE */}

                            <div>

                                <label
                                    htmlFor="seamiles-information-title"
                                    className="mb-2 block text-[18px] font-medium text-slate-800"
                                >
                                    Title
                                </label>

                                <input
                                    id="seamiles-information-title"
                                    type="text"
                                    value={title}
                                    onChange={(event) =>
                                        setTitle(event.target.value)
                                    }
                                    placeholder={`Enter ${sectionName} title`}
                                    required
                                    maxLength={255}
                                    disabled={isSaving}
                                    className={INPUT_STYLE}
                                />

                            </div>


                            {/* DESCRIPTION */}

                            <div>

                                <label
                                    htmlFor="seamiles-information-description"
                                    className="mb-2 block text-[18px] font-medium text-slate-800"
                                >
                                    Description
                                </label>

                                <textarea
                                    id="seamiles-information-description"
                                    value={description}
                                    onChange={(event) =>
                                        setDescription(
                                            event.target.value
                                        )
                                    }
                                    placeholder={`Enter ${sectionName} description`}
                                    required
                                    maxLength={5000}
                                    rows={5}
                                    disabled={isSaving}
                                    className={`${INPUT_STYLE} resize-y`}
                                />

                                <p className="mt-1 text-right text-[14px] text-slate-500">
                                    {description.length}/5000
                                </p>

                            </div>

                        </>

                    )}

                </div>


                {/* FOOTER */}

                <div className="
                    flex flex-wrap justify-end gap-3
                    border-t border-[#D6E5F3] px-6 py-4
                ">

                    <button
                        type="button"
                        disabled={isSaving}
                        onClick={onClose}
                        className={BUTTON_STYLE}
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={isSaving}
                        className={
                            isDelete
                                ? `
                                    rounded-md bg-red-600 px-4 py-2.5
                                    text-[18px] font-medium text-white
                                    hover:bg-red-700 disabled:opacity-50
                                `
                                : PRIMARY_BUTTON_STYLE
                        }
                    >

                        {isSaving
                            ? isDelete
                                ? "Deleting..."
                                : "Saving..."
                            : isDelete
                                ? "Delete"
                                : modal.mode === "add"
                                    ? "Add"
                                    : "Save changes"}

                    </button>

                </div>

            </form>

        </dialog>
    );
};


// ======================================================
// INFORMATION TABLE PROPS
// ======================================================

interface InformationTableProps {

    title: string;

    section: SeaMilesInformationSection;

    rows: SeaMilesInformation[];

    status: ResourceStatus;

    canEdit: boolean;

    proposed?: boolean;

    onAdd: (
        section: SeaMilesInformationSection
    ) => void;

    onEdit: (
        record: SeaMilesInformation
    ) => void;

    onDelete: (
        record: SeaMilesInformation
    ) => void;

    onRetry: () => void;
}


// ======================================================
// INFORMATION TABLE
// ======================================================

const InformationTable = ({
    title,
    section,
    rows,
    status,
    canEdit,
    proposed = false,
    onAdd,
    onEdit,
    onDelete,
    onRetry,
}: InformationTableProps) => {

    const sectionName =
        section === "REWARDS"
            ? "reward"
            : "limit";

    return (

        <Card>

            <SectionHeading title={title}>

                <div className="flex flex-wrap items-center gap-2">

                    {proposed && <ProposedLabel />}

                    {canEdit && (

                        <button
                            type="button"
                            onClick={() => onAdd(section)}
                            className={EDIT_BUTTON_STYLE}
                        >
                            + Add {sectionName}
                        </button>

                    )}

                </div>

            </SectionHeading>

            {status === "loading" ? (

                <Message>
                    Loading {title.toLowerCase()}...
                </Message>

            ) : status === "error" ? (

                <Message>

                    <p>
                        Unable to load information.
                    </p>

                    <button
                        type="button"
                        onClick={onRetry}
                        className={`mt-3 ${BUTTON_STYLE}`}
                    >
                        Retry
                    </button>

                </Message>

            ) : rows.length === 0 ? (

                <Message>

                    No {sectionName}s have been configured.

                    {canEdit && (

                        <div className="mt-3">

                            <button
                                type="button"
                                onClick={() => onAdd(section)}
                                className={BUTTON_STYLE}
                            >
                                Add {sectionName}
                            </button>

                        </div>

                    )}

                </Message>

            ) : (

                <div className="
                    overflow-hidden rounded-md
                    border border-[#D6E5F3] bg-white
                    divide-y divide-[#D6E5F3]
                ">

                    {rows.map((row) => (

                        <div
                            key={String(row.id)}
                            className="bg-white px-4 py-4 text-[18px]"
                        >

                            <div className="
                                grid grid-cols-1
                                sm:grid-cols-[42%_minmax(0,1fr)]
                                gap-2 sm:gap-4
                            ">

                                <div className="min-w-0">

                                    <p className="break-words font-medium text-slate-800">
                                        {row.title}
                                    </p>

                                    {canEdit && (

                                        <InformationSourceBadge
                                            source={row.source}
                                        />

                                    )}

                                </div>

                                <p className="
                                    min-w-0 whitespace-pre-wrap
                                    break-words leading-relaxed
                                    text-slate-600
                                ">
                                    {row.description}
                                </p>

                            </div>


                            {/* EDIT / DELETE */}

                            {canEdit && (

                                <div className="
                                    mt-3 flex flex-wrap
                                    justify-end gap-2
                                ">

                                    <button
                                        type="button"
                                        onClick={() => onEdit(row)}
                                        aria-label={`Edit ${row.title}`}
                                        className={EDIT_BUTTON_STYLE}
                                    >

                                        <EditIcon />

                                        Edit

                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => onDelete(row)}
                                        aria-label={`Delete ${row.title}`}
                                        className={DELETE_BUTTON_STYLE}
                                    >

                                        <DeleteIcon />

                                        Delete

                                    </button>

                                </div>

                            )}

                        </div>

                    ))}

                </div>

            )}

        </Card>
    );
};


// ======================================================
// DYNAMIC REWARDS AND LIMITS
// ======================================================

const SeaMilesInformationPanels = ({
    companyId,
    refreshCount,
}: {
    companyId: string;
    refreshCount: number;
}) => {

    const [reloadCount, setReloadCount] =
        useState(0);

    const [successMessage, setSuccessMessage] =
        useState("");

    const [modal, setModal] =
        useState<InformationModalState | null>(null);


    // ==================================================
    // FETCH COMPANY-WISE INFORMATION
    // ==================================================

    const loadInformation = useCallback(
        (signal: AbortSignal) =>

            getSeaMilesInformation(
                companyId || null,
                signal
            ),

        [companyId]
    );

    const informationState =
        useResource<SeaMilesInformationData>(
            `information:${companyId}:${refreshCount}:${reloadCount}`,
            loadInformation
        );

    const information =
        informationState.data;

    const rewards =
        information?.data.rewards ?? [];

    const limits =
        information?.data.limits ?? [];


    // ==================================================
    // BACKEND CONTROLLED PERMISSION
    // ==================================================

    const canEdit =
        informationState.status === "success" &&
        information?.can_edit === true;


    // ==================================================
    // ADD INFORMATION
    // ==================================================

    const handleAdd = (
        section: SeaMilesInformationSection
    ) => {

        if (!canEdit) {
            return;
        }

        setSuccessMessage("");

        setModal({
            mode: "add",
            section,
        });
    };


    // ==================================================
    // EDIT INFORMATION
    // ==================================================

    const handleEdit = (
        record: SeaMilesInformation
    ) => {

        if (!canEdit) {
            return;
        }

        setSuccessMessage("");

        setModal({
            mode: "edit",
            record,
        });
    };


    // ==================================================
    // DELETE INFORMATION
    // ==================================================

    const handleDelete = (
        record: SeaMilesInformation
    ) => {

        if (!canEdit) {
            return;
        }

        setSuccessMessage("");

        setModal({
            mode: "delete",
            record,
        });
    };


    // ==================================================
    // MUTATION SUCCESS
    // ==================================================

    const handleSuccess = (
        message: string
    ) => {

        setModal(null);

        setSuccessMessage(message);

        setReloadCount(
            (previous) => previous + 1
        );
    };


    // ==================================================
    // RETRY
    // ==================================================

    const handleRetry = () => {

        setSuccessMessage("");

        setReloadCount(
            (previous) => previous + 1
        );
    };

    return (

        <div className="space-y-5">

            {canEdit && information && (

                <div className="
                    rounded-md border border-[#D6E5F3]
                    bg-[#F4FAFC] px-4 py-3
                    text-[16px] text-slate-700
                ">

                    <p className="font-semibold">

                        {information.company_id === null
                            ? "General information"
                            : "Company-specific information"}

                    </p>

                    <p className="mt-1 leading-relaxed">

                        {information.company_id === null
                            ? "Manage general rewards and limits shared by companies."
                            : "Manage rewards and limits for this company. General information can be overridden or hidden."}

                    </p>

                </div>

            )}

            <StatusMessage
                type="success"
                message={successMessage}
            />


            {/* WHAT MILES CAN BUY */}

            <InformationTable
                title="What miles can buy"
                section="REWARDS"
                rows={rewards}
                status={informationState.status}
                canEdit={canEdit}
                proposed
                onAdd={handleAdd}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onRetry={handleRetry}
            />


            {/* LIMITS */}

            <InformationTable
                title="Limits"
                section="LIMITS"
                rows={limits}
                status={informationState.status}
                canEdit={canEdit}
                onAdd={handleAdd}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onRetry={handleRetry}
            />


            {/* ADD / EDIT / DELETE MODAL */}

            {modal && canEdit && information && (

                <InformationModal
                    modal={modal}
                    scopeCompanyId={information.company_id}
                    onClose={() => setModal(null)}
                    onSuccess={handleSuccess}
                />

            )}

        </div>
    );
};


// ======================================================
// SIX WAYS TO LIFT ENGAGEMENT
// ======================================================

const EngagementStrategies = () => (

    <Card>

        <SectionHeading title="Six ways to lift engagement" />

        <div className={TABLE_WRAPPER_STYLE}>

            <table className={TABLE_STYLE}>

                <thead className={TABLE_HEADER_STYLE}>

                    <tr className="text-[16px] font-semibold text-slate-700">

                        <th className="w-[28%] px-4 py-4">
                            Idea
                        </th>

                        <th className="w-[50%] px-4 py-4">
                            How it works
                        </th>

                        <th className="w-[22%] px-4 py-4">
                            What it should improve
                        </th>

                    </tr>

                </thead>

                <tbody>

                    {ENGAGEMENT_STRATEGIES.map((strategy) => (

                        <tr
                            key={strategy.title}
                            className={TABLE_ROW_STYLE}
                        >

                            <td className="
                                px-4 py-4 font-medium
                                leading-relaxed text-slate-800
                            ">
                                {strategy.title}
                            </td>

                            <td className="
                                px-4 py-4 leading-relaxed
                                text-slate-600
                            ">
                                {strategy.description}
                            </td>

                            <td className="
                                px-4 py-4 leading-relaxed
                                text-slate-700
                            ">
                                {strategy.improve}
                            </td>

                        </tr>

                    ))}

                </tbody>

            </table>

        </div>

    </Card>
);


// ======================================================
// EXPORT SEAMILES CSV
// ======================================================

const exportSeaMiles = (
    fleet: SeaMilesFleet
) => {

    type CsvValue =
        | string
        | number
        | null
        | undefined;

    const rows: CsvValue[][] = [];

    const summary = fleet.summary;


    // ==================================================
    // KPI SUMMARY
    // ==================================================

    rows.push(["SEAMILES SUMMARY"]);

    rows.push(["Metric", "Value"]);

    rows.push([
        "Total crew",
        summary?.total_crew,
    ]);

    rows.push([
        "SeaMiles held",
        summary?.total_seamiles_held,
    ]);

    rows.push([
        "People with SeaMiles",
        summary?.people_with_seamiles,
    ]);

    rows.push([
        "Average SeaMiles held",
        summary?.average_seamiles_held,
    ]);

    rows.push([
        "Not ready crew",
        summary?.not_ready_crew,
    ]);

    rows.push([
        "Not ready percentage",
        summary?.not_ready_percentage,
    ]);


    // ==================================================
    // TIER DISTRIBUTION
    // ==================================================

    rows.push([]);

    rows.push(["TIER DISTRIBUTION"]);

    rows.push([
        "Tier",
        "Name",
        "Minimum SeaMiles",
        "Maximum SeaMiles Exclusive",
        "Crew Count",
    ]);

    (fleet.tier_distribution ?? []).forEach(
        (tier) => {

            rows.push([
                tier.tier_id,
                tier.name,
                tier.min_seamiles,
                tier.max_seamiles_exclusive,
                tier.crew_count,
            ]);
        }
    );


    // ==================================================
    // LEADERBOARDS
    // ==================================================

    const leaderboardTypes: LeaderboardType[] = [
        "ships",
        "companies",
        "crew",
    ];

    leaderboardTypes.forEach((type) => {

        rows.push([]);

        rows.push([
            `${type.toUpperCase()} LEADERBOARD`,
        ]);

        rows.push([
            "Rank",
            "Name",
            "Description",
            "Lifetime SeaMiles Earned",
        ]);

        getLeaderboardRows(
            fleet,
            type
        ).forEach((row) => {

            rows.push([
                row.rank,
                row.name,
                row.description,
                row.miles,
            ]);
        });
    });


    // ==================================================
    // CSV ESCAPING
    // ==================================================

    const escapeCsv = (
        value: CsvValue
    ): string => {

        let text = String(value ?? "");

        if (
            typeof value === "string" &&
            /^[\s\uFEFF]*[=+\-@]/.test(text)
        ) {
            text = `'${text}`;
        }

        return `"${text.replace(/"/g, '""')}"`;
    };

    const csv = rows
        .map((row) =>
            row.map(escapeCsv).join(",")
        )
        .join("\r\n");

    const blob = new Blob(
        ["\uFEFF", csv],
        {
            type: "text/csv;charset=utf-8;",
        }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download =
        `seamiles-report-${new Date()
            .toISOString()
            .slice(0, 10)}.csv`;

    document.body.appendChild(link);

    link.click();

    link.remove();

    window.setTimeout(() => {
        URL.revokeObjectURL(url);
    }, 1000);
};


// ======================================================
// MAIN SEAMILES PAGE
// ======================================================

const SeaMilesPage = () => {


    // ==================================================
    // CURRENT AUTHENTICATED USER
    // ==================================================

    const currentUser =
        getDecodedToken();

    const userId =
        currentUser?.user_id;

    const roleId = Number(
        currentUser?.role_id
    );

    const isSuperAdmin =
        roleId === 1;

    const isCompanyAdmin =
        roleId === 2;

    const canViewFleet =
        isSuperAdmin ||
        isCompanyAdmin;

    const userCompanyId = String(
        currentUser?.company_id ?? ""
    );


    // ==================================================
    // FILTERS
    // ==================================================

    const [companyId, setCompanyId] =
        useState("");

    const [shipId, setShipId] =
        useState("");

    const [refreshCount, setRefreshCount] =
        useState(0);

    const effectiveCompanyId =
        isCompanyAdmin
            ? userCompanyId
            : companyId;


    // ==================================================
    // FLEET PERMISSIONS
    //
    // SUPERADMIN AND ADMIN ONLY
    // ==================================================

    const canLoadFleet =
        Boolean(userId) &&
        canViewFleet &&
        (
            !isCompanyAdmin ||
            Boolean(userCompanyId)
        );


    // ==================================================
    // RESULTS PERMISSIONS
    //
    // ROLE 1: ALL USERS
    // ROLE 2: OWN COMPANY CREW
    // ROLE 3: PERSONAL ACTIVITIES
    // ROLE 4: PERSONAL ACTIVITIES
    // ==================================================

    const canLoadResults =
        Boolean(userId) &&
        [1, 2, 3, 4].includes(roleId);


    // ==================================================
    // CONFIGURATION COMPANY SCOPE
    //
    // SUPERADMIN CAN SELECT ANY COMPANY
    // OTHER USERS ARE SCOPED BY BACKEND
    // ==================================================

    const configurationCompanyId =
        isSuperAdmin
            ? effectiveCompanyId
            : "";


    // ==================================================
    // FETCH COMPANY OPTIONS
    // ==================================================

    const loadCompanies = useCallback(
        (signal: AbortSignal) =>
            fetchCompanyOptions(signal),
        []
    );

    const companiesState =
        useResource<Option[]>(
            `companies:${userId}:${refreshCount}`,
            loadCompanies,
            Boolean(userId) &&
            isSuperAdmin
        );


    // ==================================================
    // FETCH SHIP OPTIONS
    // ==================================================

    const loadShips = useCallback(
        (signal: AbortSignal) =>

            fetchShipOptions(
                effectiveCompanyId,
                signal
            ),

        [effectiveCompanyId]
    );

    const shipsState =
        useResource<Option[]>(
            `ships:${userId}:${effectiveCompanyId}:${refreshCount}`,
            loadShips,
            canLoadFleet
        );

    const companies =
        companiesState.data ?? [];

    const ships =
        shipsState.data ?? [];


    // ==================================================
    // FETCH PERSONAL WALLET
    // ==================================================

    const loadWallet = useCallback(
        (signal: AbortSignal) =>
            getMySeaMilesWallet(signal),
        []
    );

    const walletState =
        useResource<SeaMilesWallet>(
            `wallet:${userId}:${refreshCount}`,
            loadWallet,
            Boolean(userId)
        );


    // ==================================================
    // FLEET FILTER QUERY
    // ==================================================

    const query = buildSeaMilesQuery({

        companyId:
            effectiveCompanyId || null,

        shipId:
            shipId || null,
    });


    // ==================================================
    // FETCH FLEET ANALYTICS
    // ==================================================

    const loadFleet = useCallback(
        (signal: AbortSignal) =>

            getSeaMilesEngagement(
                query,
                signal
            ),

        [query]
    );

    const fleetState =
        useResource<SeaMilesFleet>(
            `fleet:${userId}:${roleId}:${query}:${refreshCount}`,
            loadFleet,
            canLoadFleet
        );


    // ==================================================
    // FETCH LIVE RESULTS SO FAR
    //
    // SUPERADMIN - ALL USERS
    // ADMIN - OWN COMPANY CREW
    // SUBADMIN - PERSONAL
    // CREW - PERSONAL
    // ==================================================

    const resultsQuery = buildSeaMilesQuery({

        // Only Superadmin can choose company.
        // Admin company is resolved by backend.

        companyId:
            isSuperAdmin
                ? effectiveCompanyId || null
                : null,

        // Personal results do not use vessel filters.

        shipId:
            canViewFleet
                ? shipId || null
                : null,
    });

    const loadResults = useCallback(
        (signal: AbortSignal) =>

            getSeaMilesResults(
                resultsQuery,
                signal
            ),

        [resultsQuery]
    );

    const resultsState =
        useResource<SeaMilesResult[]>(
            `results:${userId}:${roleId}:${userCompanyId}:${resultsQuery}:${refreshCount}`,
            loadResults,
            canLoadResults
        );


    // ==================================================
    // RESPONSE DATA
    // ==================================================

    const wallet =
        walletState.data;

    const fleet =
        fleetState.data;

    const summary =
        fleet?.summary;


    // ==================================================
    // COMPANY FILTER CHANGE
    // ==================================================

    const handleCompanyChange = (
        selectedCompanyId: string
    ) => {

        setCompanyId(selectedCompanyId);

        setShipId("");
    };


    // ==================================================
    // REFRESH ALL DATA
    // ==================================================

    const handleRefresh = () => {

        setRefreshCount(
            (previous) => previous + 1
        );
    };

    const isLoading = [
        walletState.status,
        fleetState.status,
        companiesState.status,
        shipsState.status,
        resultsState.status,
    ].includes("loading");

    const hasError = [
        walletState.status,
        fleetState.status,
        companiesState.status,
        shipsState.status,
        resultsState.status,
    ].includes("error");


    // ==================================================
    // KPI VALUE FORMATTER
    // ==================================================

    const getKpiValue = (
        value: number | string | null | undefined
    ): string => {

        if (fleetState.status === "loading") {
            return "...";
        }

        return formatNumber(value);
    };


    // ==================================================
    // AUTHENTICATION CHECK
    // ==================================================

    if (!userId) {

        return (

            <div className="p-6">

                <Message>
                    Please log in to view your
                    SeaMiles account.
                </Message>

            </div>
        );
    }


    // ==================================================
    // MAIN PAGE UI
    // ==================================================

    return (

        <main className="
            min-h-screen bg-white
            p-4 sm:p-6 text-[18px] text-slate-800
        ">

            <div className="mx-auto w-full space-y-5">


                {/* ======================================
                    PAGE HEADER
                ====================================== */}

                <div className="
                    flex flex-wrap items-start
                    justify-between gap-4
                ">

                    <div>

                        <h1 className="
                            text-[32px] sm:text-[34px]
                            font-bold tracking-tight text-slate-900
                        ">
                            SeaMiles account
                        </h1>

                        <p className="mt-1.5 text-[18px] text-slate-500">

                            Rewards for training and
                            safe work on board

                        </p>

                    </div>

                    <button
                        type="button"
                        onClick={handleRefresh}
                        disabled={isLoading}
                        className={`
                            ${BUTTON_STYLE}
                            !bg-[#F4FAFC]
                        `}
                    >

                        {isLoading
                            ? "Loading..."
                            : "Refresh"}

                    </button>

                </div>


                {/* ======================================
                    COMPANY AND VESSEL FILTERS
                    SUPERADMIN AND ADMIN ONLY
                ====================================== */}

                {canViewFleet && (

                    <div className="
                        flex flex-wrap
                        items-center gap-4
                    ">


                        {/* COMPANY FILTER */}

                        <div className="
                            flex w-full items-center
                            gap-3 sm:w-auto
                        ">

                            <label
                                htmlFor="seamiles-company"
                                className="shrink-0 text-[18px] font-medium text-slate-700"
                            >
                                Company
                            </label>

                            <select
                                id="seamiles-company"
                                value={effectiveCompanyId}
                                disabled={
                                    isCompanyAdmin ||
                                    companiesState.status === "loading"
                                }
                                onChange={(event) =>
                                    handleCompanyChange(
                                        event.target.value
                                    )
                                }
                                className={SELECT_STYLE}
                            >

                                {isSuperAdmin ? (

                                    <>

                                        <option value="">

                                            {companiesState.status === "loading"
                                                ? "Loading companies..."
                                                : "All companies"}

                                        </option>

                                        {companies.map((company) => (

                                            <option
                                                key={company.id}
                                                value={company.id}
                                            >
                                                {company.name}
                                            </option>

                                        ))}

                                    </>

                                ) : (

                                    <option value={userCompanyId}>
                                        My company
                                    </option>

                                )}

                            </select>

                        </div>


                        {/* VESSEL FILTER */}

                        <div className="
                            flex w-full items-center
                            gap-3 sm:w-auto
                        ">

                            <label
                                htmlFor="seamiles-vessel"
                                className="shrink-0 text-[18px] font-medium text-slate-700"
                            >
                                Vessel
                            </label>

                            <select
                                id="seamiles-vessel"
                                value={shipId}
                                disabled={
                                    !canLoadFleet ||
                                    shipsState.status === "loading"
                                }
                                onChange={(event) =>
                                    setShipId(
                                        event.target.value
                                    )
                                }
                                className={SELECT_STYLE}
                            >

                                <option value="">

                                    {shipsState.status === "loading"
                                        ? "Loading vessels..."
                                        : "All vessels"}

                                </option>

                                {ships.map((ship) => (

                                    <option
                                        key={ship.id}
                                        value={ship.id}
                                    >
                                        {ship.name}
                                    </option>

                                ))}

                            </select>

                        </div>


                        {/* RESET FILTERS */}

                        {(companyId || shipId) && (

                            <button
                                type="button"
                                onClick={() => {

                                    setCompanyId("");

                                    setShipId("");
                                }}
                                className="
                                    text-[18px] font-medium
                                    text-teal-700 hover:underline
                                "
                            >
                                Reset filters
                            </button>

                        )}

                    </div>

                )}


                {/* ======================================
                    GENERAL ERROR MESSAGE
                ====================================== */}

                {hasError && (

                    <div
                        role="alert"
                        className="
                            rounded-md border border-amber-200
                            bg-amber-50 px-4 py-3
                            text-[18px] text-amber-800
                        "
                    >
                        Some SeaMiles information is temporarily
                        unavailable. Please refresh the page.
                    </div>

                )}

                {isCompanyAdmin && !userCompanyId && (

                    <Message>
                        No company is assigned to your account.
                        Fleet information is unavailable.
                    </Message>

                )}


                {/* ======================================
                    MY BALANCE
                ====================================== */}

                <Card>

                    <h2 className="text-[22px] font-semibold text-slate-900">
                        My balance
                    </h2>

                    <div className="
                        mt-3 flex flex-wrap
                        items-baseline gap-3
                    ">

                        <span className="
                            text-[44px] font-semibold
                            tracking-tight leading-tight
                            tabular-nums text-[#123F41]
                        ">

                            {walletState.status === "loading"
                                ? "..."
                                : formatMiles(
                                    wallet?.total_seamiles
                                )}

                        </span>

                        <span className="text-[18px] text-slate-600">

                            SeaMiles on your own
                            Fathom account

                        </span>

                    </div>

                </Card>


                {/* ======================================
                    HOW IT WORKS
                ====================================== */}

                <Card>

                    <div className="
                        flex flex-wrap items-center
                        justify-between gap-4
                    ">

                        <div className="flex flex-wrap items-center gap-3">

                            <h2 className="text-[22px] font-semibold text-slate-900">
                                How it works
                            </h2>

                            <ProposedLabel />

                        </div>

                        {canViewFleet && (

                            <button
                                type="button"
                                disabled={
                                    fleetState.status !== "success" ||
                                    !fleet?.summary
                                }
                                onClick={() => {

                                    if (fleet) {
                                        exportSeaMiles(fleet);
                                    }
                                }}
                                className={BUTTON_STYLE}
                            >
                                Export miles
                            </button>

                        )}

                    </div>

                    <p className="mt-4 text-[18px] leading-8 text-slate-600">

                        A reward scheme that turns training and
                        professional development into SeaMiles.
                        The totals shown below reflect earnings
                        and deductions already recorded in Fathom.
                        Reward redemption and additional benefits
                        are proposed for future implementation.

                    </p>

                </Card>


                {/* ======================================
                    FOUR FLEET KPIs
                    SUPERADMIN AND ADMIN ONLY
                ====================================== */}

                {canViewFleet && (

                    <Card>

                        <div className="
                            grid grid-cols-1 sm:grid-cols-2
                            xl:grid-cols-4 gap-6
                        ">

                            <KPI
                                label="Miles crew hold"
                                value={getKpiValue(
                                    summary?.total_seamiles_held
                                )}
                                description="Current recorded crew balances"
                                color="text-[#24695C]"
                            />

                            <KPI
                                label="People with miles"
                                value={getKpiValue(
                                    summary?.people_with_seamiles
                                )}
                                description={`of ${formatNumber(
                                    summary?.total_crew
                                )} crew`}
                                color="text-[#245B63]"
                            />

                            <KPI
                                label="Average for those with miles"
                                value={getKpiValue(
                                    summary?.average_seamiles_held
                                )}
                                description="Miles each"
                                color="text-[#82611D]"
                            />

                            <KPI
                                label="Not ready to sail"
                                value={
                                    fleetState.status === "loading"
                                        ? "..."
                                        : formatPercentage(
                                            summary?.not_ready_percentage
                                        )
                                }
                                description={`${formatNumber(
                                    summary?.not_ready_crew
                                )} of ${formatNumber(
                                    summary?.readiness_total
                                )} crew`}
                                color="text-[#A34E38]"
                            />

                        </div>

                    </Card>

                )}


                {/* ======================================
                    HOW CREW EARN SEAMILES

                    4 ACTIVE DYNAMIC RULES
                    12 STATIC PROPOSED RULES

                    LIVE RESULTS FOR ALL ROLES
                ====================================== */}

                <EarningRules
                    key={`earning-rules:${userId}:${roleId}:${userCompanyId}:${effectiveCompanyId}:${refreshCount}`}
                    companyId={configurationCompanyId}
                    refreshCount={refreshCount}
                    isSuperAdmin={isSuperAdmin}
                    roleId={roleId}
                    resultsState={resultsState}
                />


                {/* ======================================
                    FIVE TIERS
                    SUPERADMIN AND ADMIN ONLY
                ====================================== */}

                {canViewFleet && (

                    <FiveTiers
                        fleet={fleet}
                        status={fleetState.status}
                    />

                )}


                {/* ======================================
                    LEADERBOARD
                    DYNAMIC REWARDS
                    DYNAMIC LIMITS
                ====================================== */}

                <div
                    className={`
                        grid grid-cols-1
                        items-start gap-5
                        ${
                            canViewFleet
                                ? "xl:grid-cols-2"
                                : ""
                        }
                    `}
                >

                    {/* LEADERBOARD */}

                    {canViewFleet && (

                        <Leaderboard
                            fleet={fleet}
                            status={fleetState.status}
                        />

                    )}


                    {/* REWARDS AND LIMITS */}

                    <SeaMilesInformationPanels
                        key={`information:${userId}:${roleId}:${userCompanyId}:${configurationCompanyId}:${refreshCount}`}
                        companyId={configurationCompanyId}
                        refreshCount={refreshCount}
                    />

                </div>


                {/* ======================================
                    SIX WAYS TO LIFT ENGAGEMENT
                ====================================== */}

                <EngagementStrategies />

            </div>

        </main>
    );
};

export default SeaMilesPage;