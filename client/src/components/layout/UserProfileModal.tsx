import { useEffect, useRef, useState } from "react";

import {
    X,
    UserRound,
    Ship,
    BookOpen,
    Monitor,
    Award,
    Anchor,
    Loader2,
    AlertCircle,
} from "lucide-react";

import {
    getMyProfile,
    type UserProfile,
} from "./services/userProfileApi";

// =====================================================
// TYPES
// =====================================================

interface UserProfileModalProps {
    isOpen: boolean;
    onClose: () => void;
}

interface InformationFieldProps {
    label: string;
    value?: string | number | null;
}

// =====================================================
// HELPER: GET USER INITIALS
// =====================================================

const getInitials = (name?: string | null): string => {
    if (!name?.trim()) return "U";

    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((word) => word.charAt(0).toUpperCase())
        .join("");
};

// =====================================================
// REUSABLE INFORMATION FIELD
// =====================================================

const InformationField = ({
    label,
    value,
}: InformationFieldProps) => {
    // Hide unavailable or non-applicable information.

    if (
        value === null ||
        value === undefined ||
        String(value).trim() === ""
    ) {
        return null;
    }

    return (
        <div className="min-w-0">
            <p className="mb-1 text-xs font-medium text-slate-500">
                {label}
            </p>

            <p className="break-words text-sm font-medium text-slate-800">
                {value}
            </p>
        </div>
    );
};

// =====================================================
// MAIN PROFILE MODAL
// =====================================================

