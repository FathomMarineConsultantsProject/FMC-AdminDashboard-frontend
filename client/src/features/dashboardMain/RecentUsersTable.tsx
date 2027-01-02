import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { getRecentUsers } from "./api";

import type {
    RecentUser,
    RecentUsersSummary,
} from "./api";

// =====================================================
// FORMAT DATE
// =====================================================

const formatDate = (value: string | null): string => {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    const formattedDate = date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });

    const formattedTime = date.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
    });

    return `${formattedDate}, ${formattedTime}`;
};

// =====================================================
// FORMAT NUMBER
// =====================================================

const formatNumber = (value: number): string => {
    return Number(value).toLocaleString("en-IN");
};

// =====================================================
// FORMAT SUMMARY DATE
// =====================================================

const formatSummaryDate = (
    value: string | null
): string | null => {
    if (!value) return null;

    const date = new Date(`${value}T00:00:00`);

    if (Number.isNaN(date.getTime())) {
        return null;
    }

    return date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
};

// =====================================================
// FORMAT SINGULAR AND PLURAL COUNTS
// =====================================================

const formatCount = (
    count: number,
    singular: string,
    plural: string
): string => {
    return `${formatNumber(count)} ${
        count === 1 ? singular : plural
    }`;
};

// =====================================================
// BUILD DYNAMIC SUMMARY MESSAGE
// =====================================================

const buildSummaryMessage = (
    summary: RecentUsersSummary
): string => {
    const {
        totalUsers,
        totalCompanies,
        totalShips,
        companyName,
        registrationDate,
        allCrew,
        usersWithoutCompany,
        usersWithoutShip,
    } = summary;

    // No users registered

    if (totalUsers === 0) {
        return "No new users were registered in the last 7 days.";
    }

    const formattedUsers = formatNumber(totalUsers);

    const formattedDate =
        formatSummaryDate(registrationDate);

    const registrationPeriod = formattedDate
        ? `on ${formattedDate}`
        : "in the last 7 days";

    let message = "";

    // =================================================
    // SINGLE COMPANY
    // =================================================

    if (companyName && usersWithoutCompany === 0) {

        // Single user

        if (totalUsers === 1) {
            message = allCrew
                ? `1 ${companyName} crew member registered ${registrationPeriod}`
                : `1 user from ${companyName} registered ${registrationPeriod}`;
        }

        // Multiple users registered on the same date

        else if (formattedDate) {
            message = allCrew
                ? `The ${formattedUsers} added on ${formattedDate} are all ${companyName} crew`
                : `The ${formattedUsers} users added on ${formattedDate} all belong to ${companyName}`;
        }

        // Multiple users registered on different dates

        else {
            message = allCrew
                ? `${formattedUsers} ${companyName} crew members registered in the last 7 days`
                : `${formattedUsers} users from ${companyName} registered in the last 7 days`;
        }

        // Ship information

        if (totalShips > 0) {
            const shipCount = formatCount(
                totalShips,
                "ship",
                "ships"
            );

            message += formattedDate
                ? `, on ${shipCount}`
                : `, across ${shipCount}`;
        }
    }

    // =================================================
    // MULTIPLE COMPANIES
    // =================================================

    else {
        message = `${formatCount(
            totalUsers,
            "user",
            "users"
        )} registered ${registrationPeriod}`;

        const information: string[] = [];

        if (totalCompanies > 0) {
            information.push(
                formatCount(
                    totalCompanies,
                    "company",
                    "companies"
                )
            );
        }

        if (totalShips > 0) {
            information.push(
                formatCount(
                    totalShips,
                    "ship",
                    "ships"
                )
            );
        }

        if (information.length > 0) {
            message += ` across ${information.join(" and ")}`;
        }
    }

    message += ".";

    // Missing company information

    if (usersWithoutCompany > 0) {
        message += ` Company information is missing for ${formatCount(
            usersWithoutCompany,
            "user",
            "users"
        )}.`;
    }

    // Missing ship information

    if (usersWithoutShip > 0) {
        message += ` Ship information is missing for ${formatCount(
            usersWithoutShip,
            "user",
            "users"
        )}.`;
    }

    return message;
};

// =====================================================
// COMPONENT
// =====================================================

