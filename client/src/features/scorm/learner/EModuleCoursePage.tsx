import {
    useEffect,
    useRef,
    useState
} from "react";

import {
    useNavigate,
    useParams
} from "react-router-dom";

import api from "../../../config/axios";

import {
    eModuleCatalogueApi
} from "../catalogue/eModuleCatalogueApi";

import type {
    EModuleCatalogueItem
} from "../catalogue/eModuleCatalogue.types";

import type {
    MyScormAssignment
} from "../services/scormRuntimeApi";

import {
    errorText
} from "../builder/shared/components/ErrorMessage";

import OnlineScormPlayer from "./OnlineScormPlayer";
import ScormReviewPlayer from "./ScormReviewPlayer";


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


// =====================================================
// BUTTON STYLES
// =====================================================

const primary = `inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-teal-600 to-teal-800 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:from-teal-700 hover:to-teal-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-500/25 disabled:cursor-not-allowed disabled:opacity-50`;

const secondary = `inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-teal-300 hover:bg-teal-50 hover:text-teal-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-500/20 disabled:cursor-not-allowed disabled:opacity-50`;


// =====================================================
// COURSE PAGE
// =====================================================

export default function EModuleCoursePage() {

    const { courseId } = useParams();

    const navigate = useNavigate();

    const exit = () =>
        navigate("/training?tab=e-modules");

    return courseId ? (
        <CourseLaunch
            key={courseId}
            courseId={courseId}
            onExit={exit}
        />
    ) : (
        <main className="mx-auto max-w-4xl space-y-5 rounded-2xl border border-slate-200 bg-white p-8 text-slate-700">

            <p role="alert">
                Course ID is missing.
            </p>

            <button
                className={secondary}
                onClick={exit}
            >
                Back
            </button>

        </main>
    );
}


// =====================================================
// COURSE LAUNCH COMPONENT
// =====================================================

function CourseLaunch({
    courseId,
    onExit
}: {
    courseId: string;
    onExit: () => void;
}) {


    // =================================================
    // STATE MANAGEMENT
    // =================================================

    const [course, setCourse] =
        useState<EModuleCatalogueItem | null>(null);

    const [assignment, setAssignment] =
        useState<MyScormAssignment | null>(null);

    const [launch, setLaunch] =
        useState<Launch | null>(null);

    const [loading, setLoading] =
        useState(true);

    const [busy, setBusy] =
        useState(false);

    const [reload, setReload] =
        useState(0);

    const [loadError, setLoadError] =
        useState("");

    const [error, setError] =
        useState("");

    const lock = useRef(false);


    // =================================================
    // FETCH COURSE AND TRAINING STATE
    // =================================================

    useEffect(() => {

        const controller = new AbortController();

        let current = true;

        setLoading(true);
        setLoadError("");

        Promise.all([

            eModuleCatalogueApi.getAvailableCourse(
                courseId,
                controller.signal
            ),

            eModuleCatalogueApi.getCourseTrainingState(
                courseId,
                controller.signal
            )

        ])

            .then(([c, a]) => {

                if (current) {

                    setCourse(c);
                    setAssignment(a);

                    if (!c) {
                        setLoadError(
                            "This E-module is not available."
                        );
                    }
                }
            })

            .catch(error => {

                if (
                    current &&
                    !controller.signal.aborted
                ) {
                    setLoadError(errorText(error));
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

    }, [courseId, reload]);


    // =================================================
    // DETERMINE TRAINING STATUS
    // =================================================

    const completed =
        assignment?.effective_status === "completed";

    const active =
        assignment?.effective_status === "active" &&
        assignment.completion_status !== "completed" &&
        (
            !assignment.due_date ||
            Date.parse(assignment.due_date) > Date.now()
        );

    const canStart =
        course?.can_start === true &&
        (
            !assignment ||
            active ||
            completed
        );


    // =================================================
    // START / RESTART / RETAKE TRAINING
    // =================================================

    async function start() {

        if (
            lock.current ||
            loading ||
            loadError ||
            !canStart
        ) {
            return;
        }

        lock.current = true;

        setBusy(true);
        setError("");

        try {

            // Completed training creates a retake.
            // Active training reuses its assignment.

            const enrollment =
                await eModuleCatalogueApi.enroll(
                    courseId,
                    completed
                );

            setLaunch({
                mode: "online",
                assignmentId: enrollment.assignment_id
            });

        } catch (error) {

            setError(errorText(error));

        } finally {

            lock.current = false;
            setBusy(false);
        }
    }


    // =================================================
    // ONLINE PLAYER
    // =================================================

    if (launch?.mode === "online") {

        return (
            <OnlineScormPlayer
                api={api}
                assignmentId={launch.assignmentId}
                onExit={onExit}
            />
        );
    }


    // =================================================
    // READ-ONLY REVIEW PLAYER
    // =================================================

    if (launch?.mode === "review") {

        return (
            <ScormReviewPlayer
                api={api}
                assignmentId={launch.assignmentId}
                attemptId={launch.attemptId}
                onExit={onExit}
            />
        );
    }


    // =================================================
    // STATUS LABEL
    // =================================================

    const status = completed

        ? "Completed"

        : active && assignment?.attempt_id

            ? "Incomplete"

            : assignment &&
                assignment.effective_status !== "active"

                ? assignment.effective_status

                : "Not started";


    // =================================================
    // COURSE DETAILS UI
    // =================================================

    return (

        <main className="min-h-screen bg-[#f7faf9] px-4 py-6 text-slate-800 sm:px-8 sm:py-10">

            <div className="mx-auto max-w-6xl space-y-6">

                {/* BACK TO CATALOGUE */}

                <button
                    className="inline-flex items-center rounded-lg px-2 py-2 text-sm font-semibold text-teal-800 transition hover:bg-teal-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 disabled:opacity-50"
                    disabled={busy}
                    onClick={onExit}
                >
                    ← All E-modules
                </button>


                {/* LOADING STATE */}

                {loading ? (

                    <div
                        role="status"
                        className="rounded-2xl border border-teal-100 bg-gradient-to-br from-emerald-50 via-white to-sky-50 p-10 shadow-sm"
                    >

                        <div className="h-8 w-2/3 animate-pulse rounded-lg bg-teal-100 motion-reduce:animate-none" />

                        <p className="mt-5 text-sm font-medium text-slate-600">
                            Loading training...
                        </p>

                    </div>


                /* ERROR STATE */

                ) : loadError ? (

                    <section className="space-y-4 rounded-2xl border border-red-100 bg-white p-8 shadow-sm">

                        <h1 className="text-xl font-semibold text-slate-900">
                            Unable to load training
                        </h1>

                        <p
                            role="alert"
                            className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"
                        >
                            {loadError}
                        </p>

                        <button
                            className={primary}
                            onClick={() =>
                                setReload(n => n + 1)
                            }
                        >
                            Try again
                        </button>

                    </section>


                /* COURSE CONTENT */

                ) : course && (

                    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_10px_40px_rgba(15,23,42,0.05)]">


                        {/* COURSE HERO */}

                        <div className="grid md:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)]">

                            <div className="flex min-h-[280px] min-w-0 flex-col justify-center bg-gradient-to-br from-[#e6f6c7] via-[#eefaf5] to-[#d9edf8] p-7 text-slate-900 sm:p-10 lg:p-12">

                                <p className="text-xs font-semibold uppercase tracking-widest text-teal-800">
                                    {
                                        course.category ||
                                        "Maritime learning"
                                    }
                                </p>

                                <h1 className="mt-4 break-words text-3xl font-semibold leading-tight tracking-tight lg:text-4xl">
                                    {course.title}
                                </h1>

                                <p className="mt-5 border-l-2 border-teal-500 pl-3 text-sm font-medium text-slate-600">
                                    E-module · Learning and assessment
                                </p>

                            </div>


                            {/* SIGNED COVER IMAGE */}

                            {course.cover_url ? (

                                <img
                                    src={course.cover_url}
                                    alt=""
                                    className="h-full min-h-[280px] w-full object-cover md:max-h-[520px]"
                                />

                            ) : (

                                <div className="flex min-h-[280px] items-center justify-center bg-gradient-to-br from-teal-100 via-emerald-50 to-sky-100 p-6">

                                    <span className="rounded-xl border border-white/80 bg-white/70 px-6 py-4 text-sm font-semibold uppercase tracking-widest text-teal-900">
                                        Learning centre
                                    </span>

                                </div>
                            )}

                        </div>


                        {/* COURSE INFORMATION */}

                        <div className="space-y-7 p-6 sm:p-9 lg:p-12">


                            {/* STATUS AND LATEST SCORE */}

                            <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 pb-5">

                                <span className={`
                                    rounded-full px-3 py-1
                                    text-xs font-semibold

                                    ${
                                        completed

                                            ? "bg-emerald-50 text-emerald-800"

                                            : "bg-slate-100 text-slate-700"
                                    }
                                `}>
                                    {status}
                                </span>

                                {assignment?.score_percentage != null && (

                                    <span className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600">

                                        Latest score:{" "}

                                        <strong>
                                            {Number(assignment.score_percentage)}%
                                        </strong>

                                    </span>
                                )}

                            </div>


                            {/* DESCRIPTION */}

                            {course.description && (

                                <p className="max-w-4xl whitespace-pre-wrap break-words text-base leading-8 text-slate-700">
                                    {course.description}
                                </p>

                            )}


                            {/* LEARNING OBJECTIVES */}

                            {Boolean(course.learning_objectives?.length) && (

                                <div className="rounded-xl border border-teal-100 bg-gradient-to-br from-emerald-50/70 via-white to-sky-50/50 p-5 sm:p-7">

                                    <h2 className="text-lg font-semibold tracking-tight text-slate-900">
                                        Learning objectives
                                    </h2>

                                    <ul className="mt-4 list-disc space-y-3 pl-5 text-sm leading-7 text-slate-700 marker:text-teal-600">

                                        {course.learning_objectives?.map(
                                            (objective, index) => (
                                                <li key={index}>
                                                    {objective}
                                                </li>
                                            )
                                        )}

                                    </ul>

                                </div>
                            )}


                            {/* TRAINING INSTRUCTIONS */}

                            <p className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm leading-7 text-slate-600">

                                Visit each lesson and answer the final
                                assessment. Completion is recorded when
                                you select Complete Training on the last
                                question.

                            </p>


                            {/* TRAINING ACTIONS */}

                            <div className="flex flex-wrap items-center gap-3 border-t border-slate-200 pt-6">


                                {/* START / RESTART / RETAKE */}

                                {canStart && (

                                    <button
                                        className={primary}
                                        disabled={busy}
                                        onClick={() => void start()}
                                    >

                                        {busy

                                            ? "Opening..."

                                            : completed

                                                ? "Retake Training"

                                                : assignment?.attempt_id

                                                    ? "Restart Training"

                                                    : "Start Training"
                                        }

                                    </button>
                                )}


                                {/* REVIEW COMPLETED TRAINING */}

                                {completed && assignment?.attempt_id && (

                                    <button
                                        className={secondary}
                                        disabled={busy}
                                        onClick={() =>
                                            setLaunch({
                                                mode: "review",
                                                assignmentId:
                                                    assignment.assignment_id,
                                                attemptId:
                                                    assignment.attempt_id!
                                            })
                                        }
                                    >
                                        Review Training
                                    </button>
                                )}


                                {/* UNAVAILABLE TRAINING */}

                                {!canStart && !completed && (

                                    <p className="text-sm text-slate-600">
                                        Training is currently unavailable.
                                    </p>
                                )}

                            </div>


                            {/* ENROLLMENT ERROR */}

                            {error && (

                                <div
                                    role="alert"
                                    className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-relaxed text-red-800"
                                >

                                    {error}

                                    <button
                                        className="ml-3 font-semibold underline underline-offset-4 focus-visible:outline-teal-600"
                                        onClick={() => {
                                            setError("");
                                            setReload(n => n + 1);
                                        }}
                                    >
                                        Refresh status
                                    </button>

                                </div>
                            )}

                        </div>

                    </section>

                )}

            </div>

        </main>
    );
}