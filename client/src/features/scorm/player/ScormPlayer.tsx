import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
    type CSSProperties,
    type ReactNode
} from "react";

import { usePlayerContext } from "./context/PlayerContext";
import { usePlayer } from "./hooks/usePlayer";
import { usePlayerProgress } from "./hooks/usePlayerProgress";
import { usePlayerSession } from "./hooks/usePlayerSession";
import { useAssessment } from "./hooks/useAssessment";
import { useAssessmentCountdown } from "./hooks/useAssessmentTimer";
import { useBookmark } from "./hooks/useBookmark";
import { useConnection } from "./hooks/useConnection";

import {
    createNavigationPolicy,
    sortLessons,
    getVisibleBlocks
} from "./core/navigationEngine";

import { requiredItems } from "./core/progressEngine";
import { normalizeRuntimeError } from "./core/runtimeErrors";
import type { ScormCourse } from "./types/course.types";

import CourseCover from "./components/CourseCover";
import PlayerLayout from "./components/PlayerLayout";
import PlayerHeader from "./components/PlayerHeader";
import LessonSidebar from "./components/LessonSidebar";
import LessonRenderer from "./components/LessonRenderer";
import LessonNavigation from "./components/LessonNavigation";
import ContentSearch from "./components/ContentSearch";

import { resolveAsset } from "./blocks/blockSupport";

import AssessmentIntro from "./assessment/AssessmentIntro";
import AssessmentPlayer from "./assessment/AssessmentPlayer";
import AssessmentResult from "./assessment/AssessmentResult";

import LoadingScreen from "./screens/LoadingScreen";
import CompletionScreen from "./screens/CompletionScreen";
import ReconnectScreen from "./screens/ReconnectScreen";
import SessionExpiredScreen from "./screens/SessionExpiredScreen";
import PlayerErrorScreen from "./screens/PlayerErrorScreen";

import type {
    PlayerErrorType
} from "./screens/PlayerErrorScreen";

import "./styles/theme.css";
import "./styles/player.css";


// =====================================================
// PLAYER PROPS
// =====================================================

export interface ScormPlayerProps {
    /** Called after confirmed session closure, or explicit user-approved abandonment. */
    onExit: () => void | Promise<void>;

    /** Optional when a cover is available. Without a cover, launch automatically. */
    autoStart?: boolean;

    heartbeatIntervalSeconds?: number;
}


// =====================================================
// EXISTING UTILITIES
// =====================================================

const ignoreRejection = (action: Promise<unknown>) => {
    void action.catch(() => undefined);
};

const deny = () => false;

const isActiveScreen = (status: string) =>
    status === "learning" || status === "assessment";


// =====================================================
// EXISTING THEME CONFIGURATION
// =====================================================

/** Accept safe theme values only. All remaining tokens come from theme.css. */

