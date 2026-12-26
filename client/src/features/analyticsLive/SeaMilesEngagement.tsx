import {
    useCallback,
    useEffect,
    useState,
} from "react";

import type { ReactNode } from "react";

import {
    getMySeaMilesWallet,
   // getSeaMilesEngagement,
   // buildSeaMilesQuery,
} from "./api";

import type {
   // SeaMilesFilters,
    SeaMilesWallet,
    SeaMilesFleet,
    SeaMilesTier,
    ShipLeaderboard,
} from "./api";

// =====================================================
// TYPES
// =====================================================

interface SeaMilesEngagementProps {
    userId: number | string;
    roleId: number;

    fleetData: SeaMilesFleet | null;
    fleetLoading: boolean;
    fleetError?: string | null;

    onRefreshFleet?: () => void | Promise<void>;

    currentBalance?: number | null;
}

interface ResourceState<T> {
    key: string;
    data: T | null;
    status: "loading" | "success" | "error" | "idle";
}

// =====================================================
// CONFIGURATION
// =====================================================

const PILLAR_COLORS: Record<string, string> = {
    Learn: "bg-violet-100 text-violet-700",
    Competency: "bg-blue-100 text-blue-700",
    Immersive: "bg-teal-100 text-teal-700",
    Assurance: "bg-amber-100 text-amber-800",
    Intelligence: "bg-pink-100 text-pink-700",
};

// Current implemented SeaMiles rules

const EARNING_RULES = [
    {
        pillar: "Learn",
        activity: "Complete a training course",
        miles: 0.5,
        rule: "Once per user per course",
    },
    {
        pillar: "Competency",
        activity: "Pass a linked assessment",
        miles: 0.5,
        rule: "Linked training must be completed",
    },
    {
        pillar: "Assurance",
        activity: "Receive a certificate",
        miles: 1,
        rule: "Once per issued certificate ID",
    },
    {
        pillar: "Intelligence",
        activity: "AI chatbot usage",
        miles: -1,
        rule: "Deducted per recorded chatbot query",
    },
];

// Additional rules not yet verified in the controller

const PLANNED_RULES = [
    {
        activity: "Incident converted into a training request",
        miles: 5,
    },
    {
        activity: "Anandam activity",
        miles: 2,
    },
    {
        activity: "Task completion",
        miles: 1,
    },
];

// Proposed tier definitions used only as a preview.
// Actual tier definitions come from the backend.

const DEFAULT_TIERS: SeaMilesTier[] = [
    {
        tier_id: 1,
        name: "The Explorer / The Curious Mind",
        min_seamiles: 0,
    },
    {
        tier_id: 2,
        name: "The Navigator of Knowledge",
        min_seamiles: 10,
    },
    {
        tier_id: 3,
        name: "The Specialist / Operations Expertise",
        min_seamiles: 25,
    },
    {
        tier_id: 4,
        name: "The Expert / Trouble Shooter / Fire Fighter",
        min_seamiles: 50,
    },
    {
        tier_id: 5,
        name: "The Master Commander with a Curious Mind",
        min_seamiles: 100,
    },
];

const TIER_DETAILS = [
    {
        icon: "◈",
        color: "bg-teal-600",
        border: "border-teal-500",
        text: "text-teal-700",
        label: "Foundation",
        deck: "Ship familiarisation & safety induction",
        engine: "Engine-room familiarisation & PPE",
    },
    {
        icon: "☸",
        color: "bg-blue-600",
        border: "border-blue-500",
        text: "text-blue-700",
        label: "Developing Knowledge",
        deck: "Passage planning & ECDIS basics",
        engine: "Watchkeeping routines & machinery basics",
    },
    {
        icon: "⚓",
        color: "bg-violet-600",
        border: "border-violet-500",
        text: "text-violet-700",
        label: "Skilled Professional",
        deck: "Cargo operations module set",
        engine: "Fuel, lube oil & purifier systems",
    },
    {
        icon: "★",
        color: "bg-amber-600",
        border: "border-amber-500",
        text: "text-amber-700",
        label: "Advanced Competency",
        deck: "Bridge resource management simulator",
        engine: "Engine-room resource management simulator",
    },
    {
        icon: "♛",
        color: "bg-yellow-700",
        border: "border-yellow-600",
        text: "text-yellow-800",
        label: "Leadership & Mastery",
        deck: "Command & emergency leadership",
        engine: "Chief Engineer plant management",
    },
];

