import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { getRecentUsers } from "./api";
import type { RecentUser } from "./api";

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
// COMPONENT
// =====================================================

const RecentUsersTable = () => {
    const navigate = useNavigate();

    const [users, setUsers] =
        useState<RecentUser[]>([]);

    const [totalNewUsers, setTotalNewUsers] =
        useState(0);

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

                {/* Section Description */}

                <p
                    className="
                        mt-2
                        text-[15px]
                        font-normal
                        text-[#555555]
                        leading-[1.7]
                        tracking-[0.2px]
                        max-w-[62ch]
                    "
                >
                    Users registered in the last 7 days.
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