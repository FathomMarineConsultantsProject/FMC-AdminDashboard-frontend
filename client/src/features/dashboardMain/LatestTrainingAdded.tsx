import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { RefreshCw } from "lucide-react";

import {
    getLatestDashboardTraining,
    type DashboardTraining,
    type LatestTrainingData,
} from "./api";

// =====================================================
// PROPS
// =====================================================

interface LatestTrainingAddedProps {
    onAssign?: (course: DashboardTraining) => void;
    trainingPath?: string;
}

// =====================================================
// FORMAT NUMBER
// =====================================================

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

// =====================================================
// FORMAT DATE
// =====================================================

const formatDashboardDate = (
    value?: string | null
): string => {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "—";
    }

    return date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
};

// =====================================================
// MAIN COMPONENT
// =====================================================

export default function LatestTrainingAdded({
    trainingPath = "/training",
}: LatestTrainingAddedProps) {
    const navigate = useNavigate();

    const [data, setData] =
        useState<LatestTrainingData | null>(null);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState<string | null>(null);

    const [refreshKey, setRefreshKey] =
        useState(0);

    // =================================================
    // FETCH LATEST TRAINING
    // =================================================

    useEffect(() => {
        const controller = new AbortController();

        const fetchLatestTraining = async () => {
            try {
                setLoading(true);
                setError(null);

                const response =
                    await getLatestDashboardTraining(
                        controller.signal
                    );

                if (!controller.signal.aborted) {
                    setData(response);
                }
            } catch (err) {
                if (!controller.signal.aborted) {
                    console.error(
                        "Error fetching latest training:",
                        err
                    );

                    setError(
                        "Unable to load latest training."
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchLatestTraining();

        return () => controller.abort();

    }, [refreshKey]);

    // =================================================
    // REFRESH
    // =================================================

    const refresh = () => {
        setRefreshKey(
            (previous) => previous + 1
        );
    };

    // =================================================
    // LATEST FIVE COURSES
    // =================================================

    const courses =
        data?.latest_courses?.slice(0, 5) ?? [];

    const latestCourseDate =
        formatDashboardDate(
            courses[0]?.created_at
        );

    // Only check the status of courses actually
    // returned by the latest training API.

    const allListedCoursesAreDraft =
        courses.length > 0 &&
        courses.every(
            (course) =>
                course.status?.trim().toLowerCase() === "draft"
        );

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
                p-5 sm:p-6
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
                    gap-2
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
                    Latest training added
                </h2>

                {/* All Trainings */}

                <button
                    type="button"
                    onClick={() =>
                        navigate(trainingPath)
                    }
                    className="
                        shrink-0
                        text-[15px]
                        font-medium
                        text-[#205C58]
                        tracking-[0.2px]
                        whitespace-nowrap
                        cursor-pointer
                        hover:underline
                        underline-offset-4
                        transition-colors
                    "
                >
                    {data && !error
                        ? `All ${formatNumber(
                            data.total_courses
                        )}`
                        : "All trainings"}
                </button>
            </div>

            {/* =========================================
                LATEST TRAINING SUMMARY
            ========================================== */}

            {data &&
                !error &&
                courses.length > 0 && (
                    <p
                        className="
                            mt-2
                            mb-3
                            text-[15px]
                            font-normal
                            text-[#555555]
                            leading-[1.6]
                            tracking-[0.2px]
                        "
                    >
                        {latestCourseDate !== "—"
                            ? `Nothing new since ${latestCourseDate}.`
                            : "Recently added training courses."}

                        {allListedCoursesAreDraft && (
                            <>
                                {" "}
                                All listed courses are still
                                marked as drafts.
                            </>
                        )}
                    </p>
                )}

            {/* =========================================
                LOADING STATE
            ========================================== */}

            {loading && !data && (
                <div
                    role="status"
                    className="mt-4 space-y-4"
                >
                    <span className="sr-only">
                        Loading latest training courses
                    </span>

                    {[1, 2, 3, 4, 5].map((item) => (
                        <div
                            key={item}
                            className="
                                animate-pulse
                                space-y-3
                                border-t
                                border-[#D9D9D9]
                                pt-4
                            "
                        >
                            <div
                                className="
                                    h-4 w-full
                                    rounded
                                    bg-gray-200
                                "
                            />

                            <div
                                className="
                                    h-3 w-2/3
                                    rounded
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

            {error && (
                <div
                    role="alert"
                    className="
                        mt-4
                        flex items-center
                        justify-between
                        gap-3
                        text-[14px]
                        text-[#8B2525]
                    "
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

            {/* =========================================
                EMPTY STATE
            ========================================== */}

            {!loading &&
                !error &&
                data &&
                courses.length === 0 && (
                    <div
                        className="
                            mt-4
                            py-4
                            text-[15px]
                            text-[#555555]
                            leading-relaxed
                        "
                    >
                        No training courses available.
                    </div>
                )}

            {/* =========================================
                LATEST TRAINING LIST
            ========================================== */}

            {data &&
                !error &&
                courses.length > 0 && (
                    <div
                        className="
                            border-t border-[#D9D9D9]
                            divide-y divide-[#D9D9D9]
                        "
                    >
                        {courses.map((course) => (
                            <div
                                key={course.id}
                                className="
                                    py-[14px]
                                    last:pb-2
                                    bg-white
                                "
                            >
                                {/* Course Title */}

                                <h3
                                    className="
                                        text-[15px]
                                        font-medium
                                        text-black
                                        leading-[1.5]
                                        tracking-[0.2px]
                                        break-words
                                    "
                                >
                                    {course.title}
                                </h3>

                                {/* Course Information */}

                                <p
                                    className="
                                        mt-1
                                        text-[15px]
                                        font-normal
                                        text-[#555555]
                                        leading-[1.5]
                                        tracking-[0.2px]
                                        break-words
                                    "
                                >
                                    {course.department ||
                                        "Uncategorised"}

                                    {", "}

                                    {formatNumber(
                                        course.contents_count
                                    )}

                                    {" "}

                                    {Number(
                                        course.contents_count
                                    ) === 1
                                        ? "item"
                                        : "items"}

                                    {", "}

                                    {formatDashboardDate(
                                        course.created_at
                                    )}
                                </p>
                            </div>
                        ))}
                    </div>
                )}
        </section>
    );
}