const ENGAGEMENT_LEVERS = [
    {
        title: "Micro-modules that work offline",
        pillar: "Learn",
        description:
            "Short lessons that can be downloaded in port and synchronized when connectivity becomes available.",
        metric: "On-time completion",
    },
    {
        title: "Streaks and weekly ship challenges",
        pillar: "Learn",
        description:
            "Encourage consistent learning through personal learning streaks and shared vessel-level goals.",
        metric: "Weekly active learners",
    },
    {
        title: "Ship vs ship leaderboards",
        pillar: "Assurance",
        description:
            "Compare vessel-level SeaMiles earnings to encourage collaborative learning.",
        metric: "Vessel engagement",
    },
    {
        title: "Smart nudges",
        pillar: "Intelligence",
        description:
            "Remind crew members about pending training, upcoming assessments and overdue assignments.",
        metric: "Overdue assignments",
    },
    {
        title: "Incident-to-training",
        pillar: "Immersive",
        description:
            "Connect reported incidents to relevant training and monitor learning outcomes.",
        metric: "Incident-linked training",
    },
    {
        title: "Recognition from the Master",
        pillar: "Competency",
        description:
            "Recognize crew members and vessels demonstrating consistent professional development.",
        metric: "Assessment pass rate",
    },
];

// =====================================================
// HELPER FUNCTIONS
// =====================================================

const formatNumber = (value?: number | null) => {
    if (value == null || !Number.isFinite(Number(value))) {
        return "—";
    }

    return Number(value).toLocaleString("en-IN", {
        maximumFractionDigits: 2,
    });
};

const formatMiles = (value?: number | null) => {
    if (value == null || !Number.isFinite(Number(value))) {
        return "—";
    }

    return Number(value).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
};

const formatSignedMiles = (value?: number | null) => {
    if (value == null || !Number.isFinite(Number(value))) {
        return "—";
    }

    return `${Number(value) > 0 ? "+" : ""}${formatMiles(value)}`;
};

const calculatePercentage = (
    value?: number | null,
    total?: number | null
) => {
    if (
        value == null ||
        total == null ||
        !Number.isFinite(Number(value)) ||
        !Number.isFinite(Number(total)) ||
        Number(total) <= 0
    ) {
        return null;
    }

    return Math.round(
        (Number(value) / Number(total)) * 100
    );
};

const formatDate = (value?: string | null) => {
    if (!value) return null;

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return null;
    }

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Kolkata",
    });
};

// =====================================================
// REUSABLE DATA FETCHING HOOK
// =====================================================

const useResource = <T,>(
    loader: ((signal: AbortSignal) => Promise<T>) | null,
    key: string
): ResourceState<T> => {
    const [state, setState] = useState<ResourceState<T>>({
        key: "",
        data: null,
        status: "loading",
    });

    useEffect(() => {
        if (!loader) return;

        const controller = new AbortController();

        setState({
            key,
            data: null,
            status: "loading",
        });

        loader(controller.signal)
            .then((data) => {
                if (!controller.signal.aborted) {
                    setState({
                        key,
                        data,
                        status: "success",
                    });
                }
            })
            .catch(() => {
                if (!controller.signal.aborted) {
                    setState({
                        key,
                        data: null,
                        status: "error",
                    });
                }
            });

        return () => controller.abort();
    }, [loader, key]);

    if (!loader) {
        return {
            key,
            data: null,
            status: "idle",
        };
    }

    // Prevent an old company's data from being displayed
    // after a user or filter change.

    if (state.key !== key) {
        return {
            key,
            data: null,
            status: "loading",
        };
    }

    return state;
};

// =====================================================
// PILLAR BADGE
// =====================================================

const PillarBadge = ({ pillar }: { pillar: string }) => (
    <span
        className={`inline-flex rounded-full px-3 py-1
        text-xs font-semibold whitespace-nowrap
        ${
            PILLAR_COLORS[pillar] ||
            "bg-gray-100 text-gray-700"
        }`}
    >
        {pillar}
    </span>
);

