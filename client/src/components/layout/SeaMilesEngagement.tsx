import {
    useCallback,
    useEffect,
    useState,
} from "react";

import type { ReactNode } from "react";

import { getDecodedToken } from "@/config/auth";

import {
    getMySeaMilesWallet,
    getSeaMilesEngagement,
    buildSeaMilesQuery,
    fetchCompanyOptions,
    fetchShipOptions,
} from "./services/api";

import type {
    Option,
    SeaMilesWallet,
    SeaMilesFleet,
} from "./services/api";

// ======================================================
// TYPES
// ======================================================

type Track = "deck" | "engine";

type LeaderboardType = "ships" | "companies" | "crew";

type ResourceStatus =
    | "idle"
    | "loading"
    | "success"
    | "error";

interface ResourceState<T> {
    key: string;
    data: T | null;
    status: ResourceStatus;
}

interface LeaderboardRow {
    id: string;
    rank: number;
    name: string;
    description: string;
    miles: number;
}

// ======================================================
// EARNING RULES
// ======================================================

const EARNING_RULES = [
    {
        pillar: "Learn",
        activity: "Complete a training course",
        miles: 0.5,
        rule: "Once per user per course",
        color: "bg-violet-100 text-violet-700",
    },
    {
        pillar: "Competency",
        activity: "Pass a linked assessment",
        miles: 0.5,
        rule: "Linked training must be completed",
        color: "bg-blue-100 text-blue-700",
    },
    {
        pillar: "Assurance",
        activity: "Receive a certificate",
        miles: 1,
        rule: "Once per issued certificate ID",
        color: "bg-amber-100 text-amber-800",
    },
    {
        pillar: "Intelligence",
        activity: "AI chatbot usage",
        miles: -1,
        rule: "Deducted per recorded chatbot query",
        color: "bg-pink-100 text-pink-700",
    },
];

// const PLANNED_RULES = [
//     {
//         activity: "Incident converted into a training request",
//         miles: 5,
//     },
//     {
//         activity: "Anandam activity",
//         miles: 2,
//     },
//     {
//         activity: "Task completion",
//         miles: 1,
//     },
// ];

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
// WHAT MILES CAN BUY
// ======================================================

const REWARDS = [
    {
        title: "Wellbeing sessions",
        description:
            "Counselling and wellness sessions through Anandam",
    },
    {
        title: "Connection on board",
        description:
            "Data or Wi-Fi bundles while at sea",
    },
    {
        title: "Course and certificate fees",
        description:
            "Vouchers towards revalidation and new courses",
    },
    {
        title: "Shore perks",
        description:
            "Company store, travel and shore-leave partners",
    },
    {
        title: "Give back",
        description:
            "Donate miles to seafarer welfare charities",
    },
];

// ======================================================
// LIMITS
// ======================================================

