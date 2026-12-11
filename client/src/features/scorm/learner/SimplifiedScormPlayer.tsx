import {
    useEffect,
    useMemo,
    useRef,
    useState
} from "react";

import type {
    AxiosInstance
} from "axios";

import {
    createScormRuntimeApi
} from "../services/scormRuntimeApi";

import type {
    AssessmentAttempt,
    AssessmentResponse
} from "../player/types/assessment.types";

import type {
    ScormCourse
} from "../player/types/course.types";

import BlockRenderer
    from "../player/blocks/BlockRenderer";

import {
    resolveAsset
} from "../player/core/contentSchema";

import {
    errorText
} from "../builder/shared/components/ErrorMessage";


// =====================================================
// COMPONENT PROPS
// =====================================================

interface Props {

    api: AxiosInstance;

    assignmentId: string;

    reviewAttemptId?: string;

    onExit: () => void | Promise<void>;

    onComplete?: () => void | Promise<void>;
}


// =====================================================
// LEARNING SESSION
// =====================================================

interface Launch {

    course: ScormCourse;

    attemptId: string;

    sessionId: string | null;
}


// =====================================================
// SHARED BUTTON STYLES
// =====================================================

const primary = `inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-teal-600 to-teal-800 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:from-teal-700 hover:to-teal-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-500/25 disabled:cursor-not-allowed disabled:opacity-50`;

const secondary = `inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-teal-300 hover:bg-teal-50 hover:text-teal-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-500/20 disabled:cursor-not-allowed disabled:opacity-50`;


// =====================================================
// MAIN COMPONENT
// =====================================================