// =====================================================
// KPI CARD
// =====================================================

interface KpiCardProps {
    title: string;
    value: ReactNode;
    description: string;
    background: string;
    valueColor?: string;
}

const KpiCard = ({
    title,
    value,
    description,
    background,
    valueColor = "text-slate-900",
}: KpiCardProps) => (
    <div className={`rounded-xl p-5 ${background}`}>
        <p className="text-sm font-medium text-slate-700">
            {title}
        </p>

        <div
            className={`mt-2 text-3xl font-bold
            tracking-tight ${valueColor}`}
        >
            {value}
        </div>

        <p className="mt-2 text-sm text-slate-600">
            {description}
        </p>
    </div>
);

// =====================================================
// PROGRESS BAR
// =====================================================

const ProgressBar = ({
    percentage,
    background = "bg-gray-100",
    color = "bg-teal-500",
    label,
}: {
    percentage?: number | null;
    background?: string;
    color?: string;
    label: string;
}) => {
    const valid =
        percentage != null &&
        Number.isFinite(Number(percentage));

    const progress = valid
        ? Math.max(0, Math.min(100, Number(percentage)))
        : 0;

    return (
        <div
            className={`h-2.5 w-full rounded-full
            overflow-hidden ${background}`}
            role="progressbar"
            aria-label={label}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={valid ? progress : undefined}
            aria-valuetext={!valid ? "Unavailable" : undefined}
        >
            <div
                className={`${color} h-full rounded-full
                transition-all duration-300`}
                style={{
                    width: `${progress}%`,
                }}
            />
        </div>
    );
};

// =====================================================
// SEAMILES PROGRESSION FLOW
// =====================================================

const SeaMilesFlow = () => {
    const steps = [
        {
            title: "Learn & Train",
            color: "bg-violet-700",
        },
        {
            title: "Earn SeaMiles",
            color: "bg-teal-700",
        },
        {
            title: "Climb Tiers",
            color: "bg-blue-700",
        },
        {
            title: "Build Competency",
            color: "bg-emerald-800",
        },
    ];

    return (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {steps.map((step, index) => (
                <div
                    key={step.title}
                    className="flex items-center gap-3"
                >
                    <div
                        className={`${step.color}
                        text-white rounded-xl p-5
                        min-h-[100px] flex-1 flex
                        flex-col justify-center`}
                    >
                        <span className="text-xs font-semibold uppercase">
                            Step {index + 1}
                        </span>

                        <h3 className="mt-1 text-lg font-bold">
                            {step.title}
                        </h3>
                    </div>

                    {index !== steps.length - 1 && (
                        <span
                            className="hidden lg:block text-2xl font-semibold"
                            aria-hidden="true"
                        >
                            →
                        </span>
                    )}
                </div>
            ))}
        </div>
    );
};

// =====================================================
// EARNING RULES
// =====================================================

const SeaMilesEarningRules = () => (
    <section className="min-w-0">
        <h3 className="mb-4 text-xl font-bold text-slate-900">
            How crew earn SeaMiles (SM)
        </h3>

        <div className="overflow-x-auto">
            <table className="w-full min-w-[500px] text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                    <tr>
                        <th className="p-3 font-semibold">
                            Pillar
                        </th>

                        <th className="p-3 font-semibold">
                            Activity
                        </th>

                        <th className="p-3 text-center font-semibold">
                            Miles
                        </th>

                        <th className="p-3 font-semibold">
                            Rule
                        </th>
                    </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                    {EARNING_RULES.map((rule) => (
                        <tr
                            key={rule.activity}
                            className="hover:bg-slate-50"
                        >
                            <td className="p-3">
                                <PillarBadge pillar={rule.pillar} />
                            </td>

                            <td className="p-3 font-medium text-slate-800">
                                {rule.activity}
                            </td>

                            <td
                                className={`p-3 text-center
                                font-bold whitespace-nowrap
                                ${
                                    rule.miles > 0
                                        ? "text-teal-700"
                                        : "text-red-600"
                                }`}
                            >
                                {formatSignedMiles(rule.miles)}
                            </td>

                            <td className="p-3 text-slate-600">
                                {rule.rule}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 text-xs">
            <span className="rounded-lg bg-slate-100 px-3 py-2">
                <strong>No duplicate rewards:</strong>{" "}
                Same recorded course, assessment or certificate ID
            </span>

            <span className="rounded-lg bg-slate-100 px-3 py-2">
                <strong>Complete journey:</strong> Up to 2 SM
            </span>

            <span className="rounded-lg bg-slate-100 px-3 py-2">
                <strong>Tier progression:</strong> Lifetime earned SM
            </span>
        </div>

        <details className="mt-4 rounded-lg border border-slate-200 p-3 text-sm">
            <summary className="cursor-pointer font-medium text-slate-700">
                Additional reward rules
            </summary>

            <div className="mt-3 space-y-3">
                {PLANNED_RULES.map((rule) => (
                    <div
                        key={rule.activity}
                        className="flex justify-between gap-3"
                    >
                        <span>{rule.activity}</span>

                        <span className="font-semibold whitespace-nowrap text-teal-700">
                            {formatSignedMiles(rule.miles)} SM
                        </span>
                    </div>
                ))}

                <p className="text-xs text-slate-500">
                    Award functions for these activities are
                    not yet verified.
                </p>
            </div>
        </details>
    </section>
);

// =====================================================
// SEAFARER WALLET
// =====================================================

interface WalletProps {
    wallet: SeaMilesWallet | null;
    currentBalance?: number | null;
    isLoading: boolean;
    hasError: boolean;
}

const SeafarerWallet = ({
    wallet,
    currentBalance,
    isLoading,
    hasError,
}: WalletProps) => {
    const balance =
        wallet?.total_seamiles ?? currentBalance;

    const nextAction = wallet?.next_best_action;

    const dueDate = formatDate(nextAction?.due_date);

    return (
        <section
            className="rounded-2xl bg-[#0B3935] p-5 text-white"
            aria-busy={isLoading}
        >
            <div className="flex items-center justify-between gap-3">
                <h3 className="text-sm font-bold uppercase tracking-wider text-teal-100">
                    Your SeaMiles Wallet
                </h3>

                {isLoading && (
                    <span className="text-xs text-teal-200">
                        Loading...
                    </span>
                )}

                {hasError && (
                    <span className="text-xs text-amber-200">
                        Limited data
                    </span>
                )}
            </div>

            {/* Balance */}

            <div className="mt-5 flex flex-wrap items-baseline gap-3">
                <span className="text-5xl font-bold tracking-tight">
                    {formatMiles(balance)}
                </span>

                <span className="text-lg text-teal-100">
                    SeaMiles
                </span>
            </div>

            {/* Current Tier */}

            <div className="mt-4 flex items-start justify-between gap-4 text-sm">
                <div>
                    <p className="font-medium">
                        {wallet?.current_tier?.name ||
                            "Tier unavailable"}
                    </p>

                    {wallet?.department && (
                        <p className="mt-1 text-teal-200">
                            {wallet.department} track
                        </p>
                    )}
                </div>

                <div className="text-right text-teal-100">
                    {wallet?.next_tier
                        ? `${formatMiles(
                              wallet.seamiles_to_next_tier
                          )} SM to next tier`
                        : wallet?.current_tier &&
                          wallet.next_tier === null
                        ? "Highest tier achieved"
                        : "—"}
                </div>
            </div>

            {/* Tier Progress */}

            <div className="mt-4">
                <ProgressBar
                    percentage={wallet?.progress_percentage}
                    background="bg-white/20"
                    color="bg-teal-300"
                    label="Progress to next SeaMiles tier"
                />
            </div>

            {/* Wallet Statistics */}

            <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-white/10 p-3">
                    <p className="text-xl font-bold">
                        {wallet?.learning_streak != null
                            ? `${formatNumber(
                                  wallet.learning_streak
                              )} days`
                            : "—"}
                    </p>

                    <p className="mt-1 text-sm text-teal-100">
                        Learning streak
                    </p>
                </div>

                <div className="rounded-xl bg-white/10 p-3">
                    <p className="text-xl font-bold">
                        {formatSignedMiles(wallet?.earned_this_week)}
                    </p>

                    <p className="mt-1 text-sm text-teal-100">
                        Earned this week
                    </p>
                </div>

                <div className="rounded-xl bg-white/10 p-3">
                    <p className="text-xl font-bold">
                        {formatMiles(wallet?.lifetime_earned)}
                    </p>

                    <p className="mt-1 text-sm text-teal-100">
                        Lifetime earned
                    </p>
                </div>

                <div className="rounded-xl bg-white/10 p-3">
                    <p className="text-xl font-bold">
                        {formatMiles(wallet?.lifetime_spent)}
                    </p>

                    <p className="mt-1 text-sm text-teal-100">
                        Lifetime deductions
                    </p>
                </div>
            </div>

            {/* Next Best Action */}

            <div className="mt-4 rounded-xl bg-teal-800/70 p-4">
                <p className="text-xs font-semibold uppercase text-teal-100">
                    Next best action
                </p>

                <p className="mt-1 text-sm font-medium">
                    {nextAction?.title ||
                        "No recommendation available"}
                </p>

                {dueDate && (
                    <p className="mt-1 text-xs text-teal-200">
                        Due: {dueDate}
                    </p>
                )}
            </div>
        </section>
    );
};

// =====================================================
// SHIP LEADERBOARD
// =====================================================

interface LeaderboardProps {
    leaderboard: ShipLeaderboard[] | null;
    isLoading: boolean;
    hasError: boolean;
}

const SeaMilesLeaderboard = ({
    leaderboard,
    isLoading,
    hasError,
}: LeaderboardProps) => {
    const sortedShips = [...(leaderboard ?? [])]
        .sort((a, b) => a.rank - b.rank)
        .slice(0, 5);

    const maxSeaMiles = Math.max(
        0,
        ...sortedShips.map((ship) =>
            Number(ship.total_seamiles_earned)
        )
    );

    return (
        <section aria-busy={isLoading}>
            <h3 className="mb-4 text-lg font-bold text-slate-900">
                Ship leaderboard · This month
            </h3>

            {isLoading ? (
                <div className="rounded-xl bg-gray-50 p-4 text-sm text-gray-500">
                    Loading leaderboard...
                </div>
            ) : hasError || leaderboard == null ? (
                <div className="rounded-xl bg-gray-50 p-4 text-sm text-gray-500">
                    Leaderboard information unavailable.
                </div>
            ) : sortedShips.length === 0 ? (
                <div className="rounded-xl bg-gray-50 p-4 text-sm text-gray-500">
                    No vessel SeaMiles earned this month.
                </div>
            ) : (
                <div className="space-y-4">
                    {sortedShips.map((ship) => {
                        const percentage =
                            maxSeaMiles > 0
                                ? (
                                      Number(
                                          ship.total_seamiles_earned
                                      ) / maxSeaMiles
                                  ) * 100
                                : 0;

                        return (
                            <div
                                key={ship.ship_id}
                                className="flex items-center gap-3"
                            >
                                {/* Rank */}

                                <span className="w-5 shrink-0 text-sm font-bold">
                                    {ship.rank}
                                </span>

                                {/* Vessel and Company */}

                                <div className="w-[40%] min-w-0">
                                    <p className="break-words text-sm font-bold text-slate-800">
                                        {ship.ship_name}
                                    </p>

                                    <p className="text-xs text-slate-500">
                                        {ship.company_name || "—"}
                                    </p>
                                </div>

                                {/* Relative Earnings */}

                                <div className="flex-1 min-w-0">
                                    <ProgressBar
                                        percentage={percentage}
                                        label={`${ship.ship_name} relative SeaMiles earnings`}
                                    />
                                </div>

                                {/* Total Earnings */}

                                <span className="min-w-[65px] text-right text-sm font-bold text-slate-800">
                                    {formatMiles(
                                        ship.total_seamiles_earned
                                    )}
                                </span>
                            </div>
                        );
                    })}
                </div>
            )}
        </section>
    );
};

// =====================================================
// SEAMILES VOYAGE - 5 TIERS
// =====================================================

const SeaMilesVoyage = ({
    wallet,
}: {
    wallet: SeaMilesWallet | null;
}) => {
    const hasServerTiers =
        wallet?.tiers?.length === 5;

    const tiers = [
        ...(hasServerTiers
            ? wallet!.tiers!
            : DEFAULT_TIERS),
    ].sort(
        (a, b) => a.min_seamiles - b.min_seamiles
    );

    const currentTierIndex = hasServerTiers
        ? tiers.findIndex(
              (tier) =>
                  tier.tier_id ===
                  wallet?.current_tier?.tier_id
          )
        : -1;

    return (
        <section className="mt-8 border-t border-gray-200 pt-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                    <h3 className="text-xl font-bold text-slate-900">
                        The SeaMiles Voyage · Deck and Engine Tracks
                    </h3>

                    <p className="mt-1 text-sm text-slate-600">
                        Progress through five tiers based on your
                        lifetime earned SeaMiles.
                    </p>
                </div>

                <div className="flex items-center gap-4 text-sm">
                    <span className="text-blue-700">
                        ⚓ Deck track
                    </span>

                    <span className="text-teal-700">
                        ☼ Engine track
                    </span>
                </div>
            </div>

            {!hasServerTiers && (
                <p className="mt-3 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
                    Proposed tier thresholds. Your actual tier
                    progression will become available when the
                    backend returns its tier configuration.
                </p>
            )}

            <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
                {tiers.map((tier, index) => {
                    const details = TIER_DETAILS[index];

                    const isCurrent =
                        index === currentTierIndex;

                    const isUnlocked =
                        currentTierIndex >= 0 &&
                        index < currentTierIndex;

                    const isLocked =
                        currentTierIndex >= 0 &&
                        index > currentTierIndex;

                    const nextTier = tiers[index + 1];

                    const range = nextTier
                        ? `${formatNumber(
                              tier.min_seamiles
                          )}–${formatNumber(
                              nextTier.min_seamiles - 0.01
                          )}`
                        : `${formatNumber(
                              tier.min_seamiles
                          )}+`;

                    return (
                        <div
                            key={tier.tier_id}
                            className="flex min-w-0 flex-col"
                            aria-current={
                                isCurrent ? "step" : undefined
                            }
                        >
                            {/* Tier Icon */}

                            <div className="relative flex justify-center pb-4">
                                <div
                                    className={`flex h-20 w-20 items-center
                                    justify-center rounded-full text-4xl
                                    text-white ring-4 ring-gray-100
                                    shadow-md ${details.color}
                                    ${
                                        isLocked ||
                                        currentTierIndex < 0
                                            ? "opacity-50"
                                            : ""
                                    }`}
                                >
                                    {details.icon}
                                </div>
                            </div>

                            {/* Tier Status */}

                            <div className="mb-3 flex justify-center">
                                {isCurrent ? (
                                    <span
                                        className={`${details.color}
                                        rounded-full px-3 py-1
                                        text-xs font-bold text-white`}
                                    >
                                        YOU ARE HERE
                                    </span>
                                ) : isUnlocked ? (
                                    <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
                                        ✓ UNLOCKED
                                    </span>
                                ) : isLocked ? (
                                    <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-bold text-gray-600">
                                        LOCKED
                                    </span>
                                ) : (
                                    <span className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-600">
                                        TIER PREVIEW
                                    </span>
                                )}
                            </div>

                            {/* Tier Information */}

                            <div
                                className={`flex flex-1 flex-col
                                rounded-2xl p-4
                                ${
                                    isCurrent
                                        ? `border-2 ${details.border} bg-slate-50`
                                        : isUnlocked
                                        ? `border ${details.border} bg-white`
                                        : "border border-dashed border-gray-300"
                                }`}
                            >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span
                                        className={`text-xs font-bold ${details.text}`}
                                    >
                                        TIER {index + 1}
                                    </span>

                                    <span className="text-xs font-semibold text-slate-800">
                                        {range} SM
                                    </span>
                                </div>

                                <h4 className="mt-3 text-lg font-bold leading-snug text-slate-900">
                                    {tier.name}
                                </h4>

                                <div className="mt-3">
                                    <span
                                        className={`${details.color}
                                        inline-block rounded-full
                                        px-2.5 py-1 text-xs font-semibold
                                        text-white`}
                                    >
                                        {details.label}
                                    </span>
                                </div>

                                <div className="mt-4 border-t border-gray-200 pt-4">
                                    <p className="text-xs font-bold uppercase text-slate-800">
                                        Suggested learning milestones
                                    </p>

                                    <p className="mt-3 text-sm text-slate-700">
                                        <strong className="text-blue-700">
                                            ⚓ Deck:
                                        </strong>{" "}
                                        {details.deck}
                                    </p>

                                    <p className="mt-3 text-sm text-slate-700">
                                        <strong className="text-teal-700">
                                            ☼ Engine:
                                        </strong>{" "}
                                        {details.engine}
                                    </p>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <p className="mt-4 text-sm text-slate-500">
                Miles and tier thresholds are the same for both
                tracks. Suggested learning milestones are
                informational and are not mandatory unlock conditions.
                SeaMiles do not determine regulatory readiness to sail.
            </p>
        </section>
    );
};

// =====================================================
// SIX LEVERS TO LIFT ENGAGEMENT
// =====================================================

const TrainingEngagementLevers = () => (
    <section className="mt-8">
        <h3 className="text-xl font-bold text-slate-900">
            Six Levers to Lift Training Engagement
        </h3>

        <p className="mt-1 text-sm text-slate-500">
            Engagement strategies and suggested performance measures.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {ENGAGEMENT_LEVERS.map((lever) => (
                <article
                    key={lever.title}
                    className="flex flex-col rounded-xl border
                    border-gray-100 bg-slate-50 p-5"
                >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                        <h4 className="text-base font-bold text-slate-900">
                            {lever.title}
                        </h4>

                        <PillarBadge pillar={lever.pillar} />
                    </div>

                    <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600">
                        {lever.description}
                    </p>

                    <div className="mt-4 border-t border-gray-200 pt-3 text-sm">
                        Measure:{" "}
                        <strong className="text-slate-800">
                            {lever.metric}
                        </strong>
                    </div>
                </article>
            ))}
        </div>

        <div className="mt-5 rounded-xl bg-blue-50 p-4 text-sm text-slate-700">
            <strong className="text-slate-900">
                Track with:
            </strong>{" "}
            Weekly active learners · On-time completion ·
            Learning streak retention · SeaMiles earned ·
            Assessment pass rate · Crew readiness
        </div>
    </section>
);

// =====================================================
// MAIN SEAMILES ENGAGEMENT COMPONENT
// =====================================================

const SeaMilesEngagement = ({
    userId,
    roleId,
    fleetData,
    fleetLoading,
    fleetError,
   // onRefreshFleet,
    currentBalance,
}: SeaMilesEngagementProps) => {

    const [refreshCount, setRefreshCount] = useState(0);

    const canViewFleet =
        Number(roleId) === 1 ||
        Number(roleId) === 2;

    // =================================================
    // FETCH PERSONAL WALLET ONLY
    // =================================================

    const loadWallet = useCallback(
        (signal: AbortSignal) =>
            getMySeaMilesWallet(signal),
        []
    );

    const walletState = useResource<SeaMilesWallet>(
        loadWallet,
        `${userId}:${refreshCount}:wallet`
    );

    // =================================================
    // REUSE FLEET DATA FROM PARENT COMPONENT
    // =================================================

    const fleetState = {
        data:
            canViewFleet &&
            !fleetLoading &&
            !fleetError
                ? fleetData
                : null,

        status:
            !canViewFleet
                ? "idle"
                : fleetLoading
                ? "loading"
                : fleetError || !fleetData
                ? "error"
                : "success",
    };

    const wallet = walletState.data;

    const fleet = fleetState.data;

    const isLoading =
        walletState.status === "loading" ||
        fleetState.status === "loading";

    const hasError =
        walletState.status === "error" ||
        fleetState.status === "error";

    const balance =
        wallet?.total_seamiles ?? currentBalance;

    const notReadyPercentage = calculatePercentage(
        fleet?.not_ready_crew,
        fleet?.readiness_total
    );

    // =================================================
    // REFRESH
    // =================================================

    // const handleRefresh = () => {
    //     setRefreshCount((previous) => previous + 1);

    //     if (canViewFleet && onRefreshFleet) {
    //         void onRefreshFleet();
    //     }
    // };

    // Keep your existing return JSX below.

    return (
        <section
            className="w-full rounded-2xl border border-teal-200
            bg-white p-4 sm:p-6 lg:p-7"
        >
            {/* Section Header */}

            <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                        SeaMiles & Training Engagement
                    </h2>

                    <p className="mt-2 text-sm text-slate-600">
                        Track training engagement, SeaMiles earnings
                        and professional development across the fleet.
                    </p>
                </div>

                {/* <button
                    type="button"
                    disabled={isLoading}
                    onClick={() =>
                        setRefreshCount((previous) => previous + 1)
                    }
                    className="rounded-lg border border-teal-200
                    bg-teal-50 px-4 py-2 text-sm font-medium
                    text-teal-700 hover:bg-teal-100
                    disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {isLoading
                        ? "Loading..."
                        : hasError
                        ? "Retry"
                        : "Refresh"}
                </button> */}
            </div>

            {/* API Error */}

            {/* {hasError && (
                <div
                    role="status"
                    className="mb-5 rounded-lg border border-amber-200
                    bg-amber-50 p-4 text-sm text-amber-800"
                >
                    Some SeaMiles information is temporarily
                    unavailable. Please try refreshing.
                </div>
            )} */}

            {/* KPI Cards */}

            <div
                className={`grid gap-4 ${
                    canViewFleet
                        ? "grid-cols-1 sm:grid-cols-2 xl:grid-cols-4"
                        : "grid-cols-1 sm:max-w-sm"
                }`}
            >
                {canViewFleet && (
                    <>
                        <KpiCard
                            title="Crew active in last 15 days"
                            value={
                                <>
                                    {formatNumber(
                                        fleet?.active_crew_last_15_days
                                    )}
                                    <span className="ml-2 text-base font-semibold text-slate-700">
                                        of{" "}
                                        {formatNumber(
                                            fleet?.total_crew
                                        )}
                                    </span>
                                </>
                            }
                            description="Distinct active crew members"
                            background="bg-red-50"
                            valueColor="text-red-700"
                        />

                        <KpiCard
                            title="Training pending"
                            value={formatNumber(
                                fleet?.pending_training
                            )}
                            description="Assigned but not completed"
                            background="bg-amber-50"
                        />

                        <KpiCard
                            title="Not ready to sail"
                            value={
                                notReadyPercentage == null
                                    ? "—"
                                    : `${notReadyPercentage}%`
                            }
                            description={`${formatNumber(
                                fleet?.not_ready_crew
                            )} of ${formatNumber(
                                fleet?.readiness_total
                            )} crew classified not ready`}
                            background="bg-orange-50"
                        />
                    </>
                )}

                <KpiCard
                    title="Your SeaMiles balance"
                    value={formatMiles(balance)}
                    description="Current balance after deductions"
                    background="bg-emerald-50"
                />
            </div>

            {/* Progression Flow */}

            <div className="mt-6">
                <SeaMilesFlow />
            </div>

            {/* Rules, Wallet and Leaderboard */}

            <div className="mt-7 grid grid-cols-1 gap-6 xl:grid-cols-5">
                <div className="min-w-0 xl:col-span-3">
                    <SeaMilesEarningRules />
                </div>

                <div className="min-w-0 space-y-6 xl:col-span-2">
                    <SeafarerWallet
                        wallet={wallet}
                        currentBalance={balance}
                        isLoading={
                            walletState.status === "loading"
                        }
                        hasError={
                            walletState.status === "error"
                        }
                    />

                    {canViewFleet && (
                        <SeaMilesLeaderboard
                            leaderboard={
                                fleet?.leaderboard ?? null
                            }
                            isLoading={
                                fleetState.status === "loading"
                            }
                            hasError={
                                fleetState.status === "error"
                            }
                        />
                    )}
                </div>
            </div>

            {/* Tier System */}

            <SeaMilesVoyage wallet={wallet} />

            {/* Engagement Strategies */}

            {canViewFleet && <TrainingEngagementLevers />}
        </section>
    );
};

export default SeaMilesEngagement;