const UserProfileModal = ({
    isOpen,
    onClose,
}: UserProfileModalProps) => {
    const dialogRef = useRef<HTMLDialogElement>(null);

    const [profile, setProfile] =
        useState<UserProfile | null>(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState<string | null>(null);

    const [retryCount, setRetryCount] = useState(0);

    // =====================================================
    // OPEN AND CLOSE NATIVE MODAL
    // =====================================================

    useEffect(() => {
        const dialog = dialogRef.current;

        if (!dialog) return;

        if (isOpen && !dialog.open) {
            dialog.showModal();
        } else if (!isOpen && dialog.open) {
            dialog.close();
        }

        return () => {
            if (dialog.open) {
                dialog.close();
            }
        };
    }, [isOpen]);

    // =====================================================
    // FETCH PROFILE WHEN MODAL OPENS
    // =====================================================

    useEffect(() => {
        if (!isOpen) return;

        const controller = new AbortController();

        const fetchProfile = async () => {
            try {
                setLoading(true);
                setError(null);
                setProfile(null);

                const data = await getMyProfile(
                    controller.signal
                );

                if (!controller.signal.aborted) {
                    setProfile(data);
                }
            } catch (err) {
                if (controller.signal.aborted) return;

                console.error(
                    "Failed to fetch user profile:",
                    err
                );

                setError(
                    "Unable to load your profile. Please try again."
                );
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchProfile();

        return () => {
            controller.abort();
        };
    }, [isOpen, retryCount]);

    // =====================================================
    // PREPARE PROFILE DATA
    // =====================================================

    const personal = profile?.personal_information;

    const professional = profile?.professional_information;

    const learning = profile?.learning_summary;

    const status = professional?.status?.trim();

    const statusClass =
        status?.toLowerCase() === "onboard"
            ? "bg-emerald-50 text-emerald-700"
            : "bg-slate-100 text-slate-600";

    const hasProfessionalInformation =
        professional &&
        [
            professional.seafarer_id,
            professional.company_name,
            professional.ship_name,
            professional.ship_type,
            professional.rank,
            professional.role_name,
        ].some((value) => Boolean(value?.trim()));

    // =====================================================
    // LEARNING SUMMARY CARDS
    // =====================================================

    const statistics = [
        {
            label: "Courses",
            value: learning?.courses_completed ?? 0,
            icon: BookOpen,
        },
        {
            label: "E-modules",
            value: learning?.e_modules_completed ?? 0,
            icon: Monitor,
        },
        {
            label: "Certificates",
            value: learning?.certificates_earned ?? 0,
            icon: Award,
        },
        {
            label: "Sea Miles",
            value: Number(
                learning?.sea_miles ?? 0
            ).toLocaleString("en-IN", {
                maximumFractionDigits: 2,
            }),
            icon: Anchor,
        },
    ];

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby="user-profile-title"
            onCancel={(event) => {
                event.preventDefault();
                onClose();
            }}
            onClick={(event) => {
                if (event.target === event.currentTarget) {
                    onClose();
                }
            }}
            className="
                fixed inset-0 m-auto
                max-h-[90dvh]
                w-[calc(100%-2rem)] max-w-[680px]
                overflow-y-auto
                rounded-2xl border border-slate-200
                bg-white p-0
                shadow-2xl
                backdrop:bg-slate-900/50
                backdrop:backdrop-blur-[2px]
            "
        >
            <div className="w-full">

                {/* MODAL HEADER */}

                <div
                    className="
                        sticky top-0 z-10
                        flex items-center justify-between
                        border-b border-slate-200
                        bg-white px-5 py-4 sm:px-6
                    "
                >
                    <h2
                        id="user-profile-title"
                        className="text-lg font-semibold text-slate-800"
                    >
                        My Profile
                    </h2>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close profile"
                        className="
                            rounded-lg p-2 text-slate-500
                            transition-colors
                            hover:bg-slate-100
                            hover:text-slate-800
                        "
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* LOADING STATE */}

                {loading && (
                    <div
                        role="status"
                        className="
                            flex min-h-[300px]
                            flex-col items-center justify-center
                            gap-3 p-6
                        "
                    >
                        <Loader2
                            size={30}
                            className="animate-spin text-[#0B7285]"
                        />

                        <p className="text-sm text-slate-500">
                            Loading your profile...
                        </p>
                    </div>
                )}

                {/* ERROR STATE */}

                {!loading && error && (
                    <div
                        role="alert"
                        className="
                            flex min-h-[300px]
                            flex-col items-center justify-center
                            gap-3 p-6 text-center
                        "
                    >
                        <AlertCircle
                            size={32}
                            className="text-red-500"
                        />

                        <p className="text-sm text-slate-600">
                            {error}
                        </p>

                        <button
                            type="button"
                            onClick={() =>
                                setRetryCount((previous) => previous + 1)
                            }
                            className="
                                rounded-lg bg-[#0B7285]
                                px-4 py-2 text-sm
                                font-medium text-white
                                transition-colors
                                hover:bg-[#0F4C5C]
                            "
                        >
                            Try Again
                        </button>
                    </div>
                )}

                {/* PROFILE CONTENT */}

                {!loading && !error && profile && (
                    <div className="space-y-6 p-5 sm:p-6">

                        {/* PROFILE OVERVIEW */}

                        <div className="flex items-center gap-4">

                            {/* INITIALS AVATAR */}

                            <div
                                className="
                                    flex h-16 w-16 shrink-0
                                    items-center justify-center
                                    rounded-full
                                    border border-[#0B7285]/10
                                    bg-[#E0F2F5]
                                    text-2xl font-semibold
                                    text-[#0B7285]
                                    sm:h-20 sm:w-20
                                "
                            >
                                {getInitials(
                                    personal?.full_name ||
                                    personal?.username
                                )}
                            </div>

                            {/* NAME AND ROLE */}

                            <div className="min-w-0">

                                <h3
                                    className="
                                        break-words
                                        text-xl font-semibold
                                        text-slate-900
                                    "
                                >
                                    {personal?.full_name ||
                                        personal?.username ||
                                        "User"}
                                </h3>

                                <p className="mt-1 text-sm text-slate-600">
                                    {[
                                        professional?.rank,
                                        professional?.role_name,
                                    ]
                                        .filter(Boolean)
                                        .join(" · ")}
                                </p>

                                {professional?.ship_name && (
                                    <p className="mt-1 text-xs text-slate-500">
                                        {professional.ship_name}
                                    </p>
                                )}

                                {status && (
                                    <span
                                        className={`
                                            mt-2 inline-flex
                                            items-center gap-1.5
                                            rounded-full px-2.5 py-1
                                            text-xs font-medium
                                            capitalize
                                            ${statusClass}
                                        `}
                                    >
                                        <span
                                            className="
                                                h-1.5 w-1.5
                                                rounded-full bg-current
                                            "
                                        />

                                        {status}
                                    </span>
                                )}

                            </div>
                        </div>

                        {/* LEARNING SUMMARY */}

                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">

                            {statistics.map((stat) => {
                                const Icon = stat.icon;

                                return (
                                    <div
                                        key={stat.label}
                                        className="
                                            flex flex-col
                                            items-center justify-center
                                            gap-2 rounded-xl
                                            border border-[#0B7285]/10
                                            bg-[#F5FAFB]
                                            px-2 py-4 text-center
                                        "
                                    >
                                        <Icon
                                            size={21}
                                            strokeWidth={1.8}
                                            className="text-[#0B7285]"
                                        />

                                        <span
                                            className="
                                                text-xl font-semibold
                                                tabular-nums
                                                text-slate-900
                                            "
                                        >
                                            {stat.value}
                                        </span>

                                        <span className="text-xs text-slate-500">
                                            {stat.label}
                                        </span>
                                    </div>
                                );
                            })}

                        </div>

                        {/* PERSONAL INFORMATION */}

                        <section className="border-t border-slate-200 pt-5">

                            <div className="mb-4 flex items-center gap-2">

                                <UserRound
                                    size={18}
                                    className="text-[#0B7285]"
                                />

                                <h4 className="text-sm font-semibold text-slate-800">
                                    Personal Information
                                </h4>

                            </div>

                            <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">

                                <InformationField
                                    label="Full Name"
                                    value={personal?.full_name}
                                />

                                <InformationField
                                    label="Username"
                                    value={personal?.username}
                                />

                                <InformationField
                                    label="Email Address"
                                    value={personal?.email}
                                />

                                <InformationField
                                    label="Nationality"
                                    value={personal?.nationality}
                                />

                            </div>
                        </section>

                        {/* PROFESSIONAL INFORMATION */}

                        {hasProfessionalInformation && (
                            <section className="border-t border-slate-200 pt-5">

                                <div className="mb-4 flex items-center gap-2">

                                    <Ship
                                        size={18}
                                        className="text-[#0B7285]"
                                    />

                                    <h4 className="text-sm font-semibold text-slate-800">
                                        Professional Information
                                    </h4>

                                </div>

                                <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">

                                    <InformationField
                                        label="Seafarer ID"
                                        value={professional?.seafarer_id}
                                    />

                                    <InformationField
                                        label="Company"
                                        value={professional?.company_name}
                                    />

                                    <InformationField
                                        label="Ship Name"
                                        value={professional?.ship_name}
                                    />

                                    <InformationField
                                        label="Ship Type"
                                        value={professional?.ship_type}
                                    />

                                    <InformationField
                                        label="Rank"
                                        value={professional?.rank}
                                    />

                                    <InformationField
                                        label="User Role"
                                        value={professional?.role_name}
                                    />

                                </div>

                            </section>
                        )}

                    </div>
                )}
            </div>
        </dialog>
    );
};

export default UserProfileModal;