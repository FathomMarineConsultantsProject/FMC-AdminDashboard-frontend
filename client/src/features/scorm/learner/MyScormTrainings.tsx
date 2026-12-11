import {
    useEffect,
    useMemo,
    useRef,
    useState
} from "react";

import type { AxiosInstance } from "axios";

import {
    eModuleCatalogueApi
} from "../catalogue/eModuleCatalogueApi";

import {
    createScormRuntimeApi,
    type GroupedScormCourse,
    type GroupedScormCoursesResponse,
    type MyScormAssignment,
    type MyScormAssignmentsResponse,
    type ScormRuntimeApi
} from "../services/scormRuntimeApi";

import {
    errorText
} from "../builder/shared/components/ErrorMessage";

import OnlineScormPlayer from "./OnlineScormPlayer";
import ScormReviewPlayer from "./ScormReviewPlayer";

export type {
    MyScormAssignment
} from "../services/scormRuntimeApi";


// =====================================================
// COMPONENT PROPS
// =====================================================

export interface MyScormTrainingsProps {
    api: AxiosInstance;
    assignmentsPath?: string;

    onStartTraining?: (
        assignmentId: string
    ) => void;

    onReviewTraining?: (
        assignmentId: string,
        attemptId: string
    ) => void;
}


// =====================================================
// TYPES
// =====================================================

type Launch =
    | {
        mode: "online";
        assignmentId: string;
    }
    | {
        mode: "review";
        assignmentId: string;
        attemptId: string;
    };

type Filter =
    | "all"
    | "active"
    | "completed"
    | "expired"
    | "cancelled";


// =====================================================
// FILTER CONFIGURATION
// =====================================================

const filters: {
    value: Filter;
    label: string;
}[] = [
    {
        value: "all",
        label: "All training"
    },
    {
        value: "active",
        label: "Not completed"
    },
    {
        value: "completed",
        label: "Completed"
    },
    {
        value: "expired",
        label: "Expired"
    },
    {
        value: "cancelled",
        label: "Cancelled"
    }
];


// =====================================================
// SHARED BUTTON STYLES
// =====================================================

const primary = `
    rounded-xl bg-teal-700 px-4 py-3
    text-sm font-semibold text-white
    hover:bg-teal-800
    disabled:cursor-not-allowed
    disabled:opacity-50
`;

const secondary = `
    rounded-xl border border-slate-300
    bg-white px-4 py-3 text-sm
    font-semibold text-slate-700
    hover:bg-slate-50 disabled:opacity-50
`;


// =====================================================
// HELPER 1 — FORMAT DATE
// =====================================================

const date = (value?: string | null) =>

    value && Number.isFinite(Date.parse(value))

        ? new Date(value).toLocaleDateString(
            undefined,
            {
                day: "numeric",
                month: "short",
                year: "numeric"
            }
        )

        : "—";


// =====================================================
// HELPER 2 — FORMAT SCORE
// =====================================================

const score = (value?: number | string | null) =>

    value == null ||
    !Number.isFinite(Number(value))

        ? "—"

        : `${Number(Number(value).toFixed(2))}%`;


// =====================================================
// HELPER 3 — FORMAT TRAINING STATUS
// =====================================================

function status(row: {
    effective_status: string;
    completion_status: string;
}) {

    return row.effective_status === "active"

        ? (
            row.completion_status === "not_started"
                ? "Not started"
                : "Incomplete"
        )

        : row.effective_status === "completed"

            ? "Completed"

            : row.effective_status === "expired"

                ? "Expired"

                : "Cancelled";
}


// =====================================================
// HELPER COMPONENT — STATUS LABEL
// =====================================================

function Status({ value }: { value: string }) {

    return (

        <span className={`
            inline-flex rounded-full
            px-3 py-1 text-xs font-semibold

            ${
                value === "Completed" ||
                value === "Passed"

                    ? "bg-emerald-50 text-emerald-800"

                    : value === "Failed"

                        ? "bg-red-50 text-red-800"

                        : "bg-slate-100 text-slate-700"
            }
        `}>

            {value}

        </span>
    );
}


// =====================================================
// COMPONENT — INDIVIDUAL COURSE HISTORY
//
// Fetches historical assignments only when the
// learner expands the training history section.
// =====================================================

function CourseHistory({
    runtime,
    path,
    courseId,
    onReview,
    busy
}: {
    runtime: ScormRuntimeApi;
    path?: string;
    courseId: string;
    onReview: (assignmentId: string, attemptId: string) => void;
    busy: boolean;
}) {

    const [page, setPage] = useState(1);

    const [reload, setReload] = useState(0);

    const [result, setResult] =
        useState<MyScormAssignmentsResponse | null>(null);

    const [error, setError] = useState("");

    const [loading, setLoading] = useState(true);


    // =================================================
    // FETCH ASSIGNMENT AND ASSESSMENT HISTORY
    // =================================================

    useEffect(() => {

        const controller = new AbortController();

        let current = true;

        setLoading(true);
        setError("");

        runtime.getMyAssignments(
            {
                course_id: courseId,
                include_assessments: true,
                page,
                limit: 8,
                status: "all"
            },
            controller.signal,
            path
        )

            .then(response => {

                if (!current) return;

                if (page > Math.max(1, response.total_pages)) {

                    setPage(
                        Math.max(1, response.total_pages)
                    );

                    return;
                }

                setResult(response);
            })

            .catch(error => {

                if (
                    current &&
                    !controller.signal.aborted
                ) {
                    setError(errorText(error));
                }
            })

            .finally(() => {

                if (current) {
                    setLoading(false);
                }
            });

        return () => {
            current = false;
            controller.abort();
        };

    }, [
        runtime,
        path,
        courseId,
        page,
        reload
    ]);


    // =================================================
    // HISTORY LOADING STATE
    // =================================================

    if (loading) {

        return (

            <p
                role="status"
                className="py-3 text-sm text-slate-500"
            >
                Loading training history...
            </p>
        );
    }


    // =================================================
    // HISTORY ERROR STATE
    // =================================================

    if (error) {

        return (

            <p
                role="alert"
                className="py-3 text-sm text-red-700"
            >

                {error}{" "}

                <button
                    className="font-semibold underline"
                    onClick={() =>
                        setReload(n => n + 1)
                    }
                >
                    Retry
                </button>

            </p>
        );
    }


    // =================================================
    // HISTORY RECORDS
    // =================================================

    return (

        <div className="space-y-3">

            {result?.data.map((row: MyScormAssignment) => (

                <div
                    key={row.assignment_id}
                    className="
                        rounded-xl border border-slate-200
                        bg-white p-4
                    "
                >

                    {/* ASSIGNMENT HEADER */}

                    <div className="
                        flex flex-wrap items-center
                        justify-between gap-3
                    ">

                        <div>

                            <p className="font-semibold">

                                {row.attempt_id
                                    ? "Training attempt"
                                    : "Assignment"
                                }

                                {" · "}

                                {date(row.assigned_at)}

                            </p>

                            <p className="
                                mt-1 text-xs text-slate-500
                            ">

                                {row.completed_at

                                    ? `Completed ${date(row.completed_at)}`

                                    : "Not completed"
                                }

                            </p>

                        </div>

                        <Status value={status(row)} />

                    </div>


                    {/* SCORE AND REVIEW ACTION */}

                    <div className="
                        mt-3 flex flex-wrap items-center
                        justify-between gap-3 text-sm
                    ">

                        <span>

                            Final / latest score:{" "}

                            <strong>
                                {score(row.score_percentage)}
                            </strong>

                        </span>

                        {row.effective_status === "completed" &&
                            row.attempt_id && (

                            <button
                                disabled={busy}
                                onClick={() =>
                                    onReview(
                                        row.assignment_id,
                                        row.attempt_id!
                                    )
                                }
                                className="
                                    font-semibold text-teal-800
                                    hover:underline disabled:opacity-50
                                "
                            >
                                Review training →
                            </button>

                        )}

                    </div>


                    {/* ASSESSMENT HISTORY */}

                    {Boolean(row.assessment_history?.length) && (

                        <details className="
                            mt-3 rounded-lg bg-slate-50 p-3
                        ">

                            <summary className="
                                cursor-pointer text-sm
                                font-semibold text-slate-700
                            ">

                                Assessment history
                                {" "}({row.assessment_history?.length})

                            </summary>

                            <div className="
                                mt-3 divide-y divide-slate-200
                            ">

                                {row.assessment_history?.map(a => (

                                    <div
                                        key={a.assessment_attempt_id}
                                        className="
                                            grid grid-cols-2 gap-2
                                            py-3 text-sm sm:grid-cols-4
                                        "
                                    >

                                        {/* ASSESSMENT ATTEMPT */}

                                        <span>

                                            Attempt {a.attempt_number}

                                            <small className="
                                                block text-slate-500
                                            ">
                                                {date(a.submitted_at)}
                                            </small>

                                        </span>


                                        {/* SCORE */}

                                        <span>

                                            <strong>
                                                {score(a.score_percentage)}
                                            </strong>

                                            <small className="
                                                block text-slate-500
                                            ">
                                                Score
                                            </small>

                                        </span>


                                        {/* CORRECT ANSWERS */}

                                        <span>

                                            {a.correct_answers_count}
                                            {" / "}
                                            {a.total_questions}

                                            <small className="
                                                block text-slate-500
                                            ">
                                                Correct answers
                                            </small>

                                        </span>


                                        {/* PASS / FAIL */}

                                        <span>

                                            <Status
                                                value={
                                                    a.status === "passed"
                                                        ? "Passed"
                                                        : "Failed"
                                                }
                                            />

                                        </span>

                                    </div>

                                ))}

                            </div>

                        </details>
                    )}

                </div>
            ))}


            {/* EMPTY HISTORY */}

            {result?.data.length === 0 && (

                <p className="text-sm text-slate-500">
                    No history found.
                </p>
            )}


            {/* HISTORY PAGINATION */}

            {result && result.total_pages > 1 && (

                <nav className="
                    flex items-center
                    justify-between gap-2 text-xs
                ">

                    <button
                        className={secondary}
                        disabled={page <= 1 || busy}
                        onClick={() =>
                            setPage(n => n - 1)
                        }
                    >
                        Previous
                    </button>

                    <span>
                        Page {page} / {result.total_pages}
                    </span>

                    <button
                        className={secondary}
                        disabled={
                            page >= result.total_pages ||
                            busy
                        }
                        onClick={() =>
                            setPage(n => n + 1)
                        }
                    >
                        Next
                    </button>

                </nav>
            )}

        </div>
    );
}


// =====================================================
// MAIN COMPONENT — MY SCORM TRAININGS
// =====================================================

export default function MyScormTrainings({
    api,
    assignmentsPath,
    onStartTraining,
    onReviewTraining
}: MyScormTrainingsProps) {


    // =================================================
    // INITIALIZE RUNTIME API
    // =================================================

    const runtime = useMemo(
        () => createScormRuntimeApi(api),
        [api]
    );


    // =================================================
    // FILTER AND PAGINATION STATE
    // =================================================

    const [filter, setFilter] =
        useState<Filter>("all");

    const [page, setPage] =
        useState(1);

    const [reload, setReload] =
        useState(0);


    // =================================================
    // DATA AND LOADING STATE
    // =================================================

    const [result, setResult] =
        useState<GroupedScormCoursesResponse | null>(null);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState("");


    // =================================================
    // TRAINING ACTION STATE
    // =================================================

    const [actionError, setActionError] =
        useState("");

    const [busyCourse, setBusyCourse] =
        useState<string | null>(null);

    const [launch, setLaunch] =
        useState<Launch | null>(null);


    // =================================================
    // EXPANDABLE HISTORY STATE
    // =================================================

    const [expanded, setExpanded] =
        useState<Record<string, boolean>>({});

    const lock = useRef(false);


    // =================================================
    // FETCH GROUPED TRAININGS
    // =================================================

    useEffect(() => {

        if (launch) return;

        const controller = new AbortController();

        let current = true;

        setLoading(true);
        setError("");

        runtime.getGroupedMyAssignments(
            {
                status: filter,
                page,
                limit: 12
            },
            controller.signal,
            assignmentsPath
        )

            .then(response => {

                if (!current) return;

                if (page > Math.max(1, response.total_pages)) {

                    setPage(
                        Math.max(1, response.total_pages)
                    );

                    return;
                }

                setResult(response);
            })

            .catch(error => {

                if (
                    current &&
                    !controller.signal.aborted
                ) {
                    setError(errorText(error));
                }
            })

            .finally(() => {

                if (current) {
                    setLoading(false);
                }
            });

        return () => {

            current = false;

            controller.abort();
        };

    }, [
        runtime,
        assignmentsPath,
        filter,
        page,
        reload,
        launch
    ]);


    // =================================================
    // OPEN ONLINE TRAINING
    // =================================================

    function open(assignmentId: string) {

        if (onStartTraining) {

            onStartTraining(assignmentId);

        } else {

            setLaunch({
                mode: "online",
                assignmentId
            });
        }
    }


    // =================================================
    // REVIEW COMPLETED TRAINING
    // =================================================

    function review(
        assignmentId: string,
        attemptId: string
    ) {

        if (lock.current) return;

        if (onReviewTraining) {

            onReviewTraining(
                assignmentId,
                attemptId
            );

        } else {

            setLaunch({
                mode: "review",
                assignmentId,
                attemptId
            });
        }
    }


    // =================================================
    // START / RESTART / RETAKE
    // =================================================

    async function start(row: GroupedScormCourse) {

        if (lock.current) return;

        lock.current = true;

        setBusyCourse(row.course_id);

        setActionError("");

        try {

            // EXISTING INCOMPLETE TRAINING

            if (row.effective_status === "active") {

                open(row.assignment_id);


            // RETAKE COMPLETED TRAINING

            } else if (
                row.effective_status === "completed"
            ) {

                const enrollment =
                    await eModuleCatalogueApi.enroll(
                        row.course_id,
                        true,
                        api
                    );

                open(enrollment.assignment_id);
            }

            if (onStartTraining) {
                setReload(n => n + 1);
            }

        } catch (error) {

            setActionError(errorText(error));

        } finally {

            lock.current = false;

            setBusyCourse(null);
        }
    }


    // =================================================
    // RETURN FROM TRAINING OR REVIEW
    // =================================================

    function back() {

        setLaunch(null);

        setReload(n => n + 1);
    }


    // =================================================
    // ONLINE PLAYER
    // =================================================

    if (launch?.mode === "online") {

        return (

            <OnlineScormPlayer
                api={api}
                assignmentId={launch.assignmentId}
                onExit={back}
            />

        );
    }


    // =================================================
    // REVIEW PLAYER
    // =================================================

    if (launch?.mode === "review") {

        return (

            <ScormReviewPlayer
                api={api}
                assignmentId={launch.assignmentId}
                attemptId={launch.attemptId}
                onExit={back}
            />

        );
    }


    // =================================================
    // MAIN UI
    // =================================================

    return (

        <main className="
            min-h-screen bg-slate-100
            px-4 py-7 text-slate-800 sm:px-8
        ">

            <div className="mx-auto max-w-6xl space-y-6">


                {/* =====================================
                    PAGE HEADER
                ===================================== */}

                <header className="
                    overflow-hidden rounded-2xl
                    bg-[#153447] p-7
                    text-white shadow-sm md:p-9
                ">

                    <p className="
                        text-xs font-bold uppercase
                        tracking-widest text-teal-200
                    ">
                        Maritime learning centre
                    </p>

                    <div className="
                        mt-3 flex flex-wrap items-end
                        justify-between gap-4
                    ">

                        <div>

                            <h1 className="
                                text-3xl font-bold md:text-4xl
                            ">
                                My SCORM Trainings
                            </h1>

                            <p className="
                                mt-2 max-w-xl text-sm
                                leading-relaxed text-slate-200
                            ">
                                Your E-modules, assessment results
                                and complete training history
                                in one place.
                            </p>

                        </div>

                        <button
                            disabled={loading || !!busyCourse}
                            onClick={() =>
                                setReload(n => n + 1)
                            }
                            className="
                                rounded-xl border border-white/30
                                px-4 py-2 text-sm font-semibold
                                hover:bg-white/10
                                disabled:opacity-50
                            "
                        >
                            Refresh
                        </button>

                    </div>

                </header>


                {/* =====================================
                    STATUS FILTERS
                ===================================== */}

                <div
                    className="flex flex-wrap gap-2"
                    role="group"
                    aria-label="Training status"
                >

                    {filters.map(item => (

                        <button
                            key={item.value}
                            aria-pressed={filter === item.value}
                            disabled={!!busyCourse}
                            onClick={() => {

                                setFilter(item.value);
                                setPage(1);
                                setExpanded({});
                            }}
                            className={`
                                rounded-xl px-4 py-2.5
                                text-sm font-semibold transition

                                ${
                                    filter === item.value

                                        ? "bg-[#153447] text-white"

                                        : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                                }
                            `}
                        >
                            {item.label}
                        </button>

                    ))}

                </div>


                {/* =====================================
                    ACTION ERROR
                ===================================== */}

                {actionError && (

                    <p
                        role="alert"
                        className="
                            rounded-xl border border-red-200
                            bg-red-50 p-4 text-red-800
                        "
                    >
                        {actionError}
                    </p>
                )}


                {/* =====================================
                    LOADING STATE
                ===================================== */}

                {loading ? (

                    <div
                        role="status"
                        className="space-y-4"
                    >

                        {[1, 2, 3].map(item => (

                            <div
                                key={item}
                                className="
                                    h-44 animate-pulse
                                    rounded-2xl border bg-white
                                "
                            />

                        ))}

                    </div>


                /* =====================================
                    ERROR STATE
                ===================================== */

                ) : error ? (

                    <div
                        role="alert"
                        className="
                            space-y-3 rounded-2xl bg-white p-8
                        "
                    >

                        <p className="text-red-700">
                            {error}
                        </p>

                        <button
                            className={primary}
                            onClick={() =>
                                setReload(n => n + 1)
                            }
                        >
                            Try again
                        </button>

                    </div>


                /* =====================================
                    EMPTY STATE
                ===================================== */

                ) : !result?.data.length ? (

                    <div className="
                        rounded-2xl border border-slate-200
                        bg-white p-12 text-center
                    ">

                        <h2 className="text-xl font-semibold">
                            No training found
                        </h2>

                        <p className="mt-2 text-sm text-slate-500">
                            Explore available E-modules
                            or choose another filter.
                        </p>

                    </div>

                ) : (

                    <>


                        {/* COURSE COUNT */}

                        <p className="
                            text-sm font-medium text-slate-500
                        ">

                            {result.total} E-module

                            {result.total === 1 ? "" : "s"}

                        </p>


                        {/* =============================
                            GROUPED TRAINING CARDS
                        ============================= */}

                        <div className="space-y-4">

                            {result.data.map(row => (

                                <article
                                    key={row.course_id}
                                    className="
                                        overflow-hidden
                                        rounded-2xl border
                                        border-slate-200
                                        bg-white shadow-sm
                                    "
                                >


                                    {/* COURSE SUMMARY */}

                                    <div className="
                                        grid gap-5 p-5
                                        sm:grid-cols-[160px_minmax(0,1fr)]
                                        md:p-6
                                    ">


                                        {/* COURSE COVER */}

                                        <div className="
                                            h-32 overflow-hidden
                                            rounded-xl
                                            bg-gradient-to-br
                                            from-[#153447]
                                            to-teal-700
                                            sm:h-full sm:min-h-36
                                        ">

                                            {row.cover_url ? (

                                                <img
                                                    className="
                                                        h-full w-full
                                                        object-cover
                                                    "
                                                    src={row.cover_url}
                                                    alt=""
                                                />

                                            ) : (

                                                <div className="
                                                    flex h-full min-h-32
                                                    items-center justify-center
                                                    text-sm font-bold
                                                    tracking-widest text-teal-100
                                                ">
                                                    E-MODULE
                                                </div>
                                            )}

                                        </div>


                                        {/* COURSE DETAILS */}

                                        <div className="min-w-0 space-y-3">


                                            {/* CATEGORY AND STATUS */}

                                            <div className="
                                                flex flex-wrap items-center
                                                justify-between gap-2
                                            ">

                                                <p className="
                                                    text-xs font-semibold
                                                    uppercase tracking-wide
                                                    text-teal-800
                                                ">

                                                    {
                                                        row.category ||
                                                        "Maritime training"
                                                    }

                                                </p>

                                                <Status value={status(row)} />

                                            </div>


                                            {/* COURSE TITLE */}

                                            <h2 className="
                                                break-words text-xl
                                                font-bold leading-snug
                                            ">
                                                {row.course_title}
                                            </h2>


                                            {/* COURSE DESCRIPTION */}

                                            {row.course_description && (

                                                <p className="
                                                    line-clamp-2 text-sm
                                                    leading-relaxed text-slate-600
                                                ">
                                                    {row.course_description}
                                                </p>
                                            )}


                                            {/* =================
                                                RESULT METRICS
                                            ================= */}

                                            <div className="
                                                grid grid-cols-2 gap-3
                                                rounded-xl bg-slate-50
                                                p-4 sm:grid-cols-4
                                            ">


                                                {/* LATEST SCORE */}

                                                <div>

                                                    <p className="
                                                        text-xs text-slate-500
                                                    ">
                                                        Latest score
                                                    </p>

                                                    <p className="
                                                        mt-1 text-xl font-bold
                                                    ">

                                                        {score(
                                                            row.latest_assessment_score ??
                                                            row.score_percentage
                                                        )}

                                                    </p>

                                                </div>


                                                {/* CORRECT ANSWERS */}

                                                <div>

                                                    <p className="
                                                        text-xs text-slate-500
                                                    ">
                                                        Correct answers
                                                    </p>

                                                    <p className="
                                                        mt-1 text-lg font-bold
                                                    ">

                                                        {
                                                            row.latest_total_questions != null

                                                                ? `${row.latest_correct_answers_count ?? 0} / ${row.latest_total_questions}`

                                                                : "—"
                                                        }

                                                    </p>

                                                </div>


                                                {/* ASSESSMENT RESULT */}

                                                <div>

                                                    <p className="
                                                        text-xs text-slate-500
                                                    ">
                                                        Assessment result
                                                    </p>

                                                    <div className="mt-1">

                                                        {row.latest_assessment_status ? (

                                                            <Status
                                                                value={
                                                                    row.latest_assessment_status === "passed"

                                                                        ? "Passed"

                                                                        : "Failed"
                                                                }
                                                            />

                                                        ) : "—"}

                                                    </div>

                                                </div>


                                                {/* COMPLETED TRAINING COUNT */}

                                                <div>

                                                    <p className="
                                                        text-xs text-slate-500
                                                    ">
                                                        Completed trainings
                                                    </p>

                                                    <p className="
                                                        mt-1 text-lg font-bold
                                                    ">
                                                        {row.completed_training_attempts}
                                                    </p>

                                                </div>

                                            </div>


                                            {/* =================
                                                TRAINING ACTIONS
                                            ================= */}

                                            <div className="flex flex-wrap gap-3">


                                                {/* REVIEW PREVIOUSLY COMPLETED TRAINING */}

                                                {row.latest_completed_assignment_id &&
                                                    row.latest_completed_attempt_id && (

                                                    <button
                                                        className={secondary}
                                                        disabled={!!busyCourse}
                                                        onClick={() =>
                                                            review(
                                                                row.latest_completed_assignment_id!,
                                                                row.latest_completed_attempt_id!
                                                            )
                                                        }
                                                    >
                                                        Review Training
                                                    </button>

                                                )}


                                                {/* START / RESTART / RETAKE */}

                                                {["active", "completed"].includes(
                                                    row.effective_status
                                                ) && (

                                                    <button
                                                        className={primary}
                                                        disabled={!!busyCourse}
                                                        onClick={() =>
                                                            void start(row)
                                                        }
                                                    >

                                                        {busyCourse === row.course_id

                                                            ? "Opening..."

                                                            : row.effective_status === "completed"

                                                                ? "Retake Training"

                                                                : row.attempt_id

                                                                    ? "Restart Training"

                                                                    : "Start Training"
                                                        }

                                                    </button>

                                                )}

                                            </div>

                                        </div>

                                    </div>


                                    {/* =========================
                                        EXPANDABLE COURSE HISTORY
                                    ========================= */}

                                    <div className="
                                        border-t border-slate-200
                                        bg-slate-50 px-5 py-3 md:px-6
                                    ">

                                        <button
                                            aria-expanded={
                                                !!expanded[row.course_id]
                                            }
                                            className="
                                                flex w-full items-center
                                                justify-between gap-3
                                                text-left text-sm
                                                font-semibold text-slate-700
                                            "
                                            onClick={() =>

                                                setExpanded(previous => ({
                                                    ...previous,

                                                    [row.course_id]:
                                                        !previous[row.course_id]
                                                }))
                                            }
                                        >

                                            <span>

                                                Training history

                                                {" "}({row.total_training_attempts}

                                                {" "}attempt

                                                {row.total_training_attempts === 1
                                                    ? ""
                                                    : "s"
                                                })

                                            </span>

                                            <span aria-hidden="true">

                                                {expanded[row.course_id]
                                                    ? "−"
                                                    : "+"
                                                }

                                            </span>

                                        </button>


                                        {/* LOAD HISTORY ON EXPANSION */}

                                        {expanded[row.course_id] && (

                                            <div className="pt-4">

                                                <CourseHistory
                                                    key={`${row.course_id}:${reload}`}
                                                    runtime={runtime}
                                                    path={assignmentsPath}
                                                    courseId={row.course_id}
                                                    onReview={review}
                                                    busy={!!busyCourse}
                                                />

                                            </div>
                                        )}

                                    </div>

                                </article>

                            ))}

                        </div>


                        {/* =============================
                            COURSE-LEVEL PAGINATION
                        ============================= */}

                        {result.total_pages > 1 && (

                            <nav className="
                                flex items-center
                                justify-between gap-3 text-sm
                            ">

                                <button
                                    className={secondary}
                                    disabled={
                                        page <= 1 ||
                                        !!busyCourse
                                    }
                                    onClick={() =>
                                        setPage(n => n - 1)
                                    }
                                >
                                    Previous
                                </button>

                                <span>
                                    Page {page} of {result.total_pages}
                                </span>

                                <button
                                    className={secondary}
                                    disabled={
                                        page >= result.total_pages ||
                                        !!busyCourse
                                    }
                                    onClick={() =>
                                        setPage(n => n + 1)
                                    }
                                >
                                    Next
                                </button>

                            </nav>
                        )}

                    </>

                )}

            </div>

        </main>
    );
}