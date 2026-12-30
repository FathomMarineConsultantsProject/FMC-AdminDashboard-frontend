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
    getSeaMilesRules,
    updateSeaMilesRule,
} from "./services/api";

import type {
    Option,
    SeaMilesWallet,
    SeaMilesFleet,
    SeaMilesRule,
    SeaMilesEventType,
    SeaMilesRulesData,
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
// SHARED UI STYLES
// ======================================================

const BUTTON_STYLE = `
    rounded-md
    border border-[#C8DAEE]
    bg-white
    px-4 py-2.5
    text-[18px]
    font-medium
    text-slate-700
    transition-colors
    hover:bg-blue-50
    disabled:cursor-not-allowed
    disabled:opacity-50
`;

const SELECT_STYLE = `
    min-w-0
    flex-1
    rounded-md
    border border-[#D6E5F3]
    bg-white
    px-3 py-3
    text-[18px]
    text-slate-700
    outline-none
    focus:border-teal-500
    focus:ring-2
    focus:ring-teal-100
    disabled:bg-slate-50
    sm:w-60
`;

const TABLE_WRAPPER_STYLE = `
    overflow-x-auto
    rounded-md
    border border-[#D6E5F3]
    bg-white
`;

const TABLE_STYLE = `
    w-full
    min-w-[760px]
    border-collapse
    bg-white
    text-left
`;

const TABLE_HEADER_STYLE = `
    bg-[#F4FAFC]
    border-b border-[#D6E5F3]
`;

const TABLE_ROW_STYLE = `
    bg-white
    border-b border-[#D6E5F3]
    last:border-b-0
    text-[18px]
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
// FIVE TIERS
// Population counts are fetched from the backend.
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
        maximumFractionDigits: Math.max(
            decimals,
            2
        ),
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

    // Prevent stale data when filters change.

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
// SOLID #F4FAFC BACKGROUND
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
            border border-[#D6E5F3]
            bg-[#F4FAFC]
            p-5 sm:p-6
            text-[18px]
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
    <div className="
        mb-5
        flex
        flex-wrap
        items-center
        justify-between
        gap-3
    ">

        <h2 className="
            text-[22px]
            font-semibold
            leading-snug
            text-slate-900
        ">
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
        rounded
        border border-[#D6E5F3]
        bg-[#E4EFFA]
        px-2.5 py-1
        text-[16px]
        font-medium
        text-slate-600
    ">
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
            px-4 py-2.5
            text-[16px]
            sm:text-[18px]
            font-medium
            transition-colors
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
        rounded-md
        border border-[#D6E5F3]
        bg-[#F4FAFC]
        px-4 py-6
        text-center
        text-[18px]
        text-slate-600
    ">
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

        <p className="text-[18px] font-medium text-slate-700">
            {label}
        </p>

        <div
            className={`
                mt-2
                text-[38px]
                font-semibold
                tracking-tight
                leading-tight
                tabular-nums
                ${color}
            `}
        >
            {value}
        </div>

        <p className="
            mt-2
            text-[16px]
            leading-relaxed
            text-slate-500
        ">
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

    // ==================================================
    // SHIP LEADERBOARD
    // ==================================================

    if (type === "ships") {
        return (fleet.leaderboards.ships ?? [])
            .map((row) => ({
                id: String(row.ship_id),

                rank: Number(row.rank),

                name:
                    row.ship_name ||
                    "Unnamed vessel",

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

    // ==================================================
    // COMPANY LEADERBOARD
    // ==================================================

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

    // ==================================================
    // CREW LEADERBOARD
    // ==================================================

    return (fleet.leaderboards.crew ?? [])
        .map((row) => ({
            id: String(row.user_id),

            rank: Number(row.rank),

            name:
                row.full_name ||
                `Crew #${row.user_id}`,

            description: [
                row.crew_rank,
                row.ship_name ||
                row.company_name,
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
// WHITE ROWS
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

    const rows = getLeaderboardRows(
        fleet,
        type
    );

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

            ) : status === "error" ||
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
                    overflow-hidden
                    rounded-md
                    border border-[#D6E5F3]
                    bg-white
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
                                    items-center
                                    gap-x-3 gap-y-2
                                    bg-white
                                    px-4 py-3
                                "
                            >

                                {/* Rank */}

                                <span className="text-[18px] text-slate-500">
                                    {row.rank}
                                </span>

                                {/* Name and description */}

                                <div className="min-w-0">

                                    <p className="
                                        break-words
                                        text-[18px]
                                        font-medium
                                        text-slate-800
                                    ">
                                        {row.name}
                                    </p>

                                    {row.description && (
                                        <p className="
                                            text-[16px]
                                            leading-relaxed
                                            text-slate-500
                                        ">
                                            {row.description}
                                        </p>
                                    )}

                                </div>

                                {/* Progress bar */}

                                <div
                                    aria-hidden="true"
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
                                        bg-[#DDE8F2]
                                    "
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

                                {/* Total miles */}

                                <div className="
                                    col-start-3
                                    row-start-1
                                    sm:col-start-4
                                    text-right
                                    text-[18px]
                                    font-semibold
                                    tabular-nums
                                    text-slate-800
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
                grid
                grid-cols-1
                sm:grid-cols-2
                lg:grid-cols-3
                xl:grid-cols-5
                gap-5
            ">

                {TIERS.map((tier) => {

                    const distribution =
                        fleet?.tier_distribution?.find(
                            (row) =>
                                Number(row.tier_id) === tier.id
                        );

                    const count =
                        distribution?.crew_count ??
                        null;

                    const min =
                        distribution?.min_seamiles != null
                            ? Number(
                                distribution.min_seamiles
                            )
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

                            {/* Tier population */}

                            <div
                                className={`
                                    min-h-[130px]
                                    rounded
                                    px-3.5 py-3
                                    ${tier.color}
                                `}
                            >

                                <p className="
                                    text-[16px]
                                    font-medium
                                    leading-relaxed
                                ">
                                    Tier {tier.id},{" "}
                                    {formatTierRange(min, max)}
                                </p>

                                <p className="
                                    mt-1
                                    text-[32px]
                                    font-semibold
                                    tabular-nums
                                ">
                                    {status === "loading"
                                        ? "..."
                                        : formatNumber(count)}
                                </p>

                                <p className="mt-0.5 text-[16px]">
                                    people today
                                </p>

                            </div>

                            {/* Tier details */}

                            <div className="space-y-3 pt-4">

                                <div>

                                    <h3 className="
                                        text-[18px]
                                        font-semibold
                                        leading-relaxed
                                        text-slate-900
                                    ">
                                        {tier.name}
                                    </h3>

                                    <p className="
                                        mt-1
                                        text-[18px]
                                        text-slate-600
                                    ">
                                        {tier.subtitle}
                                    </p>

                                </div>

                                <div>

                                    <p className="
                                        text-[16px]
                                        font-semibold
                                        text-slate-900
                                    ">
                                        To unlock
                                    </p>

                                    <p className="
                                        mt-1
                                        text-[18px]
                                        leading-relaxed
                                        text-slate-600
                                    ">
                                        {track === "deck"
                                            ? tier.deck
                                            : tier.engine}
                                    </p>

                                </div>

                                <div>

                                    <p className="
                                        text-[16px]
                                        font-semibold
                                        text-slate-900
                                    ">
                                        Perks
                                    </p>

                                    <p className="
                                        mt-1
                                        text-[18px]
                                        leading-relaxed
                                        text-slate-600
                                    ">
                                        {tier.perks}
                                    </p>

                                </div>

                            </div>

                        </article>
                    );
                })}

            </div>

            <p className="
                mt-6
                border-t border-[#D6E5F3]
                pt-4
                text-[16px]
                leading-relaxed
                text-slate-500
            ">
                Tiers are calculated using lifetime SeaMiles
                earned. Deck and engine tracks share the
                same thresholds and crew counts. Achievement
                requirements and perks are proposed and
                are not automatically activated.
            </p>

        </Card>
    );
};

// ======================================================
// DYNAMIC EARNING RULES
// GLOBAL + COMPANY-SPECIFIC CONFIGURATION
// ======================================================

interface EarningRulesProps {
    companyId: string;
    refreshCount: number;
    isSuperAdmin: boolean;
}

const EarningRules = ({
    companyId,
    refreshCount,
    isSuperAdmin,
}: EarningRulesProps) => {

    // ==================================================
    // EDITING STATE
    // ==================================================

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
    // FETCH GLOBAL OR COMPANY-SPECIFIC RULES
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
    // GLOBAL AND COMPANY-SPECIFIC PERMISSIONS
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

    // ==================================================
    // START EDITING A RULE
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

        setEditingEvent(
            rule.event_type
        );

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
    // SAVE GLOBAL OR COMPANY-SPECIFIC RULE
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

        // Only Superadmin can update global rules.

        if (
            targetCompanyId === null &&
            !isGlobalRule
        ) {
            setSaveError(
                "Only Superadmin can update global SeaMiles rules."
            );

            return;
        }

        setSaveError("");

        setSuccessMessage("");

        const trimmedValue =
            editedMiles.trim();

        // ==================================================
        // VALIDATE SEAMILES VALUE
        // ==================================================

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

        const amount = Number(
            trimmedValue
        );

        if (
            !Number.isFinite(amount) ||
            Math.abs(amount) > 99999999.99
        ) {
            setSaveError(
                "The SeaMiles amount is invalid."
            );

            return;
        }

        // ==================================================
        // VALIDATE AI DEDUCTION
        // ==================================================

        if (
            rule.event_type === "AI_USED" &&
            amount >= 0
        ) {
            setSaveError(
                "AI chatbot usage must have a negative SeaMiles value."
            );

            return;
        }

        // ==================================================
        // VALIDATE POSITIVE EARNING ACTIVITIES
        // ==================================================

        if (
            rule.event_type !== "AI_USED" &&
            amount <= 0
        ) {
            setSaveError(
                "Earning activities must have a positive SeaMiles value."
            );

            return;
        }

        // ==================================================
        // UPDATE RULE
        // ==================================================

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
                    ? "Global SeaMiles rule updated successfully."
                    : "Company SeaMiles rule updated successfully."
            );

            // Reload rules from backend.

            setReloadCount(
                (previous) => previous + 1
            );

        } catch (error) {

            console.error(
                "Failed to update SeaMiles rule:",
                error
            );

            setSaveError(
                getErrorMessage(
                    error,
                    "Failed to update SeaMiles rule. Please try again."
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

            {/* SECTION HEADING */}

            <SectionHeading title="How crew earn SeaMiles (SM)">

                {canEdit && (
                    <span
                        className={`
                            rounded-md
                            border
                            px-3 py-1.5
                            text-[16px]
                            font-medium
                            ${
                                isGlobalRule
                                    ? "border-blue-200 bg-blue-100 text-blue-700"
                                    : "border-teal-200 bg-teal-50 text-teal-700"
                            }
                        `}
                    >
                        {isGlobalRule
                            ? "Global default rules"
                            : "Company-specific rules"}
                    </span>
                )}

            </SectionHeading>

            {/* GLOBAL DEFAULT RULES INFORMATION */}

            {isGlobalRule && (
                <div className="
                    mb-5
                    rounded-md
                    border border-blue-200
                    bg-white
                    px-4 py-3
                    text-[16px]
                    leading-relaxed
                    text-blue-800
                ">

                    <p className="font-semibold">
                        Global SeaMiles configuration
                    </p>

                    <p className="mt-1">
                        You are managing the global default
                        SeaMiles rules. Changes apply to all
                        companies that do not have a
                        company-specific configuration.
                        Existing company overrides and
                        previously earned SeaMiles remain
                        unchanged.
                    </p>

                </div>
            )}

            {/* COMPANY-SPECIFIC INFORMATION */}

            {canEdit && !isGlobalRule && (
                <div className="
                    mb-5
                    rounded-md
                    border border-teal-200
                    bg-white
                    px-4 py-3
                    text-[16px]
                    leading-relaxed
                    text-teal-800
                ">

                    <p className="font-semibold">
                        Company SeaMiles configuration
                    </p>

                    <p className="mt-1">
                        Changes apply only to this company
                        and override the global default
                        values for future transactions.
                    </p>

                </div>
            )}

            {/* SAVE SUCCESS */}

            {successMessage && (
                <div
                    role="status"
                    className="
                        mb-4
                        rounded-md
                        border border-green-200
                        bg-green-50
                        px-4 py-3
                        text-[16px]
                        text-green-700
                    "
                >
                    {successMessage}
                </div>
            )}

            {/* SAVE ERROR */}

            {saveError && (
                <div
                    role="alert"
                    className="
                        mb-4
                        rounded-md
                        border border-red-200
                        bg-red-50
                        px-4 py-3
                        text-[16px]
                        text-red-700
                    "
                >
                    {saveError}
                </div>
            )}

            {/* LOADING AND ERROR STATES */}

            {rulesState.status === "loading" ? (

                <Message>
                    Loading SeaMiles earning rules...
                </Message>

            ) : rulesState.status === "error" ? (

                <div className="space-y-4">

                    <Message>
                        Unable to load SeaMiles earning rules.
                    </Message>

                    <button
                        type="button"
                        onClick={handleRetry}
                        className={BUTTON_STYLE}
                    >
                        Retry
                    </button>

                </div>

            ) : rules.length === 0 ? (

                <Message>
                    No SeaMiles earning rules are available.
                </Message>

            ) : (

                // ==========================================
                // EARNING RULES TABLE
                // WHITE ROWS
                // ==========================================

                <div className={TABLE_WRAPPER_STYLE}>

                    <table className={TABLE_STYLE}>

                        {/* TABLE HEADER */}

                        <thead className={TABLE_HEADER_STYLE}>

                            <tr className="
                                text-[16px]
                                font-semibold
                                text-slate-700
                            ">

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

                                {canEdit && (
                                    <th className="px-4 py-4 text-right">
                                        Action
                                    </th>
                                )}

                            </tr>

                        </thead>

                        {/* TABLE BODY */}

                        <tbody className="bg-white">

                            {rules.map((rule) => {

                                const isEditing =
                                    editingEvent === rule.event_type;

                                const pillarColor =
                                    PILLAR_COLORS[rule.pillar] ||
                                    "bg-slate-100 text-slate-700";

                                const milesColor =
                                    Number(rule.seamiles) < 0
                                        ? "text-red-600"
                                        : "text-teal-700";

                                return (
                                    <tr
                                        key={rule.event_type}
                                        className={TABLE_ROW_STYLE}
                                    >

                                        {/* PILLAR */}

                                        <td className="px-4 py-5">

                                            <span
                                                className={`
                                                    inline-flex
                                                    rounded-full
                                                    px-3 py-1
                                                    text-[16px]
                                                    font-semibold
                                                    ${pillarColor}
                                                `}
                                            >
                                                {rule.pillar}
                                            </span>

                                        </td>

                                        {/* ACTIVITY */}

                                        <td className="
                                            px-4 py-5
                                            font-medium
                                            text-slate-800
                                        ">
                                            {rule.activity}
                                        </td>

                                        {/* SEAMILES */}

                                        <td className="px-4 py-5 text-center">

                                            {isEditing && canEdit ? (

                                                <input
                                                    type="text"
                                                    inputMode="decimal"
                                                    aria-label={`SeaMiles for ${rule.activity}`}
                                                    autoFocus
                                                    value={editedMiles}
                                                    disabled={isSaving}
                                                    onChange={(event) =>
                                                        setEditedMiles(
                                                            event.target.value
                                                        )
                                                    }
                                                    onKeyDown={(event) => {

                                                        if (event.key === "Enter") {
                                                            event.preventDefault();

                                                            void handleSave(rule);
                                                        }

                                                        if (event.key === "Escape") {
                                                            handleCancel();
                                                        }
                                                    }}
                                                    className="
                                                        w-32
                                                        rounded-md
                                                        border border-teal-300
                                                        bg-white
                                                        px-3 py-2
                                                        text-center
                                                        text-[18px]
                                                        font-semibold
                                                        text-slate-800
                                                        outline-none
                                                        focus:border-teal-500
                                                        focus:ring-2
                                                        focus:ring-teal-100
                                                        disabled:opacity-50
                                                    "
                                                />

                                            ) : (

                                                <div>

                                                    <span
                                                        className={`
                                                            font-semibold
                                                            tabular-nums
                                                            ${milesColor}
                                                        `}
                                                    >
                                                        {formatSignedMiles(
                                                            rule.seamiles
                                                        )}
                                                    </span>

                                                    {/* RULE SOURCE */}

                                                    {canEdit && (
                                                        <p className="
                                                            mt-1
                                                            whitespace-nowrap
                                                            text-[13px]
                                                            text-slate-500
                                                        ">
                                                            {isGlobalRule
                                                                ? "Global default"
                                                                : rule.source === "COMPANY"
                                                                    ? "Company override"
                                                                    : "Inherited global value"}
                                                        </p>
                                                    )}

                                                    {/* GLOBAL VALUE FOR OVERRIDES */}

                                                    {!isGlobalRule &&
                                                        canEdit &&
                                                        rule.source === "COMPANY" && (
                                                            <p className="
                                                                mt-1
                                                                whitespace-nowrap
                                                                text-[13px]
                                                                text-slate-500
                                                            ">
                                                                Global:{" "}
                                                                {formatSignedMiles(
                                                                    rule.default_seamiles
                                                                )}
                                                            </p>
                                                        )}

                                                </div>

                                            )}

                                        </td>

                                        {/* RULE DESCRIPTION */}

                                        <td className="
                                            px-4 py-5
                                            leading-relaxed
                                            text-slate-600
                                        ">
                                            {rule.rule}
                                        </td>

                                        {/* ACTIONS */}

                                        {canEdit && (

                                            <td className="px-4 py-5">

                                                {isEditing ? (

                                                    <div className="
                                                        flex
                                                        items-center
                                                        justify-end
                                                        gap-2
                                                    ">

                                                        {/* SAVE BUTTON */}

                                                        <button
                                                            type="button"
                                                            disabled={isSaving}
                                                            onClick={() =>
                                                                void handleSave(rule)
                                                            }
                                                            className="
                                                                rounded-md
                                                                bg-[#0B7285]
                                                                px-4 py-2
                                                                text-[16px]
                                                                font-semibold
                                                                text-white
                                                                transition-colors
                                                                hover:bg-[#095C6B]
                                                                disabled:cursor-not-allowed
                                                                disabled:opacity-50
                                                            "
                                                        >
                                                            {isSaving
                                                                ? "Saving..."
                                                                : "Save"}
                                                        </button>

                                                        {/* CANCEL BUTTON */}

                                                        <button
                                                            type="button"
                                                            disabled={isSaving}
                                                            onClick={handleCancel}
                                                            className="
                                                                rounded-md
                                                                border border-slate-300
                                                                bg-white
                                                                px-3 py-2
                                                                text-[16px]
                                                                font-medium
                                                                text-slate-700
                                                                hover:bg-slate-100
                                                                disabled:cursor-not-allowed
                                                                disabled:opacity-50
                                                            "
                                                        >
                                                            Cancel
                                                        </button>

                                                    </div>

                                                ) : (

                                                    <div className="flex justify-end">

                                                        {/* EDIT BUTTON */}

                                                        <button
                                                            type="button"
                                                            disabled={
                                                                isSaving ||
                                                                editingEvent !== null
                                                            }
                                                            onClick={() =>
                                                                handleEdit(rule)
                                                            }
                                                            className="
                                                                inline-flex
                                                                items-center
                                                                justify-center
                                                                gap-2
                                                                rounded-md
                                                                border border-[#B7D7E2]
                                                                bg-white
                                                                px-3.5 py-2
                                                                text-[16px]
                                                                font-medium
                                                                text-[#0B7285]
                                                                transition-colors
                                                                hover:border-teal-400
                                                                hover:bg-teal-50
                                                                disabled:cursor-not-allowed
                                                                disabled:opacity-40
                                                            "
                                                        >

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

                                                            Edit

                                                        </button>

                                                    </div>

                                                )}

                                            </td>
                                        )}

                                    </tr>
                                );
                            })}

                        </tbody>

                    </table>

                </div>

            )}

        </Card>
    );
};

// ======================================================
// REUSABLE INFORMATION TABLE
// WHITE ROWS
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

            {proposed && (
                <ProposedLabel />
            )}

        </SectionHeading>

        <div className="
            overflow-hidden
            rounded-md
            border border-[#D6E5F3]
            bg-white
            divide-y divide-[#D6E5F3]
        ">

            {rows.map((row) => (

                <div
                    key={row.title}
                    className="
                        grid
                        grid-cols-1
                        sm:grid-cols-[42%_1fr]
                        gap-1 sm:gap-4
                        bg-white
                        px-4 py-4
                        text-[18px]
                    "
                >

                    <p className="
                        font-medium
                        text-slate-800
                    ">
                        {row.title}
                    </p>

                    <p className="
                        leading-relaxed
                        text-slate-600
                    ">
                        {row.description}
                    </p>

                </div>

            ))}

        </div>

    </Card>
);

// ======================================================
// SIX WAYS TO LIFT ENGAGEMENT
// WHITE TABLE ROWS
// ======================================================

const EngagementStrategies = () => (
    <Card>

        <SectionHeading title="Six ways to lift engagement" />

        <div className={TABLE_WRAPPER_STYLE}>

            <table className={TABLE_STYLE}>

                {/* TABLE HEADER */}

                <thead className={TABLE_HEADER_STYLE}>

                    <tr className="
                        text-[16px]
                        font-semibold
                        text-slate-700
                    ">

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

                {/* TABLE BODY */}

                <tbody className="bg-white">

                    {ENGAGEMENT_STRATEGIES.map(
                        (strategy) => (

                            <tr
                                key={strategy.title}
                                className={TABLE_ROW_STYLE}
                            >

                                <td className="
                                    px-4 py-4
                                    font-medium
                                    leading-relaxed
                                    text-slate-800
                                ">
                                    {strategy.title}
                                </td>

                                <td className="
                                    px-4 py-4
                                    leading-relaxed
                                    text-slate-600
                                ">
                                    {strategy.description}
                                </td>

                                <td className="
                                    px-4 py-4
                                    leading-relaxed
                                    text-slate-700
                                ">
                                    {strategy.improve}
                                </td>

                            </tr>

                        )
                    )}

                </tbody>

            </table>

        </div>

    </Card>
);

// ======================================================
// EXPORT SEAMILES AS CSV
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
    // ESCAPE CSV VALUES AND PREVENT FORMULA INJECTION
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
    // CURRENT USER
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

    const canLoadFleet =
        Boolean(userId) &&
        canViewFleet &&
        (
            !isCompanyAdmin ||
            Boolean(userCompanyId)
        );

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
    // INDEPENDENT OF FLEET FILTERS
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
    // FETCH FLEET SEAMILES ANALYTICS
    // ==================================================

    const query = buildSeaMilesQuery({
        companyId:
            effectiveCompanyId || null,

        shipId:
            shipId || null,
    });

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

        setCompanyId(
            selectedCompanyId
        );

        // Reset vessel selection when company changes.

        setShipId("");
    };

    // ==================================================
    // REFRESH PAGE DATA
    // ==================================================

    const handleRefresh = () => {

        setRefreshCount(
            (previous) => previous + 1
        );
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
    // KPI FORMATTER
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
    // PAGE UI
    // ==================================================

    return (
        <main className="
            min-h-screen
            w-full
            bg-white
            px-4 py-6
            text-[18px]
            text-slate-800
            sm:px-6
            lg:px-8
        ">

            <div className="
                mx-auto
                max-w-[1600px]
                space-y-5
            ">

                {/* ======================================
                    PAGE HEADER
                ====================================== */}

                <div className="
                    flex
                    flex-wrap
                    items-start
                    justify-between
                    gap-4
                ">

                    <div>

                        <h1 className="
                            text-[32px]
                            sm:text-[34px]
                            font-bold
                            tracking-tight
                            text-slate-900
                        ">
                            SeaMiles account
                        </h1>

                        <p className="
                            mt-1.5
                            text-[18px]
                            text-slate-500
                        ">
                            Rewards for training and
                            safe work on board
                        </p>

                    </div>

                    <button
                        type="button"
                        onClick={handleRefresh}
                        disabled={isLoading}
                        className="
                            rounded-md
                            border border-[#D6E5F3]
                            bg-[#F4FAFC]
                            px-4 py-2.5
                            text-[18px]
                            font-medium
                            text-slate-700
                            transition-colors
                            hover:bg-blue-100
                            disabled:cursor-not-allowed
                            disabled:opacity-50
                        "
                    >
                        {isLoading
                            ? "Loading..."
                            : "Refresh"}
                    </button>

                </div>

                {/* ======================================
                    COMPANY AND VESSEL FILTERS
                ====================================== */}

                {canViewFleet && (

                    <div className="
                        flex
                        flex-wrap
                        items-center
                        gap-4
                    ">

                        {/* COMPANY FILTER */}

                        <div className="
                            flex
                            w-full
                            items-center
                            gap-3
                            sm:w-auto
                        ">

                            <label
                                htmlFor="seamiles-company"
                                className="
                                    shrink-0
                                    text-[18px]
                                    font-medium
                                    text-slate-700
                                "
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
                                            {companiesState.status ===
                                                "loading"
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
                            flex
                            w-full
                            items-center
                            gap-3
                            sm:w-auto
                        ">

                            <label
                                htmlFor="seamiles-vessel"
                                className="
                                    shrink-0
                                    text-[18px]
                                    font-medium
                                    text-slate-700
                                "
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
                                    text-[18px]
                                    font-medium
                                    text-teal-700
                                    hover:underline
                                "
                            >
                                Reset filters
                            </button>

                        )}

                    </div>

                )}

                {/* ======================================
                    ERROR MESSAGE
                ====================================== */}

                {hasError && (

                    <div
                        role="alert"
                        className="
                            rounded-md
                            border border-amber-200
                            bg-amber-50
                            px-4 py-3
                            text-[18px]
                            text-amber-800
                        "
                    >
                        Some SeaMiles information is
                        temporarily unavailable.
                        Please refresh the page.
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

                    <h2 className="
                        text-[22px]
                        font-semibold
                        text-slate-900
                    ">
                        My balance
                    </h2>

                    <div className="
                        mt-3
                        flex
                        flex-wrap
                        items-baseline
                        gap-3
                    ">

                        <span className="
                            text-[44px]
                            font-semibold
                            tracking-tight
                            leading-tight
                            tabular-nums
                            text-[#123F41]
                        ">
                            {walletState.status === "loading"
                                ? "..."
                                : formatMiles(
                                    wallet?.total_seamiles
                                )}
                        </span>

                        <span className="
                            text-[18px]
                            text-slate-600
                        ">
                            SeaMiles on your own Fathom account
                        </span>

                    </div>

                </Card>

                {/* ======================================
                    HOW IT WORKS
                ====================================== */}

                <Card>

                    <div className="
                        flex
                        flex-wrap
                        items-center
                        justify-between
                        gap-4
                    ">

                        <div className="
                            flex
                            flex-wrap
                            items-center
                            gap-3
                        ">

                            <h2 className="
                                text-[22px]
                                font-semibold
                                text-slate-900
                            ">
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

                    <p className="
                        mt-4
                        text-[18px]
                        leading-8
                        text-slate-600
                    ">
                        A reward scheme that turns training and
                        professional development into SeaMiles.
                        The totals shown below reflect earnings
                        and deductions already recorded in
                        Fathom. Reward redemption and additional
                        benefits are proposed for future
                        implementation.
                    </p>

                </Card>

                {/* ======================================
                    FOUR KPIs
                ====================================== */}

                {canViewFleet && (

                    <Card>

                        <div className="
                            grid
                            grid-cols-1
                            gap-6
                            sm:grid-cols-2
                            xl:grid-cols-4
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
                    GLOBAL AND COMPANY-SPECIFIC RULES
                ====================================== */}

                <EarningRules
                    key={`earning-rules:${userId}:${roleId}:${userCompanyId}:${effectiveCompanyId}:${refreshCount}`}
                    companyId={
                        isSuperAdmin
                            ? effectiveCompanyId
                            : ""
                    }
                    refreshCount={refreshCount}
                    isSuperAdmin={isSuperAdmin}
                />

                {/* ======================================
                    FIVE TIERS
                ====================================== */}

                {canViewFleet && (

                    <FiveTiers
                        fleet={fleet}
                        status={fleetState.status}
                    />

                )}

                {/* ======================================
                    LEADERBOARD + REWARDS + LIMITS
                ====================================== */}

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

                    {/* LEFT COLUMN */}

                    {canViewFleet && (

                        <Leaderboard
                            fleet={fleet}
                            status={fleetState.status}
                        />

                    )}

                    {/* RIGHT COLUMN */}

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

                {/* ======================================
                    SIX WAYS TO LIFT ENGAGEMENT
                ====================================== */}

                <EngagementStrategies />

            </div>

        </main>
    );
};

export default SeaMilesPage;