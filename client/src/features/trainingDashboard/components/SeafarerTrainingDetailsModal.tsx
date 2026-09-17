import {
    X,
    User,
    CalendarDays,
} from "lucide-react";

import type {
    SeafarerTrainingDetails,
    SeafarerAssignedCourse,
} from "../types/trainingDashboard.types";

interface SeafarerTrainingDetailsModalProps {
    isOpen: boolean;
    data: SeafarerTrainingDetails | null;
    onClose: () => void;
}

export default function SeafarerTrainingDetailsModal({
    isOpen,
    data,
    onClose,
}: SeafarerTrainingDetailsModalProps) {
    if (!isOpen || !data) {
        return null;
    }

    const {
        seafarer,
        summary,
        courses,
    } = data;

    const completionPercentage = Math.min(
        Math.max(
            summary.completionPercentage ?? 0,
            0
        ),
        100
    );

    return (
        /*
         * =====================================================
         * MODAL OVERLAY
         * =====================================================
         *
         * Important:
         * No translate/slide/side-drawer classes here.
         * The modal is always centered.
         */
        <div
            className="
                fixed
                inset-0
                z-[100]
                flex
                items-center
                justify-center
                bg-black/40
                p-4
            "
            role="dialog"
            aria-modal="true"
            aria-labelledby="seafarer-details-title"
        >
            {/* =================================================
                MODAL
            ================================================== */}

            <div
                className="
                    flex
                    max-h-[90vh]
                    w-full
                    max-w-5xl
                    flex-col
                    overflow-hidden
                    rounded-2xl
                    bg-white
                    shadow-2xl
                "
            >
                {/* =================================================
                    HEADER
                ================================================== */}

                <div
                    className="
                        flex
                        shrink-0
                        items-center
                        justify-between
                        border-b
                        border-slate-200
                        px-6
                        py-5
                    "
                >
                    <div className="flex items-center gap-3">
                        {/* Icon */}

                        <div
                            className="
                                flex
                                h-11
                                w-11
                                items-center
                                justify-center
                                rounded-full
                                bg-[#eef2ff]
                                text-[#061b5e]
                            "
                        >
                            <User size={21} />
                        </div>

                        {/* Title */}

                        <div>
                            <h2
                                id="seafarer-details-title"
                                className="
                                    text-lg
                                    font-semibold
                                    text-slate-900
                                "
                            >
                                Seafarer Details
                            </h2>

                            <p
                                className="
                                    mt-0.5
                                    text-xs
                                    text-slate-500
                                "
                            >
                                Training profile and assigned
                                courses
                            </p>
                        </div>
                    </div>

                    {/* Close */}

                    <button
                        type="button"
                        onClick={onClose}
                        className="
                            rounded-lg
                            p-2
                            text-slate-400
                            transition
                            hover:bg-slate-100
                            hover:text-slate-700
                        "
                        aria-label="Close"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* =================================================
                    CONTENT
                ================================================== */}

                <div
                    className="
                        overflow-y-auto
                        p-6
                    "
                >
                    {/* =================================================
                        SEAFARER INFORMATION
                    ================================================== */}

                    <section className="mb-6">
                        <div className="mb-4 flex items-center gap-2">
                            <User
                                size={17}
                                className="text-[#061b5e]"
                            />

                            <h3
                                className="
                                    text-sm
                                    font-semibold
                                    text-[#061b5e]
                                "
                            >
                                Seafarer Information
                            </h3>
                        </div>

                        <div
                            className="
                                grid
                                grid-cols-1
                                gap-4
                                rounded-xl
                                border
                                border-slate-200
                                bg-slate-50
                                p-5
                                md:grid-cols-3
                            "
                        >
                            {/* Full Name */}

                            <InfoItem
                                label="Full Name"
                                value={
                                    seafarer.fullName
                                }
                            />

                            {/* Rank */}

                            <InfoItem
                                label="Rank"
                                value={
                                    seafarer.rank
                                }
                            />

                            {/* Ship Name */}

                            <InfoItem
                                label="Ship Name"
                                value={
                                    seafarer.ship
                                        ?.shipName
                                }
                            />
                        </div>
                    </section>

                    {/* =================================================
                        TRAINING SUMMARY
                    ================================================== */}

                    <section className="mb-6">
                        <div className="mb-4 flex items-center gap-2">
                            <CalendarDays
                                size={17}
                                className="text-[#061b5e]"
                            />

                            <h3
                                className="
                                    text-sm
                                    font-semibold
                                    text-[#061b5e]
                                "
                            >
                                Training Summary
                            </h3>
                        </div>

                        <div
                            className="
                                grid
                                grid-cols-2
                                gap-3
                                md:grid-cols-3
                                lg:grid-cols-5
                            "
                        >
                            <SummaryCard
                                label="Assigned"
                                value={
                                    summary.coursesAssigned
                                }
                            />

                            <SummaryCard
                                label="Completed"
                                value={
                                    summary.coursesCompleted
                                }
                            />

                            

                            

                            <SummaryCard
                                label="Completion"
                                value={`${summary.completionPercentage}%`}
                            />
                        </div>
                    </section>

                    {/* =================================================
                        COMPLETION BAR
                    ================================================== */}

                    <section
                        className="
                            mb-6
                            rounded-xl
                            border
                            border-slate-200
                            bg-white
                            p-5
                        "
                    >
                        <div className="mb-3 flex items-center justify-between">
                            <div>
                                <p
                                    className="
                                        text-sm
                                        font-semibold
                                        text-slate-800
                                    "
                                >
                                    Overall Training Completion
                                </p>

                                <p
                                    className="
                                        mt-0.5
                                        text-xs
                                        text-slate-500
                                    "
                                >
                                    Completed courses out of
                                    all assigned courses
                                </p>
                            </div>

                            <span
                                className="
                                    text-lg
                                    font-semibold
                                    text-[#061b5e]
                                "
                            >
                                {summary.completionPercentage}%
                            </span>
                        </div>

                        <div
                            className="
                                h-2.5
                                w-full
                                overflow-hidden
                                rounded-full
                                bg-slate-100
                            "
                        >
                            <div
                                className="
                                    h-full
                                    rounded-full
                                    bg-[#061b5e]
                                "
                                style={{
                                    width: `${completionPercentage}%`,
                                }}
                            />
                        </div>
                    </section>

                    {/* =================================================
                        ASSIGNED COURSES
                    ================================================== */}

                    <section>
                        <div
                            className="
                                mb-4
                                flex
                                items-center
                                justify-between
                            "
                        >
                            <div>
                                <h3
                                    className="
                                        text-sm
                                        font-semibold
                                        text-[#061b5e]
                                    "
                                >
                                    Assigned Courses
                                </h3>

                                <p
                                    className="
                                        mt-1
                                        text-xs
                                        text-slate-500
                                    "
                                >
                                    All courses currently
                                    assigned to this seafarer
                                </p>
                            </div>

                            <span
                                className="
                                    rounded-lg
                                    bg-slate-50
                                    px-3
                                    py-2
                                    text-xs
                                    font-medium
                                    text-slate-600
                                "
                            >
                                {courses.length}{" "}
                                {courses.length === 1
                                    ? "Course"
                                    : "Courses"}
                            </span>
                        </div>

                        {/* =================================================
                            NO COURSES
                        ================================================== */}

                        {courses.length === 0 ? (
                            <div
                                className="
                                    rounded-xl
                                    border
                                    border-slate-200
                                    px-6
                                    py-12
                                    text-center
                                "
                            >
                                <p
                                    className="
                                        text-sm
                                        font-medium
                                        text-slate-600
                                    "
                                >
                                    No assigned courses
                                </p>

                                <p
                                    className="
                                        mt-1
                                        text-xs
                                        text-slate-400
                                    "
                                >
                                    This seafarer currently
                                    has no assigned training.
                                </p>
                            </div>
                        ) : (
                            /* =================================================
                                COURSES TABLE
                            ================================================== */

                            <div
                                className="
                                    overflow-x-auto
                                    rounded-xl
                                    border
                                    border-slate-200
                                "
                            >
                                <table
                                    className="
                                        w-full
                                        min-w-[750px]
                                    "
                                >
                                    <thead>
                                        <tr
                                            className="
                                                border-b
                                                border-slate-200
                                                bg-slate-50
                                            "
                                        >
                                            {/* Course */}

                                            <th
                                                className="
                                                    px-5
                                                    py-3
                                                    text-left
                                                    text-[11px]
                                                    font-semibold
                                                    uppercase
                                                    tracking-wide
                                                    text-slate-500
                                                "
                                            >
                                                Course
                                            </th>

                                            {/* Department */}

                                            <th
                                                className="
                                                    px-4
                                                    py-3
                                                    text-left
                                                    text-[11px]
                                                    font-semibold
                                                    uppercase
                                                    tracking-wide
                                                    text-slate-500
                                                "
                                            >
                                                Department
                                            </th>

                                            {/* Status */}

                                            <th
                                                className="
                                                    px-4
                                                    py-3
                                                    text-left
                                                    text-[11px]
                                                    font-semibold
                                                    uppercase
                                                    tracking-wide
                                                    text-slate-500
                                                "
                                            >
                                                Status
                                            </th>

                                            {/* Enrolled */}

                                            <th
                                                className="
                                                    px-4
                                                    py-3
                                                    text-left
                                                    text-[11px]
                                                    font-semibold
                                                    uppercase
                                                    tracking-wide
                                                    text-slate-500
                                                "
                                            >
                                                Enrolled
                                            </th>

                                            {/* Completed */}

                                            <th
                                                className="
                                                    px-4
                                                    py-3
                                                    text-left
                                                    text-[11px]
                                                    font-semibold
                                                    uppercase
                                                    tracking-wide
                                                    text-slate-500
                                                "
                                            >
                                                Completed
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody
                                        className="
                                            divide-y
                                            divide-slate-100
                                        "
                                    >
                                        {courses.map(
                                            (
                                                course: SeafarerAssignedCourse
                                            ) => (
                                                <tr
                                                    key={
                                                        course.enrollmentId
                                                    }
                                                    className="
                                                        hover:bg-slate-50
                                                    "
                                                >
                                                    {/* =================================================
                                                        COURSE
                                                    ================================================== */}

                                                    <td className="px-5 py-4">
                                                        <div>
                                                            <p
                                                                className="
                                                                    text-sm
                                                                    font-medium
                                                                    text-slate-700
                                                                "
                                                            >
                                                                {course.title ||
                                                                    "Untitled Course"}
                                                            </p>

                                                            <p
                                                                className="
                                                                    mt-0.5
                                                                    text-[11px]
                                                                    text-slate-400
                                                                "
                                                            >
                                                                Course
                                                                ID:{" "}
                                                                {
                                                                    course.courseId
                                                                }
                                                            </p>
                                                        </div>
                                                    </td>

                                                    {/* =================================================
                                                        DEPARTMENT
                                                    ================================================== */}

                                                    <td
                                                        className="
                                                            px-4
                                                            py-4
                                                            text-sm
                                                            text-slate-600
                                                        "
                                                    >
                                                        {course.department ||
                                                            "—"}
                                                    </td>

                                                    {/* =================================================
                                                        STATUS
                                                    ================================================== */}

                                                    <td className="px-4 py-4">
                                                        <CourseStatusBadge
                                                            course={
                                                                course
                                                            }
                                                        />
                                                    </td>

                                                    {/* =================================================
                                                        ENROLLED
                                                    ================================================== */}

                                                    <td
                                                        className="
                                                            px-4
                                                            py-4
                                                            text-sm
                                                            text-slate-600
                                                        "
                                                    >
                                                        {formatDate(
                                                            course.enrolledAt
                                                        )}
                                                    </td>

                                                    {/* =================================================
                                                        COMPLETED
                                                    ================================================== */}

                                                    <td
                                                        className="
                                                            px-4
                                                            py-4
                                                            text-sm
                                                            text-slate-600
                                                        "
                                                    >
                                                        {formatDate(
                                                            course.completedAt
                                                        )}
                                                    </td>
                                                </tr>
                                            )
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>
                </div>

                {/* =================================================
                    FOOTER
                ================================================== */}

                <div
                    className="
                        flex
                        shrink-0
                        items-center
                        justify-end
                        border-t
                        border-slate-200
                        px-6
                        py-4
                    "
                >
                    <button
                        type="button"
                        onClick={onClose}
                        className="
                            rounded-lg
                            border
                            border-slate-200
                            px-4
                            py-2
                            text-sm
                            font-medium
                            text-slate-600
                            transition
                            hover:bg-slate-50
                        "
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}


/* ============================================================
   INFO ITEM
============================================================ */

interface InfoItemProps {
    label: string;
    value:
        | string
        | number
        | null
        | undefined;
}

function InfoItem({
    label,
    value,
}: InfoItemProps) {
    return (
        <div>
            <p
                className="
                    text-[11px]
                    font-medium
                    uppercase
                    tracking-wide
                    text-slate-400
                "
            >
                {label}
            </p>

            <p
                className="
                    mt-1
                    text-sm
                    font-medium
                    text-slate-700
                "
            >
                {value || "—"}
            </p>
        </div>
    );
}


/* ============================================================
   SUMMARY CARD
============================================================ */

interface SummaryCardProps {
    label: string;
    value: string | number;
}

function SummaryCard({
    label,
    value,
}: SummaryCardProps) {
    return (
        <div
            className="
                rounded-xl
                border
                border-slate-200
                bg-white
                p-4
            "
        >
            <p
                className="
                    text-xs
                    font-medium
                    text-slate-500
                "
            >
                {label}
            </p>

            <p
                className="
                    mt-2
                    text-xl
                    font-semibold
                    text-slate-900
                "
            >
                {value}
            </p>
        </div>
    );
}


/* ============================================================
   COURSE STATUS
============================================================ */

function CourseStatusBadge({
    course,
}: {
    course: SeafarerAssignedCourse;
}) {
    const completionStatus =
        String(
            course.completionStatus ?? ""
        )
            .trim()
            .toLowerCase();

    const status =
        String(
            course.status ?? ""
        )
            .trim()
            .toLowerCase();

    /* ========================================================
       COMPLETED
    ======================================================== */

    if (
        completionStatus ===
        "completed"
    ) {
        return (
            <span
                className="
                    inline-flex
                    rounded-full
                    bg-green-50
                    px-2.5
                    py-1
                    text-xs
                    font-medium
                    text-green-700
                "
            >
                Completed
            </span>
        );
    }

    /* ========================================================
       IN PROGRESS
    ======================================================== */

    if (
        [
            "started",
            "in_progress",
            "in progress",
            "ongoing",
        ].includes(status)
    ) {
        return (
            <span
                className="
                    inline-flex
                    rounded-full
                    bg-blue-50
                    px-2.5
                    py-1
                    text-xs
                    font-medium
                    text-blue-700
                "
            >
                In Progress
            </span>
        );
    }

    /* ========================================================
       NOT STARTED
    ======================================================== */

    return (
        <span
            className="
                inline-flex
                rounded-full
                bg-slate-100
                px-2.5
                py-1
                text-xs
                font-medium
                text-slate-600
            "
        >
            Not Started
        </span>
    );
}


/* ============================================================
   DATE FORMAT
============================================================ */

function formatDate(
    value:
        | string
        | null
        | undefined
): string {
    if (!value) {
        return "—";
    }

    const date = new Date(value);

    if (
        Number.isNaN(
            date.getTime()
        )
    ) {
        return "—";
    }

    return date.toLocaleDateString(
        "en-GB",
        {
            day: "2-digit",
            month: "short",
            year: "numeric",
        }
    );
}