export default function SimplifiedScormPlayer({

    api,
    assignmentId,
    reviewAttemptId,
    onExit,
    onComplete

}: Props) {


    // =================================================
    // API SERVICE AND RUNTIME MODE
    // =================================================

    const runtime = useMemo(

        () => createScormRuntimeApi(api),

        [api]
    );

    const readOnly =
        Boolean(reviewAttemptId);


    // =================================================
    // LAUNCH ID
    //
    // Unique for each fresh component launch.
    // Reused for retries of the same launch.
    // =================================================

    const [launchId] = useState(

        () => crypto.randomUUID()
    );


    // =================================================
    // REQUEST LOCKS
    //
    // Prevent duplicate requests and React StrictMode
    // initialization from opening multiple sessions.
    // =================================================

    const init =
        useRef<Promise<Launch> | null>(null);

    const actionLock =
        useRef(false);


    // =================================================
    // RUNTIME STATE
    // =================================================

    const [launch, setLaunch] =
        useState<Launch | null>(null);

    const [loadError, setLoadError] =
        useState("");

    const [reload, setReload] =
        useState(0);

    const [busy, setBusy] =
        useState(false);

    const [error, setError] =
        useState("");


    // =================================================
    // LEARNING STATE
    //
    // Stored only in React memory.
    // No localStorage.
    // No incremental progress persistence.
    // =================================================

    const [lessonIndex, setLessonIndex] =
        useState(0);

    const [visited, setVisited] =
        useState<string[]>([]);


    // =================================================
    // ASSESSMENT STATE
    // =================================================

    const [assessment, setAssessment] =
        useState<AssessmentAttempt | null>(null);

    const [questionIndex, setQuestionIndex] =
        useState(0);

    const [selected, setSelected] =
        useState<Record<string, string[]>>({});

    const [checked, setChecked] =
        useState<Record<string, AssessmentResponse>>({});


    // =================================================
    // EXIT CONFIRMATION STATE
    // =================================================

    const [exitDialog, setExitDialog] =
        useState(false);


    // =================================================
    // INITIALIZE LEARNING SESSION
    // =================================================

    useEffect(() => {

        let current = true;

        setLoadError("");

        if (!init.current) {

            init.current = (async () => {


                // STEP 1 — Start simplified runtime.
                //
                // Review mode must not open a new
                // learning session.

                const start = reviewAttemptId

                    ? null

                    : await runtime.startSimplifiedAttempt(
                        assignmentId,
                        launchId
                    );


                // STEP 2 — Obtain training attempt ID.

                const attemptId =

                    reviewAttemptId ??

                    start!.attempt.attempt_id;


                // STEP 3 — Load learner-safe course content.

                const restored =
                    await runtime.resumeAttempt(
                        attemptId
                    );


                // STEP 4 — Validate assignment.

                if (

                    restored.assignment.assignment_id !==
                    assignmentId

                ) {

                    throw new Error(
                        "Training assignment does not match."
                    );
                }


                // STEP 5 — Validate review permissions.

                if (

                    reviewAttemptId &&

                    restored.attempt.completion_status !==
                    "completed"

                ) {

                    throw new Error(
                        "Only completed training can be reviewed."
                    );
                }


                // STEP 6 — Validate current learning session.

                if (

                    !reviewAttemptId &&

                    (

                        !start ||

                        restored.session?.session_id !==
                            start.session.session_id ||

                        restored.session.status !== "active"

                    )

                ) {

                    throw new Error(
                        "Your training session changed. Please restart training."
                    );
                }


                // STEP 7 — Return initialized session.

                return {

                    course: restored.course,

                    attemptId,

                    sessionId:
                        start?.session.session_id ?? null
                };

            })();
        }


        // STEP 8 — Initialize frontend state.

        init.current

            .then(result => {

                if (!current) return;

                setLaunch(result);

                const firstLesson = [

                    ...result.course.lessons

                ]

                    .sort(
                        (a, b) =>
                            a.sort_order - b.sort_order
                    )

                    .find(
                        lesson =>
                            lesson.lesson_type === "learning"
                    );

                setVisited(

                    firstLesson

                        ? [firstLesson.lesson_id]

                        : []
                );
            })

            .catch(error => {

                if (current) {

                    setLoadError(
                        errorText(error)
                    );
                }
            });


        // Ignore stale responses after unmount.

        return () => {

            current = false;
        };

    }, [
        runtime,
        assignmentId,
        reviewAttemptId,
        launchId,
        reload
    ]);


    // =================================================
    // EXTRACT LEARNING LESSONS
    // =================================================

    const lessons = useMemo(() => {

        return (

            launch?.course.lessons ?? []

        )

            .filter(
                lesson =>
                    lesson.lesson_type === "learning"
            )

            .sort(
                (a, b) =>
                    a.sort_order - b.sort_order
            );

    }, [launch]);


    // =================================================
    // FIND FINAL ASSESSMENT
    // =================================================

    const finalAssessment =
        launch?.course.lessons.find(

            lesson =>
                lesson.lesson_type === "assessment"
        );


    // =================================================
    // CHECK WHETHER ALL LESSONS WERE VISITED
    // =================================================

    const allVisited =

        lessons.length > 0 &&

        lessons.every(

            lesson =>
                visited.includes(lesson.lesson_id)
        );


    // =================================================
    // CURRENT LESSON AND QUESTION
    // =================================================

    const lesson =
        lessons[lessonIndex];

    const question =
        assessment?.questions[questionIndex];

    const locked = question

        ? checked[question.question_id]

        : undefined;


    // =================================================
    // FINAL QUESTION CHECK
    // =================================================

    const isLastQuestion = Boolean(

        assessment &&

        questionIndex === assessment.questions.length - 1
    );


    // =================================================
    // CHECK ALL ASSESSMENT ANSWERS
    // =================================================

    const allChecked = Boolean(

        assessment?.questions.length &&

        assessment.questions.every(

            question =>
                checked[question.question_id]
        )
    );


    // =================================================
    // COMMON ASYNC ACTION HANDLER
    // =================================================

    async function act(
        callback: () => Promise<void>
    ) {

        if (actionLock.current) return;

        actionLock.current = true;

        setBusy(true);

        setError("");

        try {

            await callback();

        } catch (error) {

            setError(
                errorText(error)
            );

        } finally {

            actionLock.current = false;

            setBusy(false);
        }
    }


    // =================================================
    // NAVIGATE TO LEARNING LESSON
    // =================================================

    function visit(index: number) {

        if (

            busy ||

            assessment ||

            index < 0 ||

            index >= lessons.length

        ) {

            return;
        }

        setLessonIndex(index);

        setError("");

        const lessonId =
            lessons[index].lesson_id;

        setVisited(previous =>

            previous.includes(lessonId)

                ? previous

                : [...previous, lessonId]
        );
    }


    // =================================================
    // START FINAL ASSESSMENT
    // =================================================

    function startAssessment() {

        if (

            !launch?.sessionId ||

            !finalAssessment ||

            !allVisited ||

            readOnly ||

            assessment

        ) {

            return;
        }

        void act(async () => {

            const next =
                await runtime.startAssessment(

                    launch.attemptId,

                    launch.sessionId!,

                    finalAssessment.lesson_id
                );

            if (!next.questions.length) {

                throw new Error(
                    "The final assessment contains no questions."
                );
            }


            // Restore server-locked answers only
            // for the same assessment session.

            const answers =
                next.submitted_answers ?? [];


            setAssessment(next);

            setQuestionIndex(0);


            setChecked(

                Object.fromEntries(

                    answers.map(answer => [

                        answer.question_id,

                        answer
                    ])
                )
            );


            setSelected(

                Object.fromEntries(

                    answers.map(answer => [

                        answer.question_id,

                        answer.selected_option_ids
                    ])
                )
            );
        });
    }


    // =================================================
    // SELECT ANSWER
    //
    // Supports both single and multiple choice.
    // =================================================

    function select(optionId: string) {

        if (

            !question ||

            locked ||

            busy ||

            actionLock.current

        ) {

            return;
        }

        const questionId =
            question.question_id;

        setSelected(previous => {

            const ids =
                previous[questionId] ?? [];

            return {

                ...previous,

                [questionId]:

                    question.question_type === "mcq_multiple"

                        ? (

                            ids.includes(optionId)

                                ? ids.filter(
                                    id => id !== optionId
                                )

                                : [...ids, optionId]

                        )

                        : [optionId]
            };
        });
    }


    // =================================================
    // CHECK INDIVIDUAL ASSESSMENT ANSWER
    // =================================================

    function checkAnswer() {

        if (

            !launch?.sessionId ||

            !assessment ||

            !question ||

            locked ||

            !selected[question.question_id]?.length

        ) {

            return;
        }

        void act(async () => {


            // The backend evaluates and locks
            // the selected answer.

            const result =
                await runtime.submitAssessmentAnswer(

                    launch.attemptId,

                    launch.sessionId!,

                    assessment.assessment_attempt_id,

                    question.question_id,

                    selected[question.question_id]
                );


            // Validate server response.

            if (

                result.question_id !==
                    question.question_id ||

                !Array.isArray(result.correct_option_ids)

            ) {

                throw new Error(
                    "Invalid answer-check response."
                );
            }


            // Store authoritative feedback locally.

            setChecked(previous => ({

                ...previous,

                [question.question_id]: result
            }));


            // Use server-locked answer selection.

            setSelected(previous => ({

                ...previous,

                [question.question_id]:
                    result.selected_option_ids
            }));
        });
    }


    // =================================================
    // COMPLETE TRAINING
    //
    // One API call.
    // Saves passed or failed assessment.
    // Redirects directly to E-modules.
    // =================================================

    function completeTraining() {

        if (

            !launch?.sessionId ||

            !assessment ||

            !isLastQuestion ||

            !allChecked

        ) {

            return;
        }

        void act(async () => {

            await runtime.completeSimplifiedTraining(

                launch.attemptId,

                launch.sessionId!,

                assessment.assessment_attempt_id
            );


            // Redirect for both passed and failed
            // assessments after successful persistence.

            await (onComplete ?? onExit)();

        });
    }


    // =================================================
    // EXIT TRAINING
    //
    // Optional session termination.
    // No progress persistence.
    // =================================================

    function exit() {

        void act(async () => {

            if (

                launch?.sessionId &&

                !readOnly

            ) {

                try {

                    await runtime.endSession(

                        launch.sessionId,

                        "learner_exit"
                    );

                } catch {

                    // The next training launch supersedes
                    // an abandoned session.
                }
            }

            await onExit();
        });
    }


    // =================================================
    // LOADING AND INITIALIZATION ERROR
    // =================================================

    if (!launch) {

        return (

            <main className="flex min-h-screen items-center justify-center bg-[#f7faf9] p-6">

                <div className="mx-auto w-full max-w-xl rounded-2xl border border-teal-100 bg-gradient-to-br from-emerald-50/70 via-white to-sky-50/70 p-8 shadow-sm sm:p-10">

                    <p className="text-xs font-semibold uppercase tracking-widest text-teal-700">

                        Learning centre

                    </p>

                    <h1 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">

                        {loadError

                            ? "Unable to open training"

                            : "Preparing your E-module"
                        }

                    </h1>

                    {loadError ? (

                        <>

                            <p

                                role="alert"

                                className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-relaxed text-red-800"

                            >

                                {loadError}

                            </p>

                            <div className="mt-5 flex flex-wrap gap-3">

                                <button

                                    className={secondary}

                                    onClick={() =>
                                        void onExit()
                                    }

                                >

                                    Back

                                </button>


                                <button

                                    className={primary}

                                    onClick={() => {

                                        init.current = null;

                                        setReload(
                                            value => value + 1
                                        );
                                    }}

                                >

                                    Try again

                                </button>

                            </div>

                        </>

                    ) : (

                        <div

                            role="status"

                            className="mt-6 space-y-4"

                        >

                            <div className="h-5 w-2/3 animate-pulse rounded-md bg-teal-100 motion-reduce:animate-none" />

                            <div className="h-24 animate-pulse rounded-xl bg-white/90 motion-reduce:animate-none" />

                            <p className="text-sm text-slate-500">

                                Loading course content...

                            </p>

                        </div>

                    )}

                </div>

            </main>
        );
    }


    // =================================================
    // RESOLVE COURSE AND ASSESSMENT ASSETS
    // =================================================

    const cover = resolveAsset(

        launch.course,

        launch.course.cover_asset_id
    );

    const questionImage = question

        ? resolveAsset(

            launch.course,

            question.image_asset_id ??

            question.settings?.image_asset_id

        )

        : null;

    const selection = question

        ? selected[question.question_id] ?? []

        : [];


    // =================================================
    // MAIN PLAYER UI
    // =================================================

    return (

        <main className="min-h-screen bg-[#f7faf9] text-slate-800">


            {/* =========================================
                PLAYER HEADER
            ========================================= */}

            <header className="border-b border-slate-200 bg-white text-slate-900 shadow-sm">

                <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-4 px-5 py-4 lg:px-8">

                    <div className="min-w-0 flex-1 border-l-4 border-teal-600 pl-4">

                        <p className="text-[11px] font-semibold uppercase tracking-widest text-teal-700">

                            {readOnly

                                ? "Training review"

                                : "E-module learning"
                            }

                        </p>

                        <h1 className="mt-1 break-words text-lg font-semibold tracking-tight sm:text-xl">

                            {launch.course.title}

                        </h1>

                    </div>


                    <button

                        disabled={busy}

                        onClick={() =>

                            readOnly

                                ? exit()

                                : setExitDialog(true)
                        }

                        className="inline-flex min-h-10 items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-teal-300 hover:bg-teal-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 disabled:cursor-not-allowed disabled:opacity-50"

                    >

                        {readOnly

                            ? "Back to training"

                            : "Exit training"
                        }

                    </button>

                </div>

            </header>


            {/* =========================================
                PLAYER LAYOUT
            ========================================= */}

            <div className="mx-auto grid max-w-[1600px] items-start gap-5 px-4 py-5 lg:grid-cols-[minmax(255px,300px)_minmax(0,1fr)] lg:gap-8 lg:px-8 lg:py-8">


                {/* =====================================
                    LEFT LESSON SIDEBAR
                ===================================== */}

                <aside className="min-w-0 self-start rounded-xl border border-slate-200 bg-gradient-to-b from-[#edf7f0] via-[#f5faf7] to-[#f9fcfb] p-4 lg:sticky lg:top-6 lg:max-h-[calc(100vh-3rem)] lg:overflow-y-auto">

                    {cover && (

                        <img

                            src={cover.url}

                            alt=""

                            className="mb-5 aspect-video w-full rounded-lg border border-white object-cover"

                        />
                    )}


                    <p className="px-2 text-[11px] font-semibold uppercase tracking-widest text-slate-600">

                        Course contents

                    </p>


                    {/* LESSON LIST */}

                    <nav

                        aria-label="Lessons"

                        className="mt-3 space-y-1.5"

                    >

                        {lessons.map((item, index) => {

                            const isVisited =
                                visited.includes(
                                    item.lesson_id
                                );

                            const isCurrent =

                                !assessment &&

                                index === lessonIndex;

                            return (

                                <button

                                    key={item.lesson_id}

                                    type="button"

                                    disabled={
                                        busy || Boolean(assessment)
                                    }

                                    onClick={() =>
                                        visit(index)
                                    }

                                    aria-current={
                                        isCurrent
                                            ? "step"
                                            : undefined
                                    }

                                    className={` flex w-full min-w-0 items-start gap-3 rounded-lg border p-3 text-left text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 disabled:cursor-default ${isCurrent ? "border-teal-200 bg-[#dff3e9] font-semibold text-teal-900 shadow-sm" : "border-transparent text-slate-700 hover:bg-white/80 hover:border-teal-100" } `}

                                >

                                    <span className={` flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-xs font-semibold tabular-nums ${isVisited ? "bg-teal-700 text-white" : "bg-white/90 text-slate-500" } `}>

                                        {isVisited && !readOnly

                                            ? "✓"

                                            : String(index + 1)
                                                .padStart(2, "0")
                                        }

                                    </span>


                                    <span className="min-w-0 flex-1 break-words pt-1 leading-5">

                                        {item.title}

                                    </span>

                                </button>
                            );
                        })}

                    </nav>


                    {/* FINAL ASSESSMENT NAVIGATION */}

                    {!readOnly && (

                        <div className="mt-5 border-t border-teal-100 pt-4">

                            <button

                                disabled={

                                    !allVisited ||

                                    busy ||

                                    Boolean(assessment)
                                }

                                onClick={startAssessment}

                                className={` flex w-full items-center gap-3 rounded-lg border p-3 text-left text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 disabled:cursor-default ${assessment ? "border-teal-200 bg-teal-100 text-teal-900" : allVisited ? "border-teal-100 bg-white text-teal-800 hover:bg-teal-50" : "border-slate-200 bg-white/60 text-slate-400" } `}

                            >

                                <span aria-hidden="true">

                                    {allVisited ? "✓" : "🔒"}

                                </span>

                                Final assessment

                            </button>


                            {!allVisited && (

                                <p className="px-2 pt-2 text-xs leading-relaxed text-slate-500">

                                    Visit every lesson to unlock
                                    the assessment.

                                </p>
                            )}

                        </div>
                    )}

                </aside>


                {/* =====================================
                    MAIN CONTENT AREA
                ===================================== */}

                <article className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_4px_24px_rgba(15,23,42,0.035)]">


                    {/* =================================
                        ASSESSMENT SCREEN
                    ================================= */}

                    {assessment && question ? (

                        <>

                            {/* ASSESSMENT HEADER */}

                            <div className="border-b border-slate-100 bg-gradient-to-r from-emerald-50/80 via-white to-sky-50/50 px-6 py-6 md:px-10">

                                <p className="text-[11px] font-semibold uppercase tracking-widest text-teal-700">

                                    Final assessment · Question

                                    {" "}{questionIndex + 1}

                                    {" "}of{" "}

                                    {assessment.questions.length}

                                </p>

                                <h2 className="mt-2 text-xl font-semibold tracking-tight text-slate-900">

                                    {assessment.assessment_title}

                                </h2>

                            </div>


                            {/* QUESTION BODY */}

                            <div className="mx-auto max-w-4xl space-y-7 p-5 sm:p-8 lg:p-10">

                                <h3 className="break-words text-xl font-semibold leading-relaxed tracking-tight text-slate-900 md:text-2xl">

                                    {question.question_text}

                                </h3>


                                {/* QUESTION IMAGE */}

                                {questionImage && (

                                    <img

                                        src={questionImage.url}

                                        alt="Assessment question illustration"

                                        className="mx-auto block h-auto max-h-80 max-w-full rounded-xl object-contain"

                                    />
                                )}


                                {/* QUESTION INSTRUCTIONS */}

                                <p className="text-sm text-slate-500">

                                    {question.question_type === "mcq_multiple"

                                        ? "Select all correct answers."

                                        : "Select one answer."
                                    }

                                </p>


                                {/* ANSWER OPTIONS */}

                                <div className="space-y-3">

                                    {question.options.map((option, index) => {

                                        const chosen = (

                                            locked?.selected_option_ids ??

                                            selection

                                        ).includes(option.id);


                                        const correct =
                                            locked?.correct_option_ids
                                                ?.includes(option.id);


                                        const wrong = Boolean(

                                            locked &&

                                            chosen &&

                                            !correct
                                        );


                                        const optionAsset =
                                            resolveAsset(

                                                launch.course,

                                                option.asset_id
                                            );


                                        const optionStyle =

                                            correct

                                                ? "border-emerald-500 bg-emerald-50"

                                                : wrong

                                                    ? "border-red-400 bg-red-50"

                                                    : chosen

                                                        ? "border-teal-600 bg-teal-50"

                                                        : "border-slate-200 hover:border-slate-300";


                                        return (

                                            <label

                                                key={option.id}

                                                className={` flex min-w-0 items-start gap-3 rounded-xl border p-4 transition focus-within:ring-2 focus-within:ring-teal-500/20 ${optionStyle} ${locked || busy ? "cursor-default" : "cursor-pointer" } `}

                                            >

                                                <input

                                                    className="mt-1 h-5 w-5 shrink-0 accent-teal-600 focus-visible:ring-2 focus-visible:ring-teal-500"

                                                    name={question.question_id}

                                                    type={

                                                        question.question_type === "mcq_multiple"

                                                            ? "checkbox"

                                                            : "radio"
                                                    }

                                                    checked={chosen}

                                                    disabled={
                                                        Boolean(locked) ||
                                                        busy
                                                    }

                                                    onChange={() =>
                                                        select(option.id)
                                                    }

                                                />


                                                {/* OPTION LETTER */}

                                                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-slate-100 text-xs font-semibold text-slate-600">

                                                    {
                                                        String.fromCharCode(
                                                            65 + index
                                                        )
                                                    }.

                                                </span>


                                                {/* OPTION CONTENT */}

                                                <span className="min-w-0 flex-1 break-words pt-0.5 text-base leading-7">

                                                    {option.text}


                                                    {optionAsset && (

                                                        <img

                                                            src={optionAsset.url}

                                                            alt=""

                                                            className="mt-3 block max-h-40 max-w-full rounded-lg object-contain"

                                                        />
                                                    )}


                                                    {/* CORRECT ANSWER LABEL */}

                                                    {correct && (

                                                        <span className="mt-2 block text-xs font-semibold text-emerald-800">

                                                            {chosen

                                                                ? "Your answer · Correct"

                                                                : "Correct answer"
                                                            }

                                                        </span>
                                                    )}


                                                    {/* INCORRECT ANSWER LABEL */}

                                                    {wrong && (

                                                        <span className="mt-2 block text-xs font-semibold text-red-800">

                                                            Your answer · Incorrect

                                                        </span>
                                                    )}

                                                </span>


                                                {/* ANSWER STATUS ICON */}

                                                {locked && (correct || wrong) && (

                                                    <span

                                                        aria-hidden="true"

                                                        className={`
                                                            text-xl
                                                            font-bold

                                                            ${correct

                                                                ? "text-emerald-700"

                                                                : "text-red-700"
                                                            }
                                                        `}

                                                    >

                                                        {correct ? "✓" : "×"}

                                                    </span>

                                                )}

                                            </label>
                                        );
                                    })}

                                </div>


                                {/* =====================
                                    ANSWER FEEDBACK
                                ===================== */}

                                {locked && (

                                    <div

                                        role="status"

                                        className={` rounded-xl border-l-4 border px-5 py-4 ${locked.result === "correct" ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-red-200 bg-red-50 text-red-900" } `}

                                    >

                                        <p className="text-base font-semibold">

                                            {locked.result === "correct"

                                                ? "Correct!"

                                                : "Incorrect"
                                            }

                                        </p>


                                        {locked.result === "incorrect" && (

                                            <p className="mt-2 text-sm leading-7">

                                                Correct answer:{" "}

                                                {question.options

                                                    .filter(option =>

                                                        locked.correct_option_ids
                                                            ?.includes(option.id)
                                                    )

                                                    .map(
                                                        option => option.text
                                                    )

                                                    .join(", ")
                                                }

                                            </p>
                                        )}


                                        {locked.feedback && (

                                            <p className="mt-2 whitespace-pre-wrap text-sm leading-7">

                                                {locked.feedback}

                                            </p>
                                        )}

                                    </div>
                                )}


                                {/* ASSESSMENT ERROR */}

                                {error && (

                                    <p

                                        role="alert"

                                        className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-relaxed text-red-800"

                                    >

                                        {error}

                                    </p>
                                )}


                                {/* =====================
                                    ASSESSMENT CONTROLS
                                ===================== */}

                                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-6">


                                    {/* PREVIOUS QUESTION */}

                                    <button

                                        className={secondary}

                                        disabled={

                                            questionIndex === 0 ||

                                            busy
                                        }

                                        onClick={() => {

                                            setQuestionIndex(
                                                index => index - 1
                                            );

                                            setError("");
                                        }}

                                    >

                                        Previous question

                                    </button>


                                    {/* CHECK ANSWER */}

                                    {!locked ? (

                                        <button

                                            className={primary}

                                            disabled={

                                                !selection.length ||

                                                busy
                                            }

                                            onClick={checkAnswer}

                                        >

                                            {busy

                                                ? "Checking..."

                                                : "Check Answer"
                                            }

                                        </button>


                                    /* COMPLETE TRAINING */

                                    ) : isLastQuestion ? (

                                        <button

                                            className={primary}

                                            disabled={

                                                !allChecked ||

                                                busy
                                            }

                                            onClick={completeTraining}

                                        >

                                            {busy

                                                ? "Saving..."

                                                : "Complete Training"
                                            }

                                        </button>


                                    /* NEXT QUESTION */

                                    ) : (

                                        <button

                                            className={primary}

                                            disabled={busy}

                                            onClick={() => {

                                                setQuestionIndex(
                                                    index => index + 1
                                                );

                                                setError("");
                                            }}

                                        >

                                            Next question →

                                        </button>
                                    )}

                                </div>


                                {isLastQuestion && locked && (

                                    <p className="text-sm leading-relaxed text-slate-500">

                                        Your answers will be submitted
                                        and you will return to E-Modules.

                                    </p>
                                )}

                            </div>

                        </>


                    /* =================================
                        LEARNING LESSON SCREEN
                    ================================= */

                    ) : lesson ? (

                        <>

                            {/* LESSON HEADER */}

                            <div className="border-b border-slate-100 bg-gradient-to-r from-emerald-50/60 via-white to-sky-50/40 px-6 py-8 sm:px-10 lg:px-12 lg:py-10">

                                <p className="text-[11px] font-semibold uppercase tracking-widest text-teal-700">

                                    Lesson {lessonIndex + 1}

                                    {" "}of {lessons.length}

                                </p>


                                <h2 className="mt-3 break-words text-3xl font-semibold leading-tight tracking-tight text-slate-900 md:text-4xl">

                                    {lesson.title}

                                </h2>


                                {lesson.description && (

                                    <p className="mt-5 max-w-3xl whitespace-pre-wrap break-words border-l-2 border-teal-500 pl-4 text-base leading-7 text-slate-600">

                                        {lesson.description}

                                    </p>
                                )}

                            </div>


                            {/* LESSON CONTENT BLOCKS */}

                            <div className="mx-auto max-w-4xl space-y-8 p-5 leading-relaxed sm:p-8 lg:p-10">

                                {[...lesson.blocks]

                                    .sort(

                                        (a, b) =>
                                            a.sort_order - b.sort_order
                                    )

                                    .map(block => (

                                        block.block_type === "divider"

                                            ? (

                                                <hr

                                                    key={block.block_id}

                                                    className="my-8 border-slate-200"

                                                />

                                            )

                                            : (

                                                <div

                                                    key={block.block_id}

                                                    className="min-w-0 break-words"

                                                >

                                                    <BlockRenderer

                                                        block={block}

                                                        course={launch.course}

                                                        completed={false}

                                                        readOnly={readOnly}

                                                        disabled={busy}

                                                        onComplete={async () => {

                                                            // No persistent
                                                            // learning progress.
                                                        }}


                                                        onKnowledgeCheck={
                                                            async ids => {

                                                                if (!launch.sessionId) {

                                                                    throw new Error(
                                                                        "Training session is unavailable."
                                                                    );
                                                                }


                                                                const result =

                                                                    await runtime.checkSimplifiedKnowledge(

                                                                        launch.attemptId,

                                                                        launch.sessionId,

                                                                        block.block_id,

                                                                        ids
                                                                    );


                                                                const options =

                                                                    Array.isArray(
                                                                        block.content.options
                                                                    )

                                                                        ? block.content.options as {

                                                                            id: string;

                                                                            text: string;

                                                                        }[]

                                                                        : [];


                                                                const correctText =

                                                                    options

                                                                        .filter(option =>

                                                                            result.correct_option_ids.includes(
                                                                                option.id
                                                                            )
                                                                        )

                                                                        .map(
                                                                            option => option.text
                                                                        )

                                                                        .join(", ");


                                                                return {

                                                                    correct:
                                                                        result.correct,

                                                                    feedback: [

                                                                        !result.correct &&
                                                                        correctText

                                                                            ? `Correct answer: ${correctText}`

                                                                            : "",

                                                                        result.feedback ?? ""

                                                                    ]

                                                                        .filter(Boolean)

                                                                        .join(" · ")
                                                                };
                                                            }
                                                        }

                                                    />

                                                </div>
                                            )
                                    ))}


                                {/* LEARNING ERROR */}

                                {error && (

                                    <p

                                        role="alert"

                                        className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-relaxed text-red-800"

                                    >

                                        {error}

                                    </p>
                                )}


                                {/* LESSON NAVIGATION */}

                                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-6">


                                    {/* PREVIOUS LESSON */}

                                    <button

                                        className={secondary}

                                        disabled={

                                            lessonIndex === 0 ||

                                            busy
                                        }

                                        onClick={() =>

                                            visit(lessonIndex - 1)
                                        }

                                    >

                                        ← Previous lesson

                                    </button>


                                    {/* NEXT LESSON */}

                                    {lessonIndex < lessons.length - 1 ? (

                                        <button

                                            className={primary}

                                            disabled={busy}

                                            onClick={() =>

                                                visit(lessonIndex + 1)
                                            }

                                        >

                                            Next lesson →

                                        </button>

                                    ) : readOnly ? (

                                        <button

                                            className={primary}

                                            disabled={busy}

                                            onClick={exit}

                                        >

                                            Return to training

                                        </button>

                                    ) : (

                                        /* START FINAL ASSESSMENT */

                                        <button

                                            className={primary}

                                            disabled={

                                                !allVisited ||

                                                busy
                                            }

                                            onClick={startAssessment}

                                        >

                                            {busy

                                                ? "Loading..."

                                                : "Start final assessment"
                                            }

                                        </button>
                                    )}

                                </div>

                            </div>

                        </>

                    ) : (

                        <p className="p-10 text-center text-sm text-slate-600">

                            No learning lessons are available.

                        </p>
                    )}

                </article>

            </div>


            {/* =========================================
                EXIT CONFIRMATION MODAL
            ========================================= */}

            {exitDialog && (

                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">

                    <section

                        role="dialog"

                        aria-modal="true"

                        aria-labelledby="exit-training-title"

                        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl sm:p-8"

                    >

                        <h2

                            id="exit-training-title"

                            className="text-xl font-semibold tracking-tight text-slate-900"

                        >

                            Exit training?

                        </h2>


                        <p className="mt-3 text-sm leading-7 text-slate-600">

                            Your current lesson position and
                            unsubmitted assessment will not be saved.

                            You will start from the beginning next time.

                        </p>


                        <div className="mt-6 flex flex-wrap justify-end gap-3">

                            <button

                                className={secondary}

                                disabled={busy}

                                onClick={() =>
                                    setExitDialog(false)
                                }

                            >

                                Keep learning

                            </button>


                            <button

                                className={primary}

                                disabled={busy}

                                onClick={exit}

                            >

                                {busy

                                    ? "Exiting..."

                                    : "Exit training"
                                }

                            </button>

                        </div>

                    </section>

                </div>
            )}

        </main>
    );
}