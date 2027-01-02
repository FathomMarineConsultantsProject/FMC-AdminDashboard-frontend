import {
    useEffect,
    useId,
    useRef,
    useState,
} from "react";

import { isAxiosError } from "axios";

import {
    getDashboardAlertRankings,
    updateDashboardAlertRules,
    type DashboardAlertRuleKey,
    type DashboardAlertRankingsData,
} from "./api";

// ============================================================
// PROPS
// ============================================================

interface HowThisIsWorkedOutProps {
    open: boolean;
    onClose: () => void;
    onRulesUpdated?: () => void;
}

// ============================================================
// RULE DEFINITIONS
// ============================================================

const RULE_DEFINITIONS: {
    key: DashboardAlertRuleKey;
    label: string;
    showDays: boolean;
}[] = [
    {
        key: "course_completion_days",
        label: "Days allowed to finish an assigned course",
        showDays: false,
    },
    {
        key: "contract_lookahead_days",
        label: "Look ahead for contracts ending",
        showDays: true,
    },
    {
        key: "ship_inactive_days",
        label: "Call a ship quiet after",
        showDays: true,
    },
];

// ============================================================
// ERROR MESSAGE HELPER
// ============================================================

const getErrorMessage = (error: unknown): string => {
    if (
        isAxiosError<{
            message?: string;
            error?: string;
        }>(error)
    ) {
        return (
            error.response?.data?.message ||
            error.response?.data?.error ||
            "Unable to complete the request."
        );
    }

    if (error instanceof Error) {
        return error.message;
    }

    return "Something went wrong.";
};

// ============================================================
// MAIN COMPONENT
// ============================================================

export default function HowThisIsWorkedOut({
    open,
    onClose,
    onRulesUpdated,
}: HowThisIsWorkedOutProps) {

    const dialogRef = useRef<HTMLDialogElement>(null);

    const titleId = useId();

    // ========================================================
    // STATE
    // ========================================================

    const [data, setData] =
        useState<DashboardAlertRankingsData | null>(null);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState("");

    const [saveError, setSaveError] =
        useState("");

    const [savingRule, setSavingRule] =
        useState<DashboardAlertRuleKey | null>(null);

    const [refreshKey, setRefreshKey] =
        useState(0);

    // ========================================================
    // OPEN / CLOSE DIALOG
    // ========================================================

    useEffect(() => {
        const dialog = dialogRef.current;

        if (!dialog) return;

        if (open && !dialog.open) {
            dialog.showModal();
        }

        if (!open && dialog.open) {
            dialog.close();
        }

    }, [open]);

    // ========================================================
    // FETCH ALERT RANKINGS WHEN MODAL OPENS
    // ========================================================

    useEffect(() => {
        if (!open) return;

        const controller = new AbortController();

        const fetchRankings = async () => {
            try {
                setLoading(true);
                setError("");

                const response =
                    await getDashboardAlertRankings(
                        controller.signal
                    );

                if (!controller.signal.aborted) {
                    setData(response);
                }

            } catch (err) {
                if (controller.signal.aborted) {
                    return;
                }

                console.error(
                    "Unable to fetch dashboard rankings:",
                    err
                );

                setError(
                    getErrorMessage(err)
                );

            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        void fetchRankings();

        return () => controller.abort();

    }, [open, refreshKey]);

    // ========================================================
    // SAVE RULE TO DATABASE
    // SUPER ADMIN ONLY
    // ========================================================

    const handleRuleChange = async (
        key: DashboardAlertRuleKey,
        value: number
    ) => {
        if (
            !data ||
            !data.rules.can_edit ||
            savingRule ||
            loading ||
            error
        ) {
            return;
        }

        // No request if the value is already selected

        if (data.rules[key] === value) {
            return;
        }

        // Validate against backend-supported options

        if (
            !data.allowed_rule_options[key].includes(value)
        ) {
            return;
        }

        try {
            setSavingRule(key);

            setSaveError("");

            // Update only the selected rule

            const updatedRules =
                await updateDashboardAlertRules({
                    [key]: value,
                });

            // Reflect confirmed database values

            setData((previous) =>
                previous

                    ? {
                        ...previous,

                        rules: {
                            ...previous.rules,
                            ...updatedRules,
                        },
                    }

                    : previous
            );

            // Refresh ranking calculations

            setLoading(true);

            setRefreshKey(
                (previous) => previous + 1
            );

        } catch (err) {
            console.error(
                "Unable to update dashboard rule:",
                err
            );

            setSaveError(
                getErrorMessage(err)
            );

            return;

        } finally {
            setSavingRule(null);
        }

        // Refresh the main dashboard operational alerts

        onRulesUpdated?.();
    };

    // ========================================================
    // CLOSE MODAL
    // ========================================================

    const handleClose = () => {
        if (savingRule) return;

        setSaveError("");
        setData(null);

        onClose();
    };

    // ========================================================
    // DERIVED STATE
    // ========================================================

    const isBusy =
        loading || savingRule !== null;

    // All alert categories are received dynamically.
    // This automatically includes onboard_without_ship.

    const rankingRows =
        data?.rankings ?? [];

    // ========================================================
    // MAIN UI
    // ========================================================

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby={titleId}
            onClose={onClose}
            onCancel={(event) => {
                event.preventDefault();
                handleClose();
            }}
            className="
                fixed inset-0
                m-auto
                w-[95vw]
                max-w-[950px]
                max-h-[90dvh]
                p-0
                overflow-y-auto
                bg-white
                rounded-[6px]
                border border-[#D9D9D9]
                shadow-xl
                text-black
                backdrop:bg-black/30
            "
        >
            <div className="p-5 sm:p-6">

                {/* =============================================
                    MODAL HEADER
                ============================================= */}

                <div
                    className="
                        flex
                        items-start
                        justify-between
                        gap-4
                    "
                >
                    <h2
                        id={titleId}
                        className="
                            text-[23px]
                            font-semibold
                            text-black
                            leading-snug
                        "
                    >
                        How this list is worked out
                    </h2>

                    <button
                        type="button"
                        disabled={savingRule !== null}
                        onClick={handleClose}
                        className="
                            shrink-0
                            rounded-[4px]
                            border border-[#B8B8B8]
                            bg-white
                            px-5 py-2.5
                            text-[15px]
                            font-medium
                            text-black
                            transition-colors
                            hover:bg-[#F3F1E8]
                            disabled:opacity-50
                            disabled:cursor-not-allowed
                        "
                    >
                        Close
                    </button>
                </div>

                {/* =============================================
                    SCORING EXPLANATION
                ============================================= */}

                <p
                    className="
                        mt-2
                        text-[16px]
                        text-black
                        leading-relaxed
                    "
                >
                    Each issue scores up to{" "}

                    {data?.scoring.max_severity ?? 50}

                    {" "}for severity,{" "}

                    {data?.scoring.max_urgency ?? 30}

                    {" "}for urgency and{" "}

                    {data?.scoring.max_reach ?? 20}

                    {" "}for how many people it touches.

                    Higher scores appear first in the ranking.
                </p>

                {/* =============================================
                    FETCH ERROR STATE
                ============================================= */}

                {error && (
                    <div
                        role="alert"
                        className="
                            mt-4
                            rounded-[4px]
                            border border-red-200
                            bg-red-50
                            p-3
                            flex flex-wrap
                            items-center
                            justify-between
                            gap-3
                        "
                    >
                        <p className="text-[15px] text-black">
                            {error}
                        </p>

                        <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                                setRefreshKey(
                                    (previous) => previous + 1
                                )
                            }
                            className="
                                text-[15px]
                                font-medium
                                text-[#205C58]
                                underline
                                disabled:opacity-50
                            "
                        >
                            Retry
                        </button>
                    </div>
                )}

                {/* =============================================
                    LOADING STATE
                ============================================= */}

                {loading && (
                    <div
                        className="
                            space-y-3
                            animate-pulse
                            mt-5
                        "
                        role="status"
                    >
                        <p className="text-[15px] text-black">
                            {data
                                ? "Updating rankings..."
                                : "Loading alert rankings..."}
                        </p>

                        {[1, 2, 3, 4, 5].map((item) => (
                            <div
                                key={item}
                                className="
                                    h-[45px]
                                    rounded-[3px]
                                    bg-[#F0F0EB]
                                "
                            />
                        ))}
                    </div>
                )}

                {/* =============================================
                    RANKED ALERTS TABLE
                ============================================= */}

                {!loading && !error && data && (
                    <div
                        className="
                            mt-5
                            max-h-[430px]
                            overflow-auto
                            pr-2
                            [scrollbar-gutter:stable]
                        "
                    >
                        <table
                            className="
                                w-full
                                min-w-[650px]
                                table-fixed
                                text-left
                                border-collapse
                            "
                        >
                            {/* TABLE HEADER */}

                            <thead
                                className="
                                    sticky top-0
                                    z-10
                                    bg-white
                                "
                            >
                                <tr
                                    className="
                                        border-b
                                        border-[#D9D9D9]
                                    "
                                >
                                    <th
                                        className="
                                            w-[45%]
                                            px-3 py-3
                                            text-[14px]
                                            font-medium
                                            text-black
                                        "
                                    >
                                        Ranked now
                                    </th>

                                    <th
                                        className="
                                            w-[12%]
                                            px-3 py-3
                                            text-[14px]
                                            font-medium
                                            text-black
                                        "
                                    >
                                        Severity
                                    </th>

                                    <th
                                        className="
                                            w-[12%]
                                            px-3 py-3
                                            text-[14px]
                                            font-medium
                                            text-black
                                        "
                                    >
                                        Urgency
                                    </th>

                                    <th
                                        className="
                                            w-[12%]
                                            px-3 py-3
                                            text-[14px]
                                            font-medium
                                            text-black
                                        "
                                    >
                                        Reach
                                    </th>

                                    <th
                                        className="
                                            w-[19%]
                                            px-3 py-3
                                            text-[14px]
                                            font-medium
                                            text-black
                                        "
                                    >
                                        Score
                                    </th>
                                </tr>
                            </thead>

                            {/* TABLE BODY */}

                            <tbody
                                className="
                                    divide-y
                                    divide-[#D9D9D9]
                                "
                            >
                                {rankingRows.length === 0 ? (

                                    <tr>
                                        <td
                                            colSpan={5}
                                            className="
                                                px-4 py-8
                                                text-center
                                                text-[16px]
                                                text-black
                                            "
                                        >
                                            No operational alerts found.
                                        </td>
                                    </tr>

                                ) : (

                                    rankingRows.map((alert) => (
                                        <tr
                                            key={alert.key}
                                            className="
                                                bg-white
                                                transition-colors
                                                hover:bg-[#F3F1E8]
                                            "
                                        >

                                            {/* ALERT TITLE */}

                                            <td
                                                className="
                                                    px-3 py-4
                                                    text-[15px]
                                                    font-medium
                                                    text-black
                                                    leading-relaxed
                                                    break-words
                                                "
                                            >
                                                {alert.rank !== null &&
                                                    `${alert.rank}. `}

                                                {alert.title}
                                            </td>

                                            {/* SEVERITY */}

                                            <td
                                                className="
                                                    px-3 py-4
                                                    text-[16px]
                                                    text-black
                                                    tabular-nums
                                                "
                                            >
                                                {alert.severity ?? "—"}
                                            </td>

                                            {/* URGENCY */}

                                            <td
                                                className="
                                                    px-3 py-4
                                                    text-[16px]
                                                    text-black
                                                    tabular-nums
                                                "
                                            >
                                                {alert.urgency ?? "—"}
                                            </td>

                                            {/* REACH */}

                                            <td
                                                className="
                                                    px-3 py-4
                                                    text-[16px]
                                                    text-black
                                                    tabular-nums
                                                "
                                            >
                                                {alert.reach ?? "—"}
                                            </td>

                                            {/* TOTAL SCORE */}

                                            <td className="px-3 py-4">
                                                <div
                                                    className="
                                                        flex
                                                        items-center
                                                        gap-3
                                                    "
                                                >
                                                    <span
                                                        className="
                                                            min-w-[24px]
                                                            text-[16px]
                                                            font-bold
                                                            text-black
                                                            tabular-nums
                                                        "
                                                    >
                                                        {alert.score ?? "—"}
                                                    </span>

                                                    {alert.score !== null && (
                                                        <div
                                                            role="progressbar"
                                                            aria-label={`${alert.title} priority score`}
                                                            aria-valuemin={0}
                                                            aria-valuemax={
                                                                data.scoring.max_score
                                                            }
                                                            aria-valuenow={
                                                                alert.score
                                                            }
                                                            className="
                                                                flex-1
                                                                h-[7px]
                                                                rounded-[2px]
                                                                bg-[#F1F0E8]
                                                                overflow-hidden
                                                            "
                                                        >
                                                            <div
                                                                className="
                                                                    h-full
                                                                    bg-[#316D66]
                                                                    rounded-[2px]
                                                                    transition-all
                                                                "
                                                                style={{
                                                                    width: `${Math.min(
                                                                        100,
                                                                        Math.max(
                                                                            0,
                                                                            (
                                                                                alert.score /
                                                                                data.scoring.max_score
                                                                            ) * 100
                                                                        )
                                                                    )}%`,
                                                                }}
                                                            />
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>

                        {/* UNAVAILABLE SCORING INFORMATION */}

                        {rankingRows.some(
                            (alert) => alert.score === null
                        ) && (
                            <p
                                className="
                                    px-3 py-3
                                    text-[13px]
                                    text-black
                                "
                            >
                                A dash indicates unavailable scoring information.
                            </p>
                        )}
                    </div>
                )}

                {/* =============================================
                    DASHBOARD ALERT RULES
                ============================================= */}

                {data && (
                    <div
                        className="
                            mt-5
                            pt-4
                            border-t
                            border-[#D9D9D9]
                        "
                    >
                        <h3
                            className="
                                text-[18px]
                                font-semibold
                                text-black
                                mb-4
                            "
                        >
                            {data.rules.can_edit

                                ? "Rules you can change"

                                : "Dashboard rules"}
                        </h3>

                        {/* COMPANY ADMIN - READ ONLY */}

                        {!data.rules.can_edit && (
                            <p
                                className="
                                    mb-4
                                    text-[14px]
                                    text-black
                                "
                            >
                                These rules are managed by Super Admin.
                            </p>
                        )}

                        {/* RULE OPTIONS */}

                        <div className="space-y-3">
                            {RULE_DEFINITIONS.map((rule) => (
                                <div
                                    key={rule.key}
                                    className="
                                        flex
                                        flex-wrap
                                        sm:flex-nowrap
                                        items-center
                                        justify-between
                                        gap-3
                                    "
                                >

                                    {/* RULE NAME */}

                                    <p
                                        className="
                                            flex-1
                                            min-w-0
                                            text-[15px]
                                            text-black
                                            leading-relaxed
                                        "
                                    >
                                        {rule.label}
                                    </p>

                                    {/* SELECTABLE RULE VALUES */}

                                    <div
                                        role="group"
                                        aria-label={rule.label}
                                        className="
                                            inline-flex
                                            shrink-0
                                            items-center
                                            rounded-[4px]
                                            bg-[#F3F1E8]
                                            p-1
                                        "
                                    >
                                        {data.allowed_rule_options[
                                            rule.key
                                        ].map((days) => {
                                            const isSelected =
                                                data.rules[rule.key] === days;

                                            const disabled =
                                                !data.rules.can_edit ||
                                                isBusy ||
                                                Boolean(error);

                                            return (
                                                <button
                                                    key={days}
                                                    type="button"
                                                    disabled={disabled}
                                                    aria-pressed={isSelected}
                                                    onClick={() =>
                                                        void handleRuleChange(
                                                            rule.key,
                                                            days
                                                        )
                                                    }
                                                    className={`
                                                        min-w-[48px]
                                                        rounded-[3px]
                                                        px-3 py-2.5
                                                        text-[14px]
                                                        text-black
                                                        whitespace-nowrap
                                                        transition-colors
                                                        disabled:cursor-not-allowed

                                                        ${isSelected

                                                            ? `
                                                                bg-[#E2EBE6]
                                                                font-semibold
                                                            `

                                                            : `
                                                                font-normal
                                                                hover:bg-[#E9E7DF]
                                                            `
                                                        }
                                                    `}
                                                >
                                                    {days}

                                                    {rule.showDays
                                                        ? " days"
                                                        : ""}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* SAVING STATUS */}

                        {savingRule && (
                            <p
                                role="status"
                                className="
                                    mt-4
                                    text-[14px]
                                    text-black
                                "
                            >
                                Saving rules...
                            </p>
                        )}

                        {/* SAVE ERROR */}

                        {saveError && (
                            <p
                                role="alert"
                                className="
                                    mt-4
                                    p-3
                                    rounded-[4px]
                                    border border-red-200
                                    bg-red-50
                                    text-[14px]
                                    text-black
                                "
                            >
                                {saveError}
                            </p>
                        )}
                    </div>
                )}
            </div>
        </dialog>
    );
}