const LIMITS = [
    {
        title: "Daily limit",
        description:
            "100 miles per person per day. Proposed; not enforced yet.",
    },
    {
        title: "Repeats",
        description:
            "Doing the same completed course again earns nothing.",
    },
    {
        title: "Expiry",
        description:
            "24 months after earning. Proposed; not enforced yet.",
    },
    {
        title: "Mistakes",
        description:
            "Miles are not deducted for mistakes. AI usage is a separate charge.",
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
    if (
        value === null ||
        value === undefined ||
        value === ""
    ) {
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

const formatPercentage = (
    value: number | null | undefined
): string => {
    if (value == null || !Number.isFinite(Number(value))) {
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

// ======================================================
// REUSABLE RESOURCE HOOK
// ======================================================

function useResource<T>(
    key: string,
    loader: (signal: AbortSignal) => Promise<T>,
    enabled = true
): ResourceState<T> {
    const [state, setState] = useState<ResourceState<T>>({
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
                const data = await loader(controller.signal);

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

    // Prevent previous filter data from appearing
    // while the new request is loading.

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
            rounded-lg
            border border-slate-200
            bg-white
            p-5 sm:p-6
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
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-slate-900">
            {title}
        </h2>

        {children}
    </div>
);

// ======================================================
// INFO LABEL
// ======================================================

const ProposedLabel = () => (
    <span
        className="
            rounded
            border border-slate-200
            bg-slate-100
            px-2.5 py-1
            text-[11px]
            font-medium
            text-slate-600
        "
    >
        Proposed
    </span>
);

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
            rounded-md
            border
            px-3.5 py-2
            text-xs sm:text-sm
            font-medium
            transition-colors
            ${
                active
                    ? "border-teal-300 bg-teal-50 text-teal-900"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }
        `}
    >
        {children}
    </button>
);

// ======================================================
// EMPTY / LOADING STATE
// ======================================================

const Message = ({
    children,
}: {
    children: ReactNode;
}) => (
    <div
        className="
            rounded-md
            bg-slate-50
            px-4 py-6
            text-center
            text-sm
            text-slate-500
        "
    >
        {children}
    </div>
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
        <p className="text-sm font-medium text-slate-600">
            {label}
        </p>

        <div
            className={`
                mt-1.5
                text-3xl
                font-semibold
                tracking-tight
                tabular-nums
                ${color}
            `}
        >
            {value}
        </div>

        <p className="mt-1 text-xs leading-relaxed text-slate-500">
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
                miles: Number(row.total_seamiles_earned),
            }))
            .sort((a, b) => a.rank - b.rank)
            .slice(0, 10);
    }

    if (type === "companies") {
        return (fleet.leaderboards.companies ?? [])
            .map((row, index) => ({
                id: String(row.company_id ?? `unassigned-${index}`),
                rank: Number(row.rank),
                name: row.company_name || "Unassigned company",
                description:
                    row.crew_count != null
                        ? `${formatNumber(row.crew_count)} people`
                        : "",
                miles: Number(row.total_seamiles_earned),
            }))
            .sort((a, b) => a.rank - b.rank)
            .slice(0, 10);
    }

    return (fleet.leaderboards.crew ?? [])
        .map((row) => ({
            id: String(row.user_id),
            rank: Number(row.rank),
            name: row.full_name || `Crew #${row.user_id}`,
            description: [
                row.crew_rank,
                row.ship_name || row.company_name,
            ]
                .filter(Boolean)
                .join(", "),
            miles: Number(row.total_seamiles_earned),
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
        ...rows.map((row) => row.miles)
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

            <p className="mb-5 text-xs text-slate-500">
                Ranked by lifetime SeaMiles earned
            </p>

            {status === "loading" ? (
                <Message>
                    Loading leaderboard...
                </Message>
            ) : status === "error" || !fleet?.leaderboards ? (
                <Message>
                    Leaderboard information unavailable.
                </Message>
            ) : rows.length === 0 ? (
                <Message>
                    No SeaMiles earnings recorded for the selected
                    filters.
                </Message>
            ) : (
                <div className="space-y-4">
                    {rows.map((row) => {
                        const width =
                            maxMiles > 0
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
                                    sm:grid-cols-[24px_minmax(0,1.2fr)_minmax(60px,1fr)_68px]
                                    items-center
                                    gap-x-3 gap-y-2
                                "
                            >
                                {/* Rank */}

                                <span className="text-sm text-slate-500">
                                    {row.rank}
                                </span>

                                {/* Name */}

                                <div className="min-w-0">
                                    <p className="break-words text-sm font-medium text-slate-800">
                                        {row.name}
                                    </p>

                                    {row.description && (
                                        <p className="text-xs leading-relaxed text-slate-500">
                                            {row.description}
                                        </p>
                                    )}
                                </div>

                                {/* Progress bar */}

                                <div
                                    className="
                                        col-start-2
                                        col-end-4
                                        row-start-2
                                        sm:col-start-3
                                        sm:col-end-4
                                        sm:row-start-1
                                        h-2.5
                                        overflow-hidden
                                        rounded-sm
                                        bg-slate-100
                                    "
                                    aria-hidden="true"
                                >
                                    <div
                                        className="
                                            h-full
                                            rounded-sm
                                            bg-[#30766F]
                                            transition-all
                                            duration-500
                                        "
                                        style={{
                                            width: `${width}%`,
                                        }}
                                    />
                                </div>

                                {/* Miles */}

                                <div
                                    className="
                                        col-start-3
                                        row-start-1
                                        sm:col-start-4
                                        text-right
                                        text-sm
                                        font-semibold
                                        tabular-nums
                                        text-slate-800
                                    "
                                >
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
    const [track, setTrack] = useState<Track>("deck");

    return (
        <Card>
            <SectionHeading title="Five tiers">
                <div className="flex items-center gap-2">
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

            <div
                className="
                    grid
                    grid-cols-1
                    sm:grid-cols-2
                    lg:grid-cols-3
                    xl:grid-cols-5
                    gap-5
                "
            >
                {TIERS.map((tier) => {
                    const distribution =
                        fleet?.tier_distribution?.find(
                            (row) =>
                                Number(row.tier_id) === tier.id
                        );

                    const count =
                        distribution?.crew_count ?? null;

                    // Prefer backend thresholds when available.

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
                            {/* Tier count */}

                            <div
                                className={`
                                    min-h-[96px]
                                    rounded
                                    px-3.5 py-3
                                    ${tier.color}
                                `}
                            >
                                <p className="text-xs font-medium leading-relaxed">
                                    Tier {tier.id},{" "}
                                    {formatTierRange(min, max)}
                                </p>

                                <p className="mt-1 text-2xl font-semibold tabular-nums">
                                    {status === "loading"
                                        ? "..."
                                        : formatNumber(count)}
                                </p>

                                <p className="mt-0.5 text-xs">
                                    people today
                                </p>
                            </div>

                            {/* Tier content */}

                            <div className="space-y-3 pt-3">
                                <div>
                                    <h3 className="text-sm font-semibold leading-relaxed text-slate-900">
                                        {tier.name}
                                    </h3>

                                    <p className="mt-1 text-sm text-slate-600">
                                        {tier.subtitle}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs font-semibold text-slate-900">
                                        To unlock
                                    </p>

                                    <p className="mt-1 text-sm leading-relaxed text-slate-600">
                                        {track === "deck"
                                            ? tier.deck
                                            : tier.engine}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs font-semibold text-slate-900">
                                        Perks
                                    </p>

                                    <p className="mt-1 text-sm leading-relaxed text-slate-600">
                                        {tier.perks}
                                    </p>
                                </div>
                            </div>
                        </article>
                    );
                })}
            </div>

            <p className="mt-6 border-t border-slate-100 pt-4 text-xs leading-relaxed text-slate-500">
                Tiers are calculated using lifetime SeaMiles earned.
                Deck and engine tracks share the same thresholds and
                crew counts. Achievement requirements and perks are
                proposed and are not automatically activated.
            </p>
        </Card>
    );
};

// ======================================================
// HOW CREW EARN MILES
// ======================================================

const EarningRules = () => (
    <Card>
        <SectionHeading title="How crew earn SeaMiles (SM)" />

        <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
                <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs text-slate-600">
                        <th className="px-4 py-3 font-medium">
                            Pillar
                        </th>

                        <th className="px-4 py-3 font-medium">
                            Activity
                        </th>

                        <th className="px-4 py-3 text-center font-medium">
                            Miles
                        </th>

                        <th className="px-4 py-3 font-medium">
                            Rule
                        </th>
                    </tr>
                </thead>

                <tbody>
                    {EARNING_RULES.map((rule) => (
                        <tr
                            key={rule.activity}
                            className="border-b border-slate-100 last:border-b-0"
                        >
                            <td className="px-4 py-4">
                                <span
                                    className={`
                                        inline-block
                                        rounded-full
                                        px-3 py-1
                                        text-xs
                                        font-semibold
                                        ${rule.color}
                                    `}
                                >
                                    {rule.pillar}
                                </span>
                            </td>

                            <td className="px-4 py-4 font-medium text-slate-800">
                                {rule.activity}
                            </td>

                            <td
                                className={`
                                    px-4 py-4
                                    text-center
                                    font-semibold
                                    tabular-nums
                                    ${
                                        rule.miles < 0
                                            ? "text-red-600"
                                            : "text-teal-700"
                                    }
                                `}
                            >
                                {rule.miles > 0 ? "+" : ""}
                                {rule.miles.toFixed(2)}
                            </td>

                            <td className="px-4 py-4 text-slate-600">
                                {rule.rule}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>

        {/* Current earning rules summary */}

        {/* <div className="mt-4 flex flex-wrap gap-2">
            <span className="rounded bg-slate-50 px-3 py-2 text-xs text-slate-600">
                <strong className="text-slate-800">
                    No duplicate rewards:
                </strong>{" "}
                Same course, assessment or certificate ID
            </span>

            <span className="rounded bg-slate-50 px-3 py-2 text-xs text-slate-600">
                <strong className="text-slate-800">
                    Complete journey:
                </strong>{" "}
                Up to 2 SM for one course, assessment and certificate
            </span>

            <span className="rounded bg-slate-50 px-3 py-2 text-xs text-slate-600">
                <strong className="text-slate-800">
                    Tier progression:
                </strong>{" "}
                Lifetime earned SM
            </span>
        </div> */}

        {/* Additional proposed rules */}

        {/* <details className="mt-5 rounded-md border border-slate-200">
            <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-slate-700">
                Additional proposed earning rules
            </summary>

            <div className="border-t border-slate-100 px-4 pb-3">
                {PLANNED_RULES.map((rule) => (
                    <div
                        key={rule.activity}
                        className="flex items-center justify-between gap-4 border-b border-slate-100 py-3 text-sm"
                    >
                        <span className="text-slate-700">
                            {rule.activity}
                        </span>

                        <span className="shrink-0 font-semibold text-teal-700">
                            +{rule.miles.toFixed(2)} SM
                        </span>
                    </div>
                ))}

                <p className="mt-3 text-xs text-slate-500">
                    These additional award rules have not yet been
                    verified in the backend.
                </p>
            </div>
        </details> */}
    </Card>
);

// ======================================================
// INFORMATION TABLE
// Used by rewards and limits
// ======================================================

const InformationTable = ({
    title,
    rows,
    proposed = false,
}: {
    title: string;
    rows: {
        title: string;
        description: string;
    }[];
    proposed?: boolean;
}) => (
    <Card>
        <SectionHeading title={title}>
            {proposed && <ProposedLabel />}
        </SectionHeading>

        <div>
            {rows.map((row) => (
                <div
                    key={row.title}
                    className="
                        grid
                        grid-cols-1
                        sm:grid-cols-[42%_1fr]
                        gap-1 sm:gap-4
                        border-t border-slate-200
                        py-3.5
                        text-sm
                    "
                >
                    <p className="font-medium text-slate-800">
                        {row.title}
                    </p>

                    <p className="leading-relaxed text-slate-600">
                        {row.description}
                    </p>
                </div>
            ))}
        </div>

        {proposed && (
            <p className="mt-2 text-xs text-slate-500">
                Reward redemption is not available yet.
            </p>
        )}
    </Card>
);

// ======================================================
// SIX WAYS TO LIFT ENGAGEMENT
// ======================================================

const EngagementStrategies = () => (
    <Card>
        <SectionHeading title="Six ways to lift engagement">
            <ProposedLabel />
        </SectionHeading>

        <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
                <thead>
                    <tr className="border-b border-slate-200 text-xs text-slate-500">
                        <th className="w-[28%] px-2 py-3 font-medium">
                            Idea
                        </th>

                        <th className="w-[50%] px-2 py-3 font-medium">
                            How it works
                        </th>

                        <th className="w-[22%] px-2 py-3 font-medium">
                            What it should improve
                        </th>
                    </tr>
                </thead>

                <tbody>
                    {ENGAGEMENT_STRATEGIES.map((strategy) => (
                        <tr
                            key={strategy.title}
                            className="
                                border-b border-slate-200
                                last:border-b-0
                                hover:bg-slate-50
                            "
                        >
                            <td className="px-2 py-4 font-medium text-slate-800">
                                {strategy.title}
                            </td>

                            <td className="px-2 py-4 leading-relaxed text-slate-600">
                                {strategy.description}
                            </td>

                            <td className="px-2 py-4 font-medium text-slate-800">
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
// EXPORT SEAMILES
// ======================================================

const exportSeaMiles = (fleet: SeaMilesFleet) => {
    type CsvValue = string | number | null | undefined;

    const rows: CsvValue[][] = [];

    const summary = fleet.summary;

    // KPI summary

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

    // Five tiers

    rows.push([]);
    rows.push(["TIER DISTRIBUTION"]);

    rows.push([
        "Tier",
        "Name",
        "Minimum SeaMiles",
        "Maximum SeaMiles Exclusive",
        "Crew Count",
    ]);

    (fleet.tier_distribution ?? []).forEach((tier) => {
        rows.push([
            tier.tier_id,
            tier.name,
            tier.min_seamiles,
            tier.max_seamiles_exclusive,
            tier.crew_count,
        ]);
    });

    // Leaderboards

    const leaderboardTypes: LeaderboardType[] = [
        "ships",
        "companies",
        "crew",
    ];

    leaderboardTypes.forEach((type) => {
        rows.push([]);
        rows.push([`${type.toUpperCase()} LEADERBOARD`]);

        rows.push([
            "Rank",
            "Name",
            "Description",
            "Lifetime SeaMiles Earned",
        ]);

        getLeaderboardRows(fleet, type).forEach((row) => {
            rows.push([
                row.rank,
                row.name,
                row.description,
                row.miles,
            ]);
        });
    });

    // Escape CSV values and prevent formula injection.

    const escapeCsv = (value: CsvValue): string => {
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

    link.download = `seamiles-report-${new Date()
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
    // CURRENT USER
    // ==================================================

    const currentUser = getDecodedToken();

    const userId = currentUser?.user_id;

    const roleId = Number(currentUser?.role_id);

    const isSuperAdmin = roleId === 1;

    const isCompanyAdmin = roleId === 2;

    const canViewFleet =
        isSuperAdmin || isCompanyAdmin;

    const userCompanyId = String(
        currentUser?.company_id ?? ""
    );

    // ==================================================
    // FILTERS
    // ==================================================

    const [companyId, setCompanyId] = useState("");

    const [shipId, setShipId] = useState("");

    const [refreshCount, setRefreshCount] = useState(0);

    const effectiveCompanyId = isCompanyAdmin
        ? userCompanyId
        : companyId;

    const canLoadFleet =
        Boolean(userId) &&
        canViewFleet &&
        (!isCompanyAdmin || Boolean(userCompanyId));

    // ==================================================
    // FETCH COMPANY OPTIONS
    // ==================================================

    const loadCompanies = useCallback(
        (signal: AbortSignal) =>
            fetchCompanyOptions(signal),
        []
    );

    const companiesState = useResource<Option[]>(
        `companies:${userId}:${refreshCount}`,
        loadCompanies,
        Boolean(userId) && isSuperAdmin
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

    const shipsState = useResource<Option[]>(
        `ships:${userId}:${effectiveCompanyId}:${refreshCount}`,
        loadShips,
        canLoadFleet
    );

    const companies = companiesState.data ?? [];

    const ships = shipsState.data ?? [];

    // ==================================================
    // FETCH PERSONAL WALLET
    //
    // Independent of company and vessel filters.
    // ==================================================

    const loadWallet = useCallback(
        (signal: AbortSignal) =>
            getMySeaMilesWallet(signal),
        []
    );

    const walletState = useResource<SeaMilesWallet>(
        `wallet:${userId}:${refreshCount}`,
        loadWallet,
        Boolean(userId)
    );

    // ==================================================
    // FETCH FLEET SEAMILES ANALYTICS
    // ==================================================

    const query = buildSeaMilesQuery({
        companyId: effectiveCompanyId || null,
        shipId: shipId || null,
    });

    const loadFleet = useCallback(
        (signal: AbortSignal) =>
            getSeaMilesEngagement(query, signal),
        [query]
    );

    const fleetState = useResource<SeaMilesFleet>(
        `fleet:${userId}:${roleId}:${query}:${refreshCount}`,
        loadFleet,
        canLoadFleet
    );

    const wallet = walletState.data;

    const fleet = fleetState.data;

    const summary = fleet?.summary;

    // ==================================================
    // FILTER HANDLERS
    // ==================================================

    const handleCompanyChange = (
        selectedCompanyId: string
    ) => {
        setCompanyId(selectedCompanyId);

        // Reset vessel when the company changes.

        setShipId("");
    };

    const handleRefresh = () => {
        setRefreshCount((previous) => previous + 1);
    };

    const isLoading =
        walletState.status === "loading" ||
        fleetState.status === "loading" ||
        companiesState.status === "loading" ||
        shipsState.status === "loading";

    const hasError = [
        walletState.status,
        fleetState.status,
        companiesState.status,
        shipsState.status,
    ].includes("error");

    // ==================================================
    // AUTHENTICATION CHECK
    // ==================================================

    if (!userId) {
        return (
            <div className="p-6">
                <Message>
                    Please log in to view your SeaMiles account.
                </Message>
            </div>
        );
    }

    // ==================================================
    // PAGE UI
    // ==================================================

    return (
        <main
            className="
                min-h-screen
                w-full
                bg-white
                px-4 py-6
                text-slate-800
                sm:px-6
                lg:px-8
            "
        >
            <div className="mx-auto max-w-[1600px] space-y-5">

                {/* =========================================
                    PAGE HEADER
                ========================================= */}

                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                            SeaMiles account
                        </h1>

                        <p className="mt-1.5 text-sm text-slate-500">
                            Rewards for training and safe work on board
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={handleRefresh}
                        disabled={isLoading}
                        className="
                            rounded-md
                            border border-slate-200
                            bg-white
                            px-4 py-2
                            text-sm
                            font-medium
                            text-slate-700
                            transition-colors
                            hover:bg-slate-50
                            disabled:cursor-not-allowed
                            disabled:opacity-50
                        "
                    >
                        {isLoading
                            ? "Loading..."
                            : "Refresh"}
                    </button>
                </div>

                {/* =========================================
                    COMPANY AND VESSEL FILTERS
                ========================================= */}

                {canViewFleet && (
                    <div className="flex flex-wrap items-center gap-4">

                        {/* Company filter */}

                        <div className="flex w-full items-center gap-3 sm:w-auto">
                            <label
                                htmlFor="seamiles-company"
                                className="shrink-0 text-sm font-medium text-slate-700"
                            >
                                Company
                            </label>

                            <select
                                id="seamiles-company"
                                value={effectiveCompanyId}
                                disabled={
                                    !isSuperAdmin ||
                                    companiesState.status === "loading"
                                }
                                onChange={(event) =>
                                    handleCompanyChange(
                                        event.target.value
                                    )
                                }
                                className="
                                    min-w-0
                                    flex-1
                                    rounded-md
                                    border border-slate-200
                                    bg-white
                                    px-3 py-2.5
                                    text-sm
                                    text-slate-700
                                    outline-none
                                    focus:border-teal-500
                                    focus:ring-2
                                    focus:ring-teal-100
                                    disabled:bg-slate-50
                                    sm:w-60
                                "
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

                        {/* Vessel filter */}

                        <div className="flex w-full items-center gap-3 sm:w-auto">
                            <label
                                htmlFor="seamiles-vessel"
                                className="shrink-0 text-sm font-medium text-slate-700"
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
                                    setShipId(event.target.value)
                                }
                                className="
                                    min-w-0
                                    flex-1
                                    rounded-md
                                    border border-slate-200
                                    bg-white
                                    px-3 py-2.5
                                    text-sm
                                    text-slate-700
                                    outline-none
                                    focus:border-teal-500
                                    focus:ring-2
                                    focus:ring-teal-100
                                    disabled:bg-slate-50
                                    sm:w-60
                                "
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

                        {/* Reset filters */}

                        {(companyId || shipId) && (
                            <button
                                type="button"
                                onClick={() => {
                                    setCompanyId("");
                                    setShipId("");
                                }}
                                className="text-sm font-medium text-teal-700 hover:underline"
                            >
                                Reset filters
                            </button>
                        )}
                    </div>
                )}

                {/* =========================================
                    ERROR MESSAGE
                ========================================= */}

                {hasError && (
                    <div
                        role="alert"
                        className="
                            rounded-md
                            border border-amber-200
                            bg-amber-50
                            px-4 py-3
                            text-sm
                            text-amber-800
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

                {/* =========================================
                    MY BALANCE
                ========================================= */}

                <Card>
                    <h2 className="text-lg font-semibold text-slate-900">
                        My balance
                    </h2>

                    <div className="mt-3 flex flex-wrap items-baseline gap-3">
                        <span
                            className="
                                text-4xl
                                font-semibold
                                tracking-tight
                                tabular-nums
                                text-[#123F41]
                            "
                        >
                            {walletState.status === "loading"
                                ? "..."
                                : formatMiles(
                                      wallet?.total_seamiles
                                  )}
                        </span>

                        <span className="text-sm text-slate-600">
                            SeaMiles on your own Fathom account
                        </span>
                    </div>
                </Card>

                {/* =========================================
                    HOW IT WORKS
                ========================================= */}

                <Card>
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex flex-wrap items-center gap-3">
                            <h2 className="text-lg font-semibold text-slate-900">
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
                                className="
                                    rounded-md
                                    border border-slate-300
                                    bg-white
                                    px-4 py-2.5
                                    text-sm
                                    font-medium
                                    text-slate-800
                                    transition-colors
                                    hover:bg-slate-50
                                    disabled:cursor-not-allowed
                                    disabled:opacity-50
                                "
                            >
                                Export miles
                            </button>
                        )}
                    </div>

                    <p className="mt-4 text-sm leading-7 text-slate-600">
                        A reward scheme that turns training and
                        professional development into SeaMiles.
                        The totals shown below reflect earnings and
                        deductions already recorded in Fathom.
                        Reward redemption and additional benefits
                        are proposed for future implementation.
                    </p>
                </Card>

                {/* =========================================
                    FOUR KPI CARDS
                ========================================= */}

                {canViewFleet && (
                    <Card>
                        <div
                            className="
                                grid
                                grid-cols-1
                                gap-6
                                sm:grid-cols-2
                                xl:grid-cols-4
                            "
                        >
                            <KPI
                                label="Miles crew hold"
                                value={
                                    fleetState.status === "loading"
                                        ? "..."
                                        : formatNumber(
                                              summary?.total_seamiles_held
                                          )
                                }
                                description="Current recorded crew balances"
                                color="text-[#24695C]"
                            />

                            <KPI
                                label="People with miles"
                                value={
                                    fleetState.status === "loading"
                                        ? "..."
                                        : formatNumber(
                                              summary?.people_with_seamiles
                                          )
                                }
                                description={`of ${formatNumber(
                                    summary?.total_crew
                                )} crew`}
                                color="text-[#245B63]"
                            />

                            <KPI
                                label="Average for those with miles"
                                value={
                                    fleetState.status === "loading"
                                        ? "..."
                                        : formatNumber(
                                              summary?.average_seamiles_held
                                          )
                                }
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
                                description={`${
                                    summary?.not_ready_crew != null
                                        ? formatNumber(
                                              summary.not_ready_crew
                                          )
                                        : "—"
                                } of ${formatNumber(
                                    summary?.readiness_total
                                )} crew`}
                                color="text-[#A34E38]"
                            />
                        </div>
                    </Card>
                )}

                {/* =========================================
                    HOW CREW EARN MILES
                ========================================= */}

                <EarningRules />

                {/* =========================================
                    FIVE TIERS
                ========================================= */}

                {canViewFleet && (
                    <FiveTiers
                        fleet={fleet}
                        status={fleetState.status}
                    />
                )}

                {/* =========================================
                    LEADERBOARD + REWARDS + LIMITS
                ========================================= */}

                <div
                    className={`
                        grid
                        grid-cols-1
                        gap-5
                        items-start
                        ${
                            canViewFleet
                                ? "xl:grid-cols-2"
                                : ""
                        }
                    `}
                >

                    {/* Left column */}

                    {canViewFleet && (
                        <Leaderboard
                            fleet={fleet}
                            status={fleetState.status}
                        />
                    )}

                    {/* Right column */}

                    <div className="space-y-5">
                        <InformationTable
                            title="What miles can buy"
                            rows={REWARDS}
                            proposed
                        />

                        <InformationTable
                            title="Limits"
                            rows={LIMITS}
                        />
                    </div>
                </div>

                {/* =========================================
                    SIX WAYS TO LIFT ENGAGEMENT
                ========================================= */}

                <EngagementStrategies />

            </div>
        </main>
    );
};

export default SeaMilesPage;