const RecentUsersTable = () => {
    const navigate = useNavigate();

    const [users, setUsers] =
        useState<RecentUser[]>([]);

    const [totalNewUsers, setTotalNewUsers] =
        useState(0);

    const [summary, setSummary] =
        useState<RecentUsersSummary | null>(null);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState("");

    // =================================================
    // FETCH RECENT USERS
    // =================================================

    useEffect(() => {
        let active = true;

        const fetchUsers = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await getRecentUsers();

                if (!active) return;

                setUsers(response.data.slice(0, 10));

                setTotalNewUsers(
                    Number(
                        response.totalNewUsers ??
                        response.count ??
                        0
                    )
                );

                // Store summary for all recently added users

                setSummary(response.summary);

            } catch (err) {
                console.error(
                    "Failed to fetch recent users:",
                    err
                );

                if (active) {
                    setError(
                        "Unable to load recently added users."
                    );
                }

            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        fetchUsers();

        return () => {
            active = false;
        };

    }, []);

    // =================================================
    // ADD USER - NAVIGATE TO CREW AND OPEN MODAL
    // =================================================

    const handleAddUser = () => {
        navigate("/crew", {
            state: {
                openAddUserModal: true,
            },
        });
    };

    // =================================================
    // DYNAMIC SUMMARY MESSAGE
    // =================================================

    const summaryMessage = summary
        ? buildSummaryMessage(summary)
        : "Users registered in the last 7 days.";

    const subscriptionLinkLabel =
        summary?.companyName &&
        summary.totalUsers > 0
            ? "Check the subscription"
            : "Check subscriptions";

    // =================================================
    // UI
    // =================================================

    return (
        <section
            className="
                w-full
                min-w-0
                bg-white
                rounded-[6px]
                border border-[#D9D9D9]
                overflow-hidden
                text-black
                [&_*]:!text-black
            "
        >
            {/* Header */}

            <div className="px-5 sm:px-6 pt-6 pb-4">
                <div
                    className="
                        flex flex-wrap
                        items-center
                        justify-between
                        gap-3
                    "
                >
                    {/* Title and Count */}

                    <div
                        className="
                            flex items-center
                            gap-2.5
                            min-w-0
                        "
                    >
                        <h2
                            className="
                                text-[20px]
                                font-semibold
                                text-black
                                leading-[1.4]
                                tracking-[0.3px]
                            "
                        >
                            Recently added users
                        </h2>

                        {!loading && !error && (
                            <span
                                className="
                                    inline-flex
                                    items-center
                                    justify-center
                                    shrink-0
                                    min-w-[30px]
                                    h-[26px]
                                    rounded-[3px]
                                    bg-[#E7ECE9]
                                    px-2
                                    text-[15px]
                                    font-medium
                                    text-[#143D42]
                                "
                            >
                                {totalNewUsers.toLocaleString(
                                    "en-IN"
                                )}
                            </span>
                        )}
                    </div>

                    {/* Add User Button */}

                    <button
                        type="button"
                        onClick={handleAddUser}
                        className="
                            shrink-0
                            inline-flex
                            items-center
                            justify-center
                            min-h-[44px]
                            rounded-[4px]
                            border border-[#B8B8B8]
                            bg-white
                            px-4 py-2.5
                            text-[15px]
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
                        Add user
                    </button>
                </div>

                {/* ===================================== */}
                {/* DYNAMIC SECTION DESCRIPTION           */}
                {/* ===================================== */}

                <p
                    aria-live="polite"
                    className="
                        mt-2
                        text-[15px]
                        font-normal
                        text-black
                        leading-[1.7]
                        tracking-[0.2px]
                    "
                >
                    {summaryMessage}

                    {" "}

                    <Link
                        to="/subscription-management"
                        className="
                            font-medium
                            text-black
                            underline
                            underline-offset-4
                            cursor-pointer
                        "
                    >
                        {subscriptionLinkLabel}
                    </Link>
                </p>
            </div>

            {/* Table */}

            <div
                className="w-full overflow-x-auto"
                role="region"
                aria-label="Recently added users"
                tabIndex={0}
            >
                <table
                    className="
                        w-full
                        min-w-[640px]
                        table-fixed
                        text-left
                        border-collapse
                    "
                >
                    {/* Column Widths */}

                    <colgroup>
                        <col style={{ width: "27%" }} />
                        <col style={{ width: "17%" }} />
                        <col style={{ width: "20%" }} />
                        <col style={{ width: "14%" }} />
                        <col style={{ width: "22%" }} />
                    </colgroup>

                    {/* Table Header */}

                    <thead
                        className="
                            bg-white
                            border-b border-[#D9D9D9]
                        "
                    >
                        <tr>
                            {[
                                "Full name",
                                "Rank",
                                "Ship",
                                "Company",
                                "Added on",
                            ].map((heading, index) => (
                                <th
                                    key={heading}
                                    scope="col"
                                    className={`
                                        px-3 py-3
                                        text-[13px]
                                        font-medium
                                        text-[#555555]
                                        tracking-[0.2px]
                                        whitespace-nowrap
                                        ${
                                            index === 0
                                                ? "pl-5 sm:pl-6"
                                                : ""
                                        }
                                        ${
                                            index === 4
                                                ? "pr-5 sm:pr-6"
                                                : ""
                                        }
                                    `}
                                >
                                    {heading}
                                </th>
                            ))}
                        </tr>
                    </thead>

                    {/* Table Body */}

                    <tbody
                        className="
                            divide-y divide-[#D9D9D9]
                            bg-white
                        "
                    >
                        {/* Loading State */}

                        {loading ? (
                            <tr>
                                <td
                                    colSpan={5}
                                    className="
                                        px-6 py-8
                                        text-center
                                        text-[15px]
                                        text-[#555555]
                                    "
                                >
                                    Loading users...
                                </td>
                            </tr>

                        ) : error ? (

                            /* Error State */

                            <tr>
                                <td
                                    colSpan={5}
                                    className="
                                        px-6 py-8
                                        text-center
                                        text-[15px]
                                        text-[#8B2525]
                                    "
                                >
                                    {error}
                                </td>
                            </tr>

                        ) : users.length === 0 ? (

                            /* Empty State */

                            <tr>
                                <td
                                    colSpan={5}
                                    className="
                                        px-6 py-8
                                        text-center
                                        text-[15px]
                                        text-[#555555]
                                    "
                                >
                                    No users were added in the last 7 days.
                                </td>
                            </tr>

                        ) : (

                            /* User Records */

                            users.map((user) => (
                                <tr
                                    key={user.user_id}
                                    className="
                                        bg-white
                                        hover:bg-[#F4FAFC]
                                        transition-colors
                                        duration-150
                                    "
                                >
                                    {/* Full Name */}

                                    <td
                                        className="
                                            pl-5 sm:pl-6
                                            pr-3 py-[18px]
                                            text-[15px]
                                            font-medium
                                            text-black
                                            leading-[1.5]
                                            tracking-[0.2px]
                                            break-words
                                        "
                                    >
                                        {user.full_name || "—"}
                                    </td>

                                    {/* Rank */}

                                    <td
                                        className="
                                            px-3 py-[18px]
                                            text-[15px]
                                            font-normal
                                            text-black
                                            leading-[1.5]
                                            tracking-[0.2px]
                                            break-words
                                        "
                                    >
                                        {user.rank || "—"}
                                    </td>

                                    {/* Ship */}

                                    <td
                                        className="
                                            px-3 py-[18px]
                                            text-[15px]
                                            font-normal
                                            text-black
                                            leading-[1.5]
                                            tracking-[0.2px]
                                            break-words
                                        "
                                    >
                                        {user.ship || "—"}
                                    </td>

                                    {/* Company */}

                                    <td
                                        className="
                                            px-3 py-[18px]
                                            text-[15px]
                                            font-normal
                                            text-black
                                            leading-[1.5]
                                            tracking-[0.2px]
                                            break-words
                                        "
                                    >
                                        {user.company || "—"}
                                    </td>

                                    {/* Added Date */}

                                    <td
                                        className="
                                            pl-3
                                            pr-5 sm:pr-6
                                            py-[18px]
                                            text-[15px]
                                            font-normal
                                            text-black
                                            leading-[1.5]
                                            tracking-[0.2px]
                                            break-words
                                        "
                                    >
                                        {formatDate(user.added_on)}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Footer */}

            <div
                className="
                    flex flex-wrap
                    items-center
                    justify-between
                    gap-3
                    px-5 sm:px-6
                    py-4
                    border-t border-[#D9D9D9]
                "
            >
                {!loading && !error && (
                    <p
                        className="
                            text-[14px]
                            font-normal
                            text-[#555555]
                            tracking-[0.2px]
                        "
                    >
                        Showing {users.length} of{" "}
                        {totalNewUsers.toLocaleString("en-IN")} users
                    </p>
                )}

                <button
                    type="button"
                    onClick={() => navigate("/users/recent")}
                    className="
                        ml-auto
                        text-[15px]
                        font-medium
                        text-[#205C58]
                        tracking-[0.2px]
                        cursor-pointer
                        hover:underline
                        underline-offset-4
                        whitespace-nowrap
                    "
                >
                    View all
                </button>
            </div>
        </section>
    );
};

export default RecentUsersTable;