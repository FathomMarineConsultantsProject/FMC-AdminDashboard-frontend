import { useEffect, useMemo, useState } from "react";

import { getUsersWithRecentActivity } from "./api";

// =====================================================
// TYPES
// =====================================================

interface ActivityItem {
    event_id: string;
    source: string;
    activity_type: string | null;
    training_type: string | null;
    event_timestamp: string | null;
    progress_percentage: number | null;
    is_completed: boolean | null;
    started_at: string | null;
    completed_at: string | null;
    sync_status: string | null;
    unity_data: Record<string, unknown> | null;
    payload: Record<string, unknown> | null;
}

interface RecentActivityUser {
    user_id: string | number;
    full_name: string | null;
    seafarer_id: string | null;
    rank: string | null;
    username: string | null;
    email: string | null;
    ship_id: string | number | null;
    ship: string | null;
    company_id: string | number | null;
    company: string | null;
    role_id: number;
    total_activities: number;
    last_activity_at: string | null;
    activities: ActivityItem[];
}

interface Props {
    roleId: number;
}

// =====================================================
// FORMAT DATE AND TIME
// =====================================================

const formatDate = (date?: string | null): string => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return "—";
    }

    const formattedDate =
        parsedDate.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });

    const formattedTime =
        parsedDate.toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
        });

    return `${formattedDate}, ${formattedTime}`;
};

// =====================================================
// USER INITIALS
// =====================================================

const getInitials = (
    name?: string | null
): string => {
    if (!name?.trim()) return "U";

    const parts = name
        .trim()
        .split(/\s+/)
        .filter(Boolean);

    if (parts.length === 1) {
        return parts[0]
            .slice(0, 2)
            .toUpperCase();
    }

    return (
        parts[0][0] +
        parts[parts.length - 1][0]
    ).toUpperCase();
};

// =====================================================
// USER DETAILS
// =====================================================

const getUserDetails = (
    user: RecentActivityUser
): string => {
    return [
        user.rank,
        user.seafarer_id ||
            user.username ||
            user.email,
        user.company,
    ]
        .filter(Boolean)
        .join(" · ") || "—";
};

// =====================================================
// NORMALIZE COUNT
// =====================================================

const getCount = (
    value: unknown
): number | null => {
    if (
        typeof value !== "number" &&
        typeof value !== "string"
    ) {
        return null;
    }

    if (
        typeof value === "string" &&
        !value.trim()
    ) {
        return null;
    }

    const count = Number(value);

    return Number.isSafeInteger(count) && count >= 0
        ? count
        : null;
};

// =====================================================
// FORMAT PEOPLE COUNT
// =====================================================

const formatPeople = (
    count: number
): string => {
    return `${count.toLocaleString("en-IN")} ${
        count === 1 ? "person" : "people"
    }`;
};

// =====================================================
// GET ACTUAL ACTIVITY DESCRIPTION
// =====================================================

const getActivityDescription = (
    activity: ActivityItem
): string => {
    const payload = activity.payload ?? {};

    const unityData = activity.unity_data ?? {};

    // =================================================
    // UNITY ACTIVITY
    // =================================================

    // Display course_name directly instead of
    // training_type or unity_course_code.

    if (activity.source === "unity") {
        const courseName = unityData.course_name;

        if (
            typeof courseName === "string" &&
            courseName.trim()
        ) {
            return courseName.trim();
        }

        return "Immersive training activity";
    }

    // =================================================
    // LMS ACTIVITY
    // =================================================

    const rawActivityType = String(
        activity.activity_type ||
        payload.activityType ||
        ""
    ).trim();

    const activityType = rawActivityType
        .toUpperCase()
        .replace(/[\s-]+/g, "_");

    switch (activityType) {

        // Single credential email

        case "SEND_CREDENTIALS_SINGLE":
            return "Sent sign-in details to 1 person";

        // Bulk credential email

        case "SEND_CREDENTIALS_BULK": {
            const count = getCount(
                payload.count
            );

            return count !== null
                ? `Sent sign-in details for ${formatPeople(count)}`
                : "Sent sign-in details in bulk";
        }

        // Credentials sent to multiple email addresses

        case "SEND_CREDENTIALS_MULTIPLE_EMAILS": {
            const count = getCount(
                payload.credential_count
            );

            return count !== null
                ? `Sent sign-in details for ${formatPeople(count)}`
                : "Sent sign-in details to multiple emails";
        }

        // Individual credential emails

        case "SEND_CREDENTIALS_INDIVIDUALLY": {
            const count = getCount(
                payload.sent_count
            );

            return count !== null
                ? `Sent sign-in details to ${formatPeople(count)}`
                : "Processed individual sign-in emails";
        }

        // Login activity

        case "LOGIN":
        case "USER_LOGIN":
            return "Logged in";

        // Logout activity

        case "LOGOUT":
        case "USER_LOGOUT":
            return "Logged out";

        // Other recorded activities

        default:
            return (
                rawActivityType.replace(/_/g, " ") ||
                "Activity recorded"
            );
    }
};

// =====================================================
// MAIN COMPONENT
// =====================================================

const RecentUserActivity = ({ roleId }: Props) => {
    const [users, setUsers] =
        useState<RecentActivityUser[]>([]);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState<string | null>(null);

    const [selectedCompany, setSelectedCompany] =
        useState("all");

    const [expandedUserId, setExpandedUserId] =
        useState<string | null>(null);

    // =================================================
    // FETCH RECENT ACTIVITY
    // =================================================

    useEffect(() => {
        let active = true;

        const fetchActivity = async () => {
            try {
                setLoading(true);
                setError(null);

                const response =
                    await getUsersWithRecentActivity();

                if (!active) return;

                if (response?.success === false) {
                    throw new Error(
                        "Failed to fetch recent activity."
                    );
                }

                setUsers(
                    Array.isArray(response?.data)
                        ? response.data as RecentActivityUser[]
                        : []
                );
            } catch (err) {
                console.error(
                    "Failed to fetch recent user activity:",
                    err
                );

                if (active) {
                    setError(
                        "Failed to load recent user activity."
                    );
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        void fetchActivity();

        return () => {
            active = false;
        };
    }, []);

    // =================================================
    // GET UNIQUE COMPANIES
    // =================================================

    const companies = useMemo(() => {
        const uniqueCompanies =
            new Map<string, string>();

        users.forEach((user) => {
            if (user.company_id && user.company) {
                uniqueCompanies.set(
                    String(user.company_id),
                    user.company
                );
            }
        });

        return Array.from(uniqueCompanies.entries())
            .map(([id, name]) => ({
                id,
                name,
            }))
            .sort((a, b) =>
                a.name.localeCompare(b.name)
            );
    }, [users]);

    // =================================================
    // FILTER USERS BY COMPANY
    // =================================================

    const filteredUsers = useMemo(() => {
        // Admin receives own company data
        // directly from the backend.

        if (
            roleId !== 1 ||
            selectedCompany === "all"
        ) {
            return users;
        }

        // Superadmin can filter by company.

        return users.filter(
            (user) =>
                String(user.company_id) === selectedCompany
        );

    }, [users, roleId, selectedCompany]);

    // =================================================
    // SHOW / HIDE ACTIVITY
    // =================================================

    const toggleUserActivity = (
        userId: string
    ) => {
        setExpandedUserId((previous) =>
            previous === userId
                ? null
                : userId
        );
    };

    // =================================================
    // UI
    // =================================================

    return (
        <section
            className="
                w-full
                min-w-0
                rounded-[6px]
                border border-[#D9D9D9]
                bg-white
                overflow-hidden
                text-black
        [&_*]:!text-black
            "
        >
            {/* =========================================
                HEADER
            ========================================== */}

            <div
                className="
                    flex flex-wrap
                    items-center
                    justify-between
                    gap-4
                    px-5 sm:px-6
                    py-5
                    border-b border-[#D9D9D9]
                "
            >
                {/* Heading */}

                <div className="min-w-0">
                    <h2
                        className="
                            text-[20px]
                            font-semibold
                            text-black
                            leading-[1.4]
                            tracking-[0.3px]
                        "
                    >
                        Recent user activity
                    </h2>

                    <p
                        className="
                            mt-1
                            text-[15px]
                            font-normal
                            text-[#555555]
                            leading-[1.5]
                            tracking-[0.2px]
                        "
                    >
                        Active in the last 15 days
                    </p>
                </div>

                {/* Company Filter */}

                {roleId === 1 && (
                    <select
                        aria-label="Filter by company"
                        value={selectedCompany}
                        onChange={(event) => {
                            setSelectedCompany(
                                event.target.value
                            );

                            setExpandedUserId(null);
                        }}
                        className="
                            w-full
                            sm:w-[246px]
                            max-w-full
                            min-h-[46px]
                            rounded-[4px]
                            border border-[#D9D9D9]
                            bg-[#F2F1E8]
                            px-4 py-2.5
                            text-[15px]
                            font-normal
                            text-black
                            tracking-[0.2px]
                            outline-none
                            focus:border-[#87BCE0]
                            cursor-pointer
                            transition-colors
                        "
                    >
                        <option value="all">
                            All companies
                        </option>

                        {companies.map((company) => (
                            <option
                                key={company.id}
                                value={company.id}
                            >
                                {company.name}
                            </option>
                        ))}
                    </select>
                )}
            </div>

            {/* =========================================
                LOADING STATE
            ========================================== */}

            {loading && (
                <div
                    role="status"
                    className="divide-y divide-[#D9D9D9]"
                >
                    <span className="sr-only">
                        Loading recent user activity
                    </span>

                    {[1, 2, 3].map((item) => (
                        <div
                            key={item}
                            className="
                                flex items-center
                                gap-4
                                px-5 sm:px-6
                                py-4
                                animate-pulse
                            "
                        >
                            <div
                                className="
                                    h-[42px]
                                    w-[42px]
                                    shrink-0
                                    rounded-full
                                    bg-gray-100
                                "
                            />

                            <div className="flex-1 space-y-2">
                                <div
                                    className="
                                        h-4 w-1/3
                                        rounded
                                        bg-gray-200
                                    "
                                />

                                <div
                                    className="
                                        h-3 w-1/2
                                        rounded
                                        bg-gray-100
                                    "
                                />
                            </div>

                            <div
                                className="
                                    h-[44px]
                                    w-[74px]
                                    rounded-[4px]
                                    bg-gray-100
                                "
                            />
                        </div>
                    ))}
                </div>
            )}

            {/* =========================================
                ERROR STATE
            ========================================== */}

            {!loading && error && (
                <div
                    role="alert"
                    className="
                        px-5 sm:px-6
                        py-5
                        text-[15px]
                        text-[#8B2525]
                    "
                >
                    {error}
                </div>
            )}

            {/* =========================================
                EMPTY STATE
            ========================================== */}

            {!loading &&
                !error &&
                filteredUsers.length === 0 && (
                    <div
                        className="
                            px-5 sm:px-6
                            py-5
                            text-[15px]
                            text-[#555555]
                        "
                    >
                        No recent user activity found.
                    </div>
                )}

            {/* =========================================
                USER ACTIVITY LIST
            ========================================== */}

            {!loading &&
                !error &&
                filteredUsers.length > 0 && (
                    <div className="divide-y divide-[#D9D9D9]">

                        {filteredUsers.map((user) => {
                            const userId =
                                String(user.user_id);

                            const isExpanded =
                                expandedUserId === userId;

                            const activityCount =
                                Number(user.total_activities);

                            return (
                                <div
                                    key={userId}
                                    className="
                                        bg-white
                                        px-5 sm:px-6
                                        py-4
                                    "
                                >
                                    {/* =========================
                                        USER SUMMARY ROW
                                    ========================== */}

                                    <div
                                        className="
                                            flex flex-wrap
                                            items-center
                                            justify-between
                                            gap-x-4
                                            gap-y-3
                                        "
                                    >
                                        {/* Avatar and User Details */}

                                        <div
                                            className="
                                                flex
                                                items-center
                                                gap-3.5
                                                min-w-0
                                            "
                                            style={{
                                                flex: "1 1 220px",
                                            }}
                                        >
                                            {/* Avatar */}

                                            <div
                                                className="
                                                    flex
                                                    items-center
                                                    justify-center
                                                    h-[42px]
                                                    w-[42px]
                                                    shrink-0
                                                    rounded-full
                                                    bg-[#F4DCCB]
                                                    text-[#8B4A25]
                                                    text-[15px]
                                                    font-medium
                                                "
                                            >
                                                {getInitials(
                                                    user.full_name
                                                )}
                                            </div>

                                            {/* Name and Metadata */}

                                            <div className="min-w-0">
                                                <h3
                                                    className="
                                                        text-[17px]
                                                        font-medium
                                                        text-black
                                                        leading-[1.4]
                                                        tracking-[0.2px]
                                                        break-words
                                                    "
                                                >
                                                    {user.full_name ||
                                                        "Unknown user"}
                                                </h3>

                                                <p
                                                    className="
                                                        text-[15px]
                                                        font-normal
                                                        text-[#555555]
                                                        leading-[1.4]
                                                        tracking-[0.2px]
                                                        break-words
                                                    "
                                                >
                                                    {getUserDetails(user)}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Activity Summary and Action */}

                                        <div
                                            className="
                                                flex
                                                items-center
                                                justify-end
                                                gap-4
                                                ml-auto
                                            "
                                        >
                                            {/* Activity Count */}

                                            <div className="text-right">
                                                <p
                                                    className="
                                                        text-[15px]
                                                        font-semibold
                                                        text-[#344A50]
                                                        leading-[1.4]
                                                        tracking-[0.2px]
                                                    "
                                                >
                                                    {activityCount.toLocaleString(
                                                        "en-IN"
                                                    )}{" "}

                                                    {activityCount === 1
                                                        ? "activity"
                                                        : "activities"}
                                                </p>

                                                {/* Last Activity */}

                                                <p
                                                    className="
                                                        text-[14px]
                                                        font-normal
                                                        text-[#555555]
                                                        leading-[1.4]
                                                        tracking-[0.2px]
                                                    "
                                                >
                                                    last{" "}

                                                    {formatDate(
                                                        user.last_activity_at
                                                    )}
                                                </p>
                                            </div>

                                            {/* Show / Hide Button */}

                                            <button
                                                type="button"
                                                aria-expanded={isExpanded}
                                                aria-controls={`activity-${userId}`}
                                                onClick={() =>
                                                    toggleUserActivity(
                                                        userId
                                                    )
                                                }
                                                className="
                                                    inline-flex
                                                    items-center
                                                    justify-center
                                                    shrink-0
                                                    min-w-[74px]
                                                    min-h-[44px]
                                                    rounded-[4px]
                                                    border border-[#B8B8B8]
                                                    bg-white
                                                    px-4 py-2.5
                                                    text-[14px]
                                                    font-medium
                                                    text-black
                                                    tracking-[0.2px]
                                                    hover:bg-[#E5F3FC]
                                                    hover:border-[#87BCE0]
                                                    cursor-pointer
                                                    transition-colors
                                                    duration-150
                                                "
                                            >
                                                {isExpanded
                                                    ? "Hide"
                                                    : "Show"}
                                            </button>
                                        </div>
                                    </div>

                                    {/* =========================
                                        EXPANDED ACTIVITY HISTORY
                                    ========================== */}

                                    {isExpanded && (
                                        <div
                                            id={`activity-${userId}`}
                                            className="
                                                mt-3
                                                rounded-[4px]
                                                bg-[#F2F1E8]
                                                px-[18px]
                                                py-2.5
                                            "
                                        >
                                            {user.activities?.length ? (
                                                <div
                                                    className="
                                                        max-h-[420px]
                                                        overflow-y-auto
                                                        pr-4
                                                    "
                                                >
                                                    {user.activities.map(
                                                        (activity) => (
                                                            <div
                                                                key={`${activity.source}-${activity.event_id}`}
                                                                className="
                                                                    flex flex-wrap
                                                                    items-start
                                                                    justify-between
                                                                    gap-x-4
                                                                    gap-y-1
                                                                    py-[6px]
                                                                "
                                                            >
                                                                {/* Actual Activity Name */}

                                                                <p
                                                                    className="
                                                                        flex-1
                                                                        min-w-[140px]
                                                                        text-[15px]
                                                                        font-normal
                                                                        text-black
                                                                        leading-[1.5]
                                                                        tracking-[0.2px]
                                                                        break-words
                                                                    "
                                                                >
                                                                    {getActivityDescription(
                                                                        activity
                                                                    )}
                                                                </p>

                                                                {/* Activity Date and Time */}

                                                                <span
                                                                    className="
                                                                        shrink-0
                                                                        ml-auto
                                                                        text-[14px]
                                                                        font-normal
                                                                        text-[#555555]
                                                                        leading-[1.6]
                                                                        text-right
                                                                        whitespace-nowrap
                                                                    "
                                                                >
                                                                    {formatDate(
                                                                        activity.event_timestamp
                                                                    )}
                                                                </span>
                                                            </div>
                                                        )
                                                    )}
                                                </div>
                                            ) : (
                                                <p
                                                    className="
                                                        py-2
                                                        text-[15px]
                                                        text-[#555555]
                                                    "
                                                >
                                                    No activity details available.
                                                </p>
                                            )}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
        </section>
    );
};

export default RecentUserActivity;