function themeStyle(
    course: ScormCourse | null
): CSSProperties {

    const theme = course?.theme_config;

    const variables: Record<string, string> = {};

    const colors = [
        ["primaryColor", "--scorm-primary"],
        ["secondaryColor", "--scorm-text-secondary"],
        ["backgroundColor", "--scorm-background"],
        ["surfaceColor", "--scorm-surface"],
        ["textColor", "--scorm-text"]
    ] as const;

    for (const [key, variable] of colors) {

        const value = theme?.[key];

        if (
            typeof value === "string" &&
            /^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(value)
        ) {
            variables[variable] = value;
        }
    }

    const radius = theme?.borderRadius;

    if (
        typeof radius === "number" &&
        Number.isFinite(radius) &&
        radius >= 0 &&
        radius <= 48
    ) {
        variables["--scorm-radius"] = `${radius}px`;

    } else if (
        typeof radius === "string" &&
        /^\d{1,2}(?:\.\d{1,2})?(?:px|rem)$/.test(radius)
    ) {
        variables["--scorm-radius"] = radius;
    }

    const font = theme?.fontFamily;

    if (
        typeof font === "string" &&
        font.length <= 120 &&
        /^[\w\s,"'-]+$/.test(font)
    ) {
        variables["--scorm-font"] = font;
    }

    return variables as CSSProperties;
}


// =====================================================
// SCREEN NOTICE — UPDATED UI
// =====================================================

function ScreenNotice({
    children
}: {
    children: ReactNode;
}) {
    return (
        <section className="
            mx-auto max-w-4xl
            space-y-3
            rounded-xl
            border border-teal-100
            bg-gradient-to-br
            from-emerald-50/50
            via-white
            to-sky-50/50
            p-6 text-slate-800
            sm:p-8
        ">
            {children}
        </section>
    );
}


// =====================================================
// MAIN SCORM PLAYER
// =====================================================

/** Mount under a PlayerProvider with a stable adapter for the entire launch. */

export default function ScormPlayer({
    onExit,
    autoStart = false,
    heartbeatIntervalSeconds = 30
}: ScormPlayerProps) {

    const { runtime, setState } = usePlayerContext();

    // These hooks remain mounted when the UI switches
    // between lifecycle screens.

    const player = usePlayer();

    const progress = usePlayerProgress();

    const assessment = useAssessment();

    const {
        state,
        reportError,
        startTraining,
        reconnect,
        exitTraining,
        finishTraining,
        review
    } = player;

    const {
        course,
        attempt,
        session,
        status
    } = state;


    // =================================================
    // EXISTING RUNTIME STATE
    // =================================================

    const readOnly = Boolean(
        runtime.readOnly ||
        status === "review" ||
        attempt?.completion_status === "completed"
    );

    const active = isActiveScreen(status);

    const lesson =
        course?.lessons.find(
            item => item.lesson_id === state.currentLessonId
        ) ?? null;

    const currentAssessment =
        assessment.assessment?.lesson_id === lesson?.lesson_id
            ? assessment.assessment
            : null;

    const currentResult =
        currentAssessment
            ? assessment.result
            : null;

    const timer = useAssessmentCountdown(
        currentAssessment?.deadline_at ?? null
    );

    const assessmentInProgress = Boolean(
        currentAssessment &&
        !currentResult &&
        timer.validDeadline &&
        !timer.expired &&
        !readOnly
    );


    // =================================================
    // EXISTING LOCAL STATE
    // =================================================

    const [busy, setBusy] = useState(false);

    const [exiting, setExiting] = useState(false);

    const [exitFailed, setExitFailed] = useState(false);

    const [
        refreshedResultId,
        setRefreshedResultId
    ] = useState<string | null>(null);

    const [message, setMessage] =
        useState<string | null>(null);

    const [sidebarOpen, setSidebarOpen] = useState(() =>
        typeof window !== "undefined" &&
        typeof window.matchMedia === "function" &&
        window.matchMedia("(min-width: 1024px)").matches
    );

    const [searchOpen, setSearchOpen] = useState(false);

    const [retryCount, setRetryCount] = useState(0);

    const [recovering, setRecovering] = useState(false);

    const [attemptCounts, setAttemptCounts] =
        useState<Record<string, number>>({});


    // =================================================
    // EXISTING REFERENCES
    // =================================================

    const actionLock = useRef(false);

    const launched = useRef(false);

    const ended = useRef(false);

    const initialReview = useRef(
        Boolean(runtime.readOnly)
    );

    const mounted = useRef(false);

    useEffect(() => {
        mounted.current = true;

        return () => {
            mounted.current = false;
        };
    }, []);


    // =================================================
    // EXISTING PROGRESS AND NAVIGATION POLICY
    // =================================================

    const completedBlockIds =
        progress.completedBlockIds;

    const completedLessonIds =
        state.progress?.completed_lesson_ids ?? [];

    const allCompletedBlocks = [
        ...new Set([
            ...completedBlockIds,
            ...progress.passedKnowledgeCheckIds
        ])
    ];

    const policy = course
        ? createNavigationPolicy(course, {
            currentLessonId: state.currentLessonId,
            completedLessonIds,
            completedBlockIds: allCompletedBlocks,
            readOnly,
            assessmentActive: assessmentInProgress
        })
        : null;

    const canNavigate =
        policy?.canNavigate ?? deny;

    const canOpenBlock =
        policy?.canOpenBlock ?? deny;

    const gatingEnabled =
        policy?.gatingEnabled ?? false;

    const sidebarEnabled =
        course?.navigation_config?.sidebar_enabled !== false;

    const searchEnabled =
        sidebarEnabled &&
        Boolean(policy?.searchEnabled);

    const readyToComplete = Boolean(
        state.progress?.ready_to_complete &&
        !readOnly
    );

    const disabled =
        busy ||
        exiting ||
        recovering ||
        state.saving ||
        assessment.starting ||
        assessment.submitting;

    const passedCurrentAssessment = Boolean(
        lesson && (
            completedLessonIds.includes(lesson.lesson_id) ||
            currentResult?.assessment.status === "passed"
        )
    );

    const theme = useMemo(
        () => themeStyle(course),
        [course]
    );


    // =================================================
    // EXISTING ERROR HANDLING
    // =================================================

    // Recovery and state transitions are centralized.
    // Domain errors stay on the assessment screen instead
    // of masquerading as a network failure.

    const handleActionError = useCallback(
        (error: unknown) => {

            const normalized =
                normalizeRuntimeError(error);

            setMessage(normalized.message);

            const fatal = [
                "unauthorized",
                "forbidden",
                "not_found",
                "assignment_expired",
                "assignment_cancelled",
                "content_invalid",
                "scorm_api_missing"
            ].includes(normalized.type);

            if (
                fatal ||
                normalized.retryable ||
                normalized.type === "session_expired"
            ) {
                reportError(error);
            }

            return normalized;

        },
        [reportError]
    );


    // =================================================
    // EXISTING ACTION LOCKING
    // =================================================

    const runAction = useCallback(
        async <T,>(
            operation: () => Promise<T>
        ): Promise<T> => {

            if (actionLock.current) {
                throw new Error(
                    "Another player action is in progress."
                );
            }

            actionLock.current = true;

            setBusy(true);

            setMessage(null);

            try {
                return await operation();

            } catch (error) {

                handleActionError(error);

                throw error;

            } finally {

                actionLock.current = false;

                if (mounted.current) {
                    setBusy(false);
                }
            }
        },
        [handleActionError]
    );


    // =================================================
    // EXISTING START TRAINING
    // =================================================

    const start = useCallback(async () => {

        await runAction(async () => {

            await startTraining();

            // A dedicated review launch goes straight
            // to read-only content.

            if (initialReview.current) {

                setState(previous => ({
                    ...previous,
                    status: "review"
                }));
            }
        });

    }, [runAction, startTraining, setState]);


    // =================================================
    // EXISTING AUTOMATIC START
    // =================================================

    useEffect(() => {

        if (
            status !== "cover" ||
            launched.current ||
            !(autoStart || !course || initialReview.current)
        ) {
            return;
        }

        launched.current = true;

        ignoreRejection(start());

    }, [status, course, autoStart, start]);


    // =================================================
    // EXISTING RUNTIME RECOVERY
    // =================================================

    const recoverRuntime = useCallback(async () => {

        if (!attempt) {

            await startTraining();

            if (initialReview.current) {

                setState(previous => ({
                    ...previous,
                    status: "review"
                }));
            }

        } else {

            await reconnect();

            if (initialReview.current) {

                setState(previous => ({
                    ...previous,
                    status: "review"
                }));
            }
        }

    }, [
        attempt,
        startTraining,
        reconnect,
        setState
    ]);


    const connection = useConnection({
        runtime,
        enabled: active && !readOnly && !exiting,
        onReconnect: recoverRuntime,
        onError: reportError
    });


    const recover = async () => {

        if (actionLock.current) {
            return;
        }

        setRecovering(true);

        setRetryCount(count => count + 1);

        try {

            await runAction(async () => {

                await connection.reconnect();

                setRefreshedResultId(
                    assessment.result?.assessment
                        .assessment_attempt_id ?? null
                );
            });

        } catch {

            /* Error and lifecycle state were set by the hooks. */

        } finally {

            if (mounted.current) {
                setRecovering(false);
            }
        }
    };


    // =================================================
    // EXISTING SESSION MANAGEMENT
    // =================================================

    usePlayerSession({
        runtime,

        sessionId: session?.session_id ?? null,

        enabled:
            active &&
            !readOnly &&
            !exiting &&
            !recovering,

        intervalSeconds: heartbeatIntervalSeconds,

        onError: connection.reportError,

        onSuccess: connection.confirmConnected
    });


    // =================================================
    // EXISTING BOOKMARK MANAGEMENT
    // =================================================

    const saveObservedBookmark = useCallback(
        async (
            lessonId: string,
            blockId: string | null
        ) => {

            if (runtime.readOnly) {
                return;
            }

            await progress.saveBookmark(
                lessonId,
                blockId
            );

            setState(previous =>
                previous.currentLessonId === lessonId
                    ? {
                        ...previous,
                        currentBlockId: blockId
                    }
                    : previous
            );
        },
        [
            runtime,
            progress.saveBookmark,
            setState
        ]
    );


    const bookmark = useBookmark({
        lesson,

        enabled:
            status === "learning" &&
            !readOnly &&
            !exiting,

        saveBookmark: saveObservedBookmark,

        onError: handleActionError
    });


    // Restore after a lesson mounts or a reconnect.
    // Do not scroll on each save.

    const bookmarkId = useRef(
        state.currentBlockId
    );

    bookmarkId.current = state.currentBlockId;


    useEffect(() => {

        if (
            status !== "learning" &&
            status !== "review"
        ) {
            return;
        }

        const frame = window.requestAnimationFrame(() => {

            if (
                !bookmark.restoreBookmark(
                    bookmarkId.current
                )
            ) {
                bookmark.restoreBookmark(null);
            }
        });

        return () =>
            window.cancelAnimationFrame(frame);

    }, [
        status,
        state.currentLessonId,
        bookmark.restoreBookmark
    ]);


    // =================================================
    // EXISTING UNSUBMITTED ANSWERS PROTECTION
    // =================================================

    // Browser close is not a reliable opportunity for
    // an async REST/SCORM write.

    const hasUnsubmittedAnswers = Boolean(
        currentAssessment &&
        !currentResult &&
        Object.keys(assessment.answers).length
    );


    useEffect(() => {

        if (readOnly) {
            return;
        }

        const warn = (
            event: BeforeUnloadEvent
        ) => {

            if (
                progress.hasPendingSaves ||
                hasUnsubmittedAnswers ||
                busy
            ) {
                event.preventDefault();

                event.returnValue = "";
            }
        };

        window.addEventListener(
            "beforeunload",
            warn
        );

        return () =>
            window.removeEventListener(
                "beforeunload",
                warn
            );

    }, [
        readOnly,
        progress.hasPendingSaves,
        hasUnsubmittedAnswers,
        busy
    ]);


    // =================================================
    // EXISTING LESSON NAVIGATION
    // =================================================

    async function navigate(
        lessonId: string,
        blockId: string | null = null
    ) {

        const target = course?.lessons.find(
            item => item.lesson_id === lessonId
        );

        if (
            !target ||
            !canNavigate(target) ||
            assessmentInProgress ||
            ![
                "learning",
                "assessment",
                "review"
            ].includes(status)
        ) {
            return;
        }

        if (blockId) {

            const targetBlock = target.blocks.find(
                block => block.block_id === blockId
            );

            if (
                !targetBlock ||
                !canOpenBlock(target, targetBlock)
            ) {
                return;
            }
        }

        await runAction(async () => {

            if (!readOnly) {

                await bookmark.flush();

                await progress.saveBookmark(
                    lessonId,
                    blockId
                );
            }

            if (
                lessonId !== state.currentLessonId
            ) {
                assessment.reset();
            }

            setState(previous => ({
                ...previous,

                currentLessonId: lessonId,

                currentBlockId: blockId,

                status: readOnly
                    ? "review"
                    : target.lesson_type === "assessment"
                        ? "assessment"
                        : "learning",

                error: null
            }));

            setSearchOpen(false);

            if (
                typeof window !== "undefined" &&
                typeof window.matchMedia === "function" &&
                !window.matchMedia(
                    "(min-width: 1024px)"
                ).matches
            ) {
                setSidebarOpen(false);
            }

            // Same-lesson search does not trigger the
            // lesson-change restoration effect.

            if (
                lessonId === state.currentLessonId
            ) {
                window.requestAnimationFrame(() =>
                    bookmark.restoreBookmark(blockId)
                );
            }
        });
    }


    const onNavigate = (id: string) =>
        navigate(id).catch(() => undefined);


    const onSearchSelect = (
        id: string,
        blockId: string | null
    ) =>
        navigate(
            id,
            blockId
        ).catch(() => undefined);


    // =================================================
    // EXISTING BLOCK VALIDATION
    // =================================================

    function verifyBlock(
        lessonId: string,
        blockId: string,
        knowledge: boolean
    ) {

        if (
            readOnly ||
            status !== "learning" ||
            lesson?.lesson_id !== lessonId
        ) {
            throw new Error(
                "Block is not available."
            );
        }

        const block = lesson.blocks.find(
            item => item.block_id === blockId
        );

        if (
            !block ||
            !canOpenBlock(lesson, block) ||
            (
                block.block_type === "knowledge_check"
            ) !== knowledge
        ) {
            throw new Error(
                "Block is not available."
            );
        }

        if (
            gatingEnabled &&
            block.block_type === "divider" &&
            block.block_variant === "continue"
        ) {

            const ordered = getVisibleBlocks(
                lesson.blocks,
                allCompletedBlocks,
                true
            );

            const index = ordered.findIndex(
                item => item.block_id === blockId
            );

            const requiredIds = new Set(
                requiredItems(lesson.blocks).map(
                    item => item.block_id
                )
            );

            if (
                ordered.slice(0, index).some(
                    item =>
                        requiredIds.has(item.block_id) &&
                        !allCompletedBlocks.includes(
                            item.block_id
                        )
                )
            ) {
                throw new Error(
                    "Complete earlier required blocks first."
                );
            }
        }
    }


    // =================================================
    // EXISTING BLOCK COMPLETION
    // =================================================

    async function completeBlock(
        lessonId: string,
        blockId: string
    ) {

        await runAction(async () => {

            verifyBlock(
                lessonId,
                blockId,
                false
            );

            await progress.completeBlock(
                lessonId,
                blockId
            );

            setState(previous => ({
                ...previous,
                currentBlockId: blockId
            }));
        });
    }


    // =================================================
    // EXISTING KNOWLEDGE CHECK
    // =================================================

    async function submitKnowledgeCheck(
        blockId: string,
        options: string[]
    ) {

        return runAction(async () => {

            verifyBlock(
                lesson?.lesson_id ?? "",
                blockId,
                true
            );

            return progress.submitKnowledgeCheck(
                blockId,
                options
            );
        });
    }


    // =================================================
    // EXISTING START ASSESSMENT
    // =================================================

    async function startAssessment(
        lessonId: string
    ) {

        await runAction(async () => {

            if (
                readOnly ||
                status !== "assessment" ||
                lesson?.lesson_id !== lessonId ||
                lesson.lesson_type !== "assessment" ||
                passedCurrentAssessment
            ) {
                throw new Error(
                    "Assessment is not available."
                );
            }

            // Server/local adapter decides whether to
            // reuse an active attempt or start another.

            const next = await assessment.start(
                lessonId
            );

            setAttemptCounts(previous => ({
                ...previous,
                [lessonId]: next.attempt_number
            }));
        });
    }


    // =================================================
    // EXISTING ASSESSMENT SUBMISSION
    // =================================================

    async function submitAssessment() {

        return runAction(async () => {

            if (
                !currentAssessment ||
                readOnly ||
                timer.expired ||
                status !== "assessment"
            ) {
                throw new Error(
                    "Assessment is not available for submission."
                );
            }

            return assessment.submit();
        });
    }


    // =================================================
    // EXISTING FINISH TRAINING
    // =================================================

    async function finish() {

        await runAction(async () => {

            if (
                !readyToComplete ||
                assessmentInProgress
            ) {
                throw new Error(
                    "Complete the required training first."
                );
            }

            await bookmark.flush();

            await finishTraining();

        }).catch(() => undefined);
    }


    // =================================================
    // EXISTING EXIT TRAINING
    // =================================================

    async function exit() {

        if (actionLock.current) {
            return;
        }

        if (
            hasUnsubmittedAnswers &&
            !window.confirm(
                "Your unsubmitted assessment answers will be lost. Leave training?"
            )
        ) {
            return;
        }

        setExiting(true);

        setExitFailed(false);

        try {

            await runAction(async () => {

                if (ended.current) {

                    await onExit();

                    return;
                }

                if (!readOnly) {
                    await bookmark.flush();
                }

                await exitTraining(async () => {

                    ended.current = true;

                    await onExit();
                });
            });

        } catch {

            setExitFailed(true);

            /* Do not dismiss a launch when saving/ending failed. */

        } finally {

            if (mounted.current) {
                setExiting(false);
            }
        }
    }


    // =================================================
    // EXISTING ABANDON TRAINING
    // =================================================

    // A fatal server rejection or an unavailable LMS
    // may prevent a normal exit.

    async function abandon() {

        if (
            actionLock.current ||
            !window.confirm(
                "Leave without confirming pending saves or session closure? Unsaved progress and answers may be lost."
            )
        ) {
            return;
        }

        setExiting(true);

        try {

            await onExit();

        } catch {

            setMessage(
                "Unable to close the player. Try again."
            );

        } finally {

            if (mounted.current) {
                setExiting(false);
            }
        }
    }


    // =================================================
    // EXISTING ASSESSMENT REFRESH STATE
    // =================================================

    const refreshWarning =
        assessment.refreshError &&
        assessment.result?.assessment
            .assessment_attempt_id !== refreshedResultId
            ? assessment.refreshError
            : null;

    const actionMessage =
        message ?? refreshWarning;


    // =================================================
    // ACTION NOTICE — UPDATED UI
    // =================================================

    const notice = actionMessage ? (

        <div
            role="alert"
            className="
                mx-auto mb-4 max-w-4xl
                rounded-xl
                border border-amber-200
                bg-amber-50
                p-4
                text-sm leading-6
                text-amber-900
            "
        >

            <p>{actionMessage}</p>

            {/* REFRESH CONFIRMED PROGRESS */}

            {refreshWarning && (
                <button
                    type="button"
                    disabled={disabled}
                    className="
                        mt-2 rounded-md
                        border border-amber-200
                        bg-white px-3 py-2
                        text-xs font-semibold underline
                    "
                    onClick={() =>
                        ignoreRejection(
                            runAction(async () => {

                                await player.refresh();

                                setRefreshedResultId(
                                    assessment.result?.assessment
                                        .assessment_attempt_id ?? null
                                );
                            })
                        )
                    }
                >
                    Refresh confirmed progress
                </button>
            )}

            {/* RETRY UNSAVED PROGRESS */}

            {progress.hasPendingSaves && !readOnly && (
                <button
                    type="button"
                    disabled={disabled}
                    className="
                        ml-3 mt-2 rounded-md
                        border border-amber-200
                        bg-white px-3 py-2
                        text-xs font-semibold underline
                    "
                    onClick={() =>
                        ignoreRejection(
                            runAction(async () => {
                                await progress.retryFailed();
                            })
                        )
                    }
                >
                    Retry unsaved progress
                </button>
            )}

            {/* LEAVE WITHOUT CONFIRMING SAVES */}

            {exitFailed && (
                <button
                    type="button"
                    disabled={disabled}
                    className="
                        ml-3 mt-2 rounded-md
                        border border-amber-200
                        bg-white px-3 py-2
                        text-xs font-semibold underline
                    "
                    onClick={() =>
                        ignoreRejection(abandon())
                    }
                >
                    Leave without confirming saves
                </button>
            )}

        </div>

    ) : null;


    const leaveWithoutConfirmation = (

        <div className="p-4 text-center">

            <button
                type="button"
                disabled={disabled}
                className="
                    inline-flex rounded-lg
                    border border-slate-200
                    bg-white px-4 py-2.5
                    text-sm font-medium text-slate-600
                    underline-offset-4
                    hover:bg-slate-50 hover:underline
                    disabled:opacity-50
                "
                onClick={() =>
                    ignoreRejection(abandon())
                }
            >
                Leave without confirming saves
            </button>

        </div>
    );


    // =================================================
    // EXISTING ERROR TYPE AND PROGRESS
    // =================================================

    const errorType = player.runtimeError?.type;

    const screenErrorType: PlayerErrorType =
        errorType === "session_expired" ||
        errorType === "assessment_expired" ||
        errorType === "assessment_exhausted" ||
        errorType === "conflict"
            ? "runtime_error"
            : errorType ?? "unknown";

    const progressValue =
        state.progress?.progress_percentage ??
        Number(attempt?.progress_percentage ?? 0);

    let content: ReactNode;


    // =================================================
    // COURSE COVER SCREEN
    // =================================================

    if (status === "cover") {

        content = course ? (

            <>

                {notice}

                <CourseCover
                    title={course.title}

                    description={course.description}

                    category={course.category ?? undefined}

                    coverUrl={
                        resolveAsset(
                            course,
                            course.cover_asset_id
                        )?.url ?? null
                    }

                    durationMinutes={
                        course.estimated_duration_minutes
                    }

                    objectives={
                        course.learning_objectives
                    }

                    audience={
                        course.target_audience
                    }

                    lessons={
                        sortLessons(course.lessons)
                    }

                    progress={progressValue}

                    loading={busy}

                    actionLabel={
                        initialReview.current
                            ? "Review Training"
                            : runtime.mode === "preview"
                                ? "Start Preview"
                                : "Start Training"
                    }

                    onStart={() =>
                        start().catch(() => undefined)
                    }
                />

                {/* EXIT ACTION */}

                <div className="px-4 pb-6 pt-2 text-center">

                    <button
                        type="button"
                        disabled={disabled}
                        className="
                            inline-flex rounded-lg
                            border border-slate-200
                            bg-white px-4 py-2.5
                            text-sm font-medium text-slate-600
                            underline-offset-4
                            hover:bg-slate-50 hover:underline
                            disabled:opacity-50
                        "
                        onClick={() =>
                            ignoreRejection(exit())
                        }
                    >
                        Exit
                    </button>

                </div>

            </>

        ) : (

            <LoadingScreen
                title="Opening training"
                message="Retrieving course content and saved progress."
            />
        );


    // =================================================
    // LOADING SCREEN
    // =================================================

    } else if (status === "loading") {

        content = (

            <LoadingScreen
                title="Loading training"
                message="Preparing your learning session."
            />
        );


    // =================================================
    // RECONNECTING SCREEN
    // =================================================

    } else if (status === "reconnecting") {

        content = (

            <>

                <ReconnectScreen
                    courseTitle={course?.title}

                    progress={progressValue}

                    reconnecting={recovering}

                    retryCount={retryCount}

                    hasUnsavedProgress={
                        progress.hasPendingSaves ||
                        hasUnsubmittedAnswers
                    }

                    assessmentActive={
                        assessmentInProgress
                    }

                    message={state.error ?? undefined}

                    onReconnect={recover}

                    onExit={exit}
                />

                {notice}

                {leaveWithoutConfirmation}

            </>
        );


    // =================================================
    // SESSION EXPIRED SCREEN
    // =================================================

    } else if (status === "session_expired") {

        content = (

            <>

                <SessionExpiredScreen
                    courseTitle={course?.title}

                    progress={progressValue}

                    lastLessonTitle={lesson?.title}

                    assessmentActive={
                        assessmentInProgress
                    }

                    assessmentDeadline={
                        currentAssessment?.deadline_at
                    }

                    canResume={!readOnly}

                    hasUnsavedProgress={
                        progress.hasPendingSaves ||
                        hasUnsubmittedAnswers
                    }

                    onResume={recover}

                    onExit={exit}
                />

                {notice}

                {leaveWithoutConfirmation}

            </>
        );


    // =================================================
    // PLAYER ERROR SCREEN
    // =================================================

    } else if (
        status === "error" ||
        !course ||
        !lesson ||
        !policy
    ) {

        content = (

            <>

                <PlayerErrorScreen
                    type={screenErrorType}

                    courseTitle={course?.title}

                    message={
                        state.error ??
                        "Training content is unavailable."
                    }

                    errorCode={
                        player.runtimeError?.code
                    }

                    retryable={Boolean(
                        player.runtimeError?.retryable ||
                        (
                            progress.hasPendingSaves &&
                            ![
                                "unauthorized",
                                "forbidden",
                                "not_found",
                                "assignment_expired",
                                "assignment_cancelled",
                                "content_invalid",
                                "scorm_api_missing"
                            ].includes(errorType ?? "")
                        )
                    )}

                    onRetry={recover}

                    onExit={exit}
                />

                {notice}

                {leaveWithoutConfirmation}

            </>
        );


    // =================================================
    // COMPLETION SCREEN
    // =================================================

    } else if (
        status === "completed" &&
        attempt &&
        state.progress
    ) {

        content = (

            <>

                {notice}

                <CompletionScreen
                    course={course}

                    attempt={attempt}

                    progress={state.progress}

                    mode={runtime.mode}

                    onExit={exit}

                    onReview={
                        course.completion_config?.allow_review === false
                            ? undefined
                            : async () => {
                                review();
                            }
                    }
                />

            </>
        );


    // =================================================
    // ACTIVE LEARNING / ASSESSMENT WORKSPACE
    // =================================================

    } else {

        const connectionStatus = readOnly
            ? "review"
            : runtime.mode === "preview"
                ? "preview"
                : runtime.mode === "scorm12"
                    ? "standalone"
                    : connection.status;


        // =============================================
        // EXISTING LESSON NAVIGATION
        // =============================================

        const navigation = (

            <LessonNavigation
                lessons={policy.lessons}

                currentLessonId={lesson.lesson_id}

                canNavigate={canNavigate}

                canAdvance={
                    policy.canAdvance &&
                    !assessmentInProgress
                }

                readyToComplete={
                    readyToComplete &&
                    !assessmentInProgress
                }

                readOnly={readOnly}

                disabled={
                    disabled ||
                    assessmentInProgress
                }

                onNavigate={onNavigate}

                onFinish={finish}
            />
        );


        let lessonContent: ReactNode;


        // =============================================
        // LEARNING LESSON
        // =============================================

        if (lesson.lesson_type === "learning") {

            lessonContent = (

                <LessonRenderer
                    key={lesson.lesson_id}

                    course={course}

                    lesson={lesson}

                    completedBlockIds={
                        completedBlockIds
                    }

                    passedKnowledgeCheckIds={
                        progress.passedKnowledgeCheckIds
                    }

                    readOnly={readOnly}

                    disabled={disabled}

                    gatingEnabled={gatingEnabled}

                    onCompleteBlock={completeBlock}

                    onSubmitKnowledgeCheck={
                        submitKnowledgeCheck
                    }
                />
            );


        // =============================================
        // READ-ONLY ASSESSMENT REVIEW
        // =============================================

        } else if (readOnly) {

            lessonContent = (

                <ScreenNotice>

                    <h2 className="
                        text-2xl font-semibold
                        tracking-tight text-slate-900
                    ">
                        {lesson.title}
                    </h2>

                    <p className="
                        mt-3 leading-7
                        text-slate-600
                    ">
                        Assessment is read-only in review mode.
                        Previously recorded results are not changed.
                    </p>

                </ScreenNotice>
            );


        // =============================================
        // ASSESSMENT RESULT
        // =============================================

        } else if (
            currentAssessment &&
            currentResult
        ) {

            lessonContent = (

                <AssessmentResult
                    key={
                        currentAssessment.assessment_attempt_id
                    }

                    assessment={currentAssessment}

                    result={currentResult}

                    readyToComplete={readyToComplete}

                    disabled={disabled}

                    onRetry={() =>
                        startAssessment(
                            lesson.lesson_id
                        ).catch(() => undefined)
                    }

                    onContinue={async () => {

                        const next = policy.lessons[
                            policy.lessons.findIndex(
                                item =>
                                    item.lesson_id === lesson.lesson_id
                            ) + 1
                        ];

                        if (
                            next &&
                            canNavigate(next)
                        ) {

                            await onNavigate(
                                next.lesson_id
                            );

                        } else if (
                            currentResult.assessment.status === "passed"
                        ) {

                            setMessage(
                                "Use the navigation controls to review remaining lessons or finish training."
                            );
                        }
                    }}

                    onFinish={finish}
                />
            );


        // =============================================
        // ASSESSMENT TIME EXPIRED
        // =============================================

        } else if (
            currentAssessment &&
            (
                timer.expired ||
                !timer.validDeadline
            )
        ) {

            lessonContent = (

                <ScreenNotice>

                    <h2 className="
                        text-2xl font-semibold
                        tracking-tight text-slate-900
                    ">
                        Assessment time expired
                    </h2>

                    <p className="
                        mt-3 leading-7
                        text-slate-600
                    ">
                        Answers have not been submitted.
                        The runtime will determine whether
                        another attempt is available.
                    </p>

                    <button
                        type="button"
                        disabled={disabled}
                        className="
                            mt-4 rounded-lg
                            bg-teal-700
                            px-5 py-3
                            text-sm font-semibold text-white
                            hover:bg-teal-800
                            disabled:opacity-50
                        "
                        onClick={() =>
                            ignoreRejection(
                                startAssessment(
                                    lesson.lesson_id
                                )
                            )
                        }
                    >
                        Try another attempt
                    </button>

                </ScreenNotice>
            );


        // =============================================
        // ACTIVE ASSESSMENT
        // =============================================

        } else if (currentAssessment) {

            lessonContent = (

                <AssessmentPlayer
                    key={
                        currentAssessment.assessment_attempt_id
                    }

                    course={course}

                    assessment={currentAssessment}

                    answers={assessment.answers}

                    disabled={disabled}

                    onAnswerChange={
                        assessment.selectAnswer
                    }

                    onAnswerLocked={
                        assessment.recordAnswer
                    }

                    onSubmit={submitAssessment}
                />
            );


        // =============================================
        // ASSESSMENT INTRODUCTION
        // =============================================

        } else {

            lessonContent = (

                <AssessmentIntro
                    lesson={lesson}

                    attemptsUsed={
                        attemptCounts[lesson.lesson_id] ?? 0
                    }

                    alreadyPassed={
                        passedCurrentAssessment
                    }

                    disabled={
                        disabled ||
                        passedCurrentAssessment
                    }

                    onStart={startAssessment}
                />
            );
        }


        // =============================================
        // MAIN PLAYER LAYOUT
        // =============================================

        content = (

            <>

                {/* ACCESSIBILITY SKIP LINK */}

                <a
                    href="#scorm-content"
                    className="scorm-skip-link"
                >
                    Skip to training content
                </a>


                <PlayerLayout

                    sidebarOpen={
                        sidebarEnabled &&
                        sidebarOpen
                    }

                    onCloseSidebar={() =>
                        setSidebarOpen(false)
                    }


                    // =================================
                    // PLAYER HEADER
                    // =================================

                    header={

                        <PlayerHeader
                            title={course.title}

                            progress={progressValue}

                            sidebarOpen={
                                sidebarEnabled &&
                                sidebarOpen
                            }

                            connectionStatus={
                                connectionStatus
                            }

                            searchOpen={searchOpen}

                            exiting={exiting}

                            onToggleSidebar={() => {

                                if (sidebarEnabled) {

                                    setSidebarOpen(
                                        value => !value
                                    );
                                }
                            }}

                            onToggleSearch={
                                searchEnabled &&
                                !assessmentInProgress

                                    ? () => {

                                        setSearchOpen(
                                            value => !value
                                        );

                                        setSidebarOpen(true);
                                    }

                                    : undefined
                            }

                            onReconnect={
                                readOnly
                                    ? undefined
                                    : recover
                            }

                            onExit={exit}
                        />
                    }


                    // =================================
                    // LESSON SIDEBAR
                    // =================================

                    sidebar={

                        sidebarEnabled ? (

                            <LessonSidebar
                                lessons={
                                    policy.lessons
                                }

                                currentLessonId={
                                    lesson.lesson_id
                                }

                                completedLessonIds={
                                    completedLessonIds
                                }

                                canNavigate={
                                    canNavigate
                                }

                                onSelectLesson={
                                    onNavigate
                                }

                                disabled={
                                    disabled ||
                                    assessmentInProgress
                                }

                                search={

                                    searchOpen &&
                                    searchEnabled &&
                                    !assessmentInProgress ? (

                                        <ContentSearch
                                            course={course}

                                            canNavigate={
                                                canNavigate
                                            }

                                            canOpenBlock={
                                                canOpenBlock
                                            }

                                            onSelect={
                                                onSearchSelect
                                            }

                                            disabled={
                                                disabled
                                            }
                                        />

                                    ) : undefined
                                }
                            />

                        ) : null
                    }


                    // =================================
                    // PLAYER FOOTER
                    // =================================

                    footer={navigation}

                >

                    {/* RUNTIME NOTICES */}

                    {notice}

                    {/* ACTIVE LEARNING CONTENT */}

                    {lessonContent}

                </PlayerLayout>

            </>
        );
    }


    // =================================================
    // ROOT PLAYER CONTAINER
    // =================================================

    return (

        <div
            className="scorm-player scorm-full-height min-h-screen"
            style={theme}
        >
            {content}
        </div>

    );
}