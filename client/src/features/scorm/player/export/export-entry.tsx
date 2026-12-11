import {
    Component,
    useState,
    type ReactNode
} from "react";

import { createRoot } from "react-dom/client";

import type {
    ExportedScormCourse,
    ScormCourse
} from "../types/course.types";

import type {
    RuntimeAdapter
} from "../types/adapter.types";

import {
    createScorm12Runtime
} from "../adapters/Scorm12RuntimeAdapter";

import {
    createStandaloneRuntime
} from "../adapters/StandaloneRuntimeAdapter";

import {
    findScormApi
} from "../adapters/findScormApi";

import {
    PlayerProvider
} from "../context/PlayerContext";

import ScormPlayer from "../ScormPlayer";

import "./export-tailwind.css";


// =====================================================
// STEP 1: READ PACKAGED COURSE DATA
// =====================================================

function readCourseData(): ExportedScormCourse {

    const value = (
        window as Window & {
            SCORM_COURSE_DATA?: unknown;
        }
    ).SCORM_COURSE_DATA;

    if (!value || typeof value !== "object") {

        throw new Error(
            "Packaged course data is missing."
        );
    }

    const data =
        value as Partial<ExportedScormCourse>;

    if (
        typeof data.course_id !== "string" ||
        !data.course_id ||

        typeof data.title !== "string" ||
        !data.title.trim() ||

        !Array.isArray(data.lessons) ||
        !data.lessons.length ||

        !Array.isArray(data.assets)
    ) {

        throw new Error(
            "Packaged course data is invalid."
        );
    }

    // Validate lessons.

    for (const lesson of data.lessons) {

        if (
            !lesson ||
            typeof lesson.lesson_id !== "string" ||
            !Array.isArray(lesson.blocks) ||
            !Array.isArray(lesson.questions)
        ) {

            throw new Error(
                "Packaged lesson data is invalid."
            );
        }
    }

    // Validate bundled asset paths.

    for (const asset of data.assets) {

        if (
            !asset ||
            typeof asset.path !== "string" ||

            !/^assets\/[a-zA-Z0-9_-]+\.[a-zA-Z0-9]+$/
                .test(asset.path)
        ) {

            throw new Error(
                "Packaged asset path is invalid."
            );
        }
    }

    // Use bundled assets instead of expired S3 URLs.

    return {

        ...data as ExportedScormCourse,

        assets: data.assets.map(
            ({ view_url: _url, ...asset }) => asset
        )
    };
}


// =====================================================
// STEP 2: PREPARE LEARNER-FACING COURSE DATA
// =====================================================

function makeCoverCourse(
    source: ExportedScormCourse
): ScormCourse {

    return {

        ...source,

        lessons: source.lessons.map(
            ({ questions, ...lesson }) => ({

                ...lesson,

                total_questions: questions.length,

                blocks: lesson.blocks.map(block => {

                    if (
                        block.block_type !==
                        "knowledge_check"
                    ) {
                        return block;
                    }

                    const options =
                        Array.isArray(
                            block.content.options
                        )

                            ? block.content.options

                            : [];

                    return {

                        ...block,

                        content: {

                            question:
                                block.content.question,

                            options: options.map(
                                option => ({

                                    id: option.id,

                                    text: option.text,

                                    asset_id:
                                        option.asset_id
                                })
                            )
                        }
                    };
                })
            })
        )
    };
}


// =====================================================
// STEP 3: SELECT RUNTIME ADAPTER
// =====================================================

function createExportRuntime(
    course: ExportedScormCourse
): RuntimeAdapter {

    const lmsApi = findScormApi();

    // External SCORM 1.2 compatible LMS.

    if (lmsApi) {

        console.info(
            "[SCORM] External LMS runtime selected."
        );

        return createScorm12Runtime(
            course,
            lmsApi
        );
    }

    // Standalone downloaded training.

    console.info(
        "[SCORM] Standalone runtime selected."
    );

    return createStandaloneRuntime(course);
}


// =====================================================
// STEP 4: LAUNCH MESSAGE COMPONENT
// =====================================================

function LaunchMessage({
    title,
    message,
    error = false,
    onRestart
}: {
    title: string;
    message: string;
    error?: boolean;
    onRestart?: () => void;
}) {
    return (
        <main className="
            scorm-player scorm-export-shell
            flex min-h-screen w-full
            items-center justify-center
            bg-gradient-to-br
            from-emerald-50 via-slate-50 to-sky-50
            px-4 py-10 sm:px-6
        ">
            <section
                role={error ? "alert" : "status"}
                className="
                    w-full max-w-xl overflow-hidden
                    rounded-2xl border border-slate-200
                    bg-white
                    shadow-[0_12px_40px_rgba(15,23,42,0.07)]
                "
            >
                {/* STATUS HEADER */}

                <div className={`
                    flex flex-col items-center gap-5
                    border-b px-6 py-10 text-center
                    sm:px-10 sm:py-12
                    ${
                        error
                            ? "border-red-100 bg-gradient-to-br from-red-50 via-white to-amber-50/60"
                            : "border-teal-100 bg-gradient-to-br from-emerald-100/70 via-white to-sky-50"
                    }
                `}>

                    {/* STATUS ICON */}

                    <div className={`
                        flex h-24 w-24 shrink-0
                        items-center justify-center
                        rounded-2xl border shadow-sm
                        ${
                            error
                                ? "border-red-200 bg-red-100 text-red-700"
                                : "border-teal-200 bg-gradient-to-br from-emerald-100 to-teal-50 text-teal-700"
                        }
                    `}>
                        {error ? (
                            <svg
                                width="44"
                                height="44"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.6"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                            >
                                <circle cx="12" cy="12" r="9" />
                                <path d="M12 8v4M12 16h.01" />
                            </svg>
                        ) : (
                            <svg
                                width="44"
                                height="44"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.6"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                            >
                                <path d="M10 17l5-5-5-5" />
                                <path d="M15 12H3" />
                                <path d="M14 3h6v18h-6" />
                            </svg>
                        )}
                    </div>

                    {/* STATUS LABEL */}

                    <span className={`
                        text-xs font-semibold uppercase
                        tracking-widest
                        ${
                            error
                                ? "text-red-700"
                                : "text-teal-700"
                        }
                    `}>
                        {error
                            ? "Training error"
                            : "E-Module Learning"}
                    </span>

                    {/* EXISTING TITLE */}

                    <h1 className="
                        break-words text-2xl font-bold
                        leading-tight tracking-tight
                        text-slate-900 sm:text-3xl
                    ">
                        {title}
                    </h1>

                    <div
                        className={`
                            h-1 w-12 rounded-full
                            ${
                                error
                                    ? "bg-red-500"
                                    : "bg-teal-600"
                            }
                        `}
                        aria-hidden="true"
                    />
                </div>

                {/* MESSAGE CONTENT */}

                <div className="space-y-6 p-6 sm:p-8">

                    <div className={`
                        flex items-start gap-3
                        rounded-xl border p-4 sm:p-5
                        ${
                            error
                                ? "border-red-200 bg-red-50/70"
                                : "border-teal-100 bg-emerald-50/60"
                        }
                    `}>

                        {/* MESSAGE ICON */}

                        <div className={`
                            flex h-10 w-10 shrink-0
                            items-center justify-center
                            rounded-lg
                            ${
                                error
                                    ? "bg-red-100 text-red-700"
                                    : "bg-teal-100 text-teal-700"
                            }
                        `}>
                            <svg
                                width="22"
                                height="22"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.7"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                            >
                                <circle cx="12" cy="12" r="9" />

                                {error ? (
                                    <path d="M12 8v4M12 16h.01" />
                                ) : (
                                    <path d="M12 11v5M12 8h.01" />
                                )}
                            </svg>
                        </div>

                        {/* EXISTING MESSAGE — UNCHANGED */}

                        <p className={`
                            min-w-0 flex-1 whitespace-pre-wrap
                            break-words text-sm leading-7
                            ${
                                error
                                    ? "text-red-800"
                                    : "text-slate-600"
                            }
                        `}>
                            {message}
                        </p>

                    </div>

                    {/* EXISTING RESTART ACTION */}

                    {onRestart && (
                        <div className="
                            flex justify-center
                            border-t border-slate-200 pt-6
                        ">
                            <button
                                type="button"
                                onClick={onRestart}
                                className="
                                    inline-flex min-h-12 w-full
                                    items-center justify-center gap-3
                                    rounded-lg
                                    bg-gradient-to-r
                                    from-emerald-600 to-teal-700
                                    px-6 py-3.5
                                    text-sm font-semibold text-white
                                    shadow-sm transition-all duration-200
                                    hover:from-emerald-700
                                    hover:to-teal-800
                                    focus-visible:outline-none
                                    focus-visible:ring-4
                                    focus-visible:ring-teal-500/20
                                    sm:w-auto
                                "
                            >
                                <svg
                                    width="19"
                                    height="19"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                >
                                    <path d="M3 12a9 9 0 1 1 3 6.7" />
                                    <path d="M3 4v8h8" />
                                </svg>

                                Start Training Again

                                <span aria-hidden="true">
                                    →
                                </span>
                            </button>
                        </div>
                    )}

                </div>
            </section>
        </main>
    );
}


// =====================================================
// STEP 5: EXPORT ERROR BOUNDARY
// =====================================================

class ExportErrorBoundary extends Component<

    {
        children: ReactNode;
        standalone: boolean;
    },

    {
        failed: boolean;
    }

> {

    state = {
        failed: false
    };

    static getDerivedStateFromError() {

        return {
            failed: true
        };
    }

    render() {

        if (this.state.failed) {

            return (

                <LaunchMessage

                    error

                    title="Training unavailable"

                    message={

                        this.props.standalone

                            ? "The player encountered an error. Reopen the downloaded training and try again."

                            : "The player encountered an error. Return to your LMS and relaunch the training."

                    }

                    onRestart={

                        this.props.standalone

                            ? () => window.location.reload()

                            : undefined

                    }
                />
            );
        }

        return this.props.children;
    }
}


// =====================================================
// STEP 6: EXPORTED TRAINING APPLICATION
// =====================================================

function ExportApp({

    course,

    runtime

}: {

    course: ScormCourse;

    runtime: RuntimeAdapter;

}) {

    const [exited, setExited] =
        useState(false);

    const isStandalone =
        runtime.mode === "standalone";


    // =============================================
    // SESSION ENDED
    // =============================================

    if (exited) {

        return (

            <LaunchMessage

                title="Learning session ended"

                message={

                    isStandalone

                        ? "You have exited the training. You can start a fresh training attempt using the button below."

                        : "You can return to your learning management system. Relaunch the training there if needed."

                }

                onRestart={

                    isStandalone

                        ? () => window.location.reload()

                        : undefined

                }

            />
        );
    }


    // =============================================
    // TRAINING PLAYER
    // =============================================

    return (

        <PlayerProvider

            runtime={runtime}

            initialCourse={course}

        >

            <ScormPlayer

                // Standalone training directly
                // initializes the first lesson.

                autoStart={isStandalone}

                onExit={() => setExited(true)}

            />

        </PlayerProvider>
    );
}


// =====================================================
// STEP 7: INITIALIZE EXPORTED PLAYER
// =====================================================

const rootElement =
    document.getElementById("root");

if (!rootElement) {

    throw new Error(
        "SCORM launch container is missing."
    );
}

const root = createRoot(rootElement);


// =====================================================
// STEP 8: LOAD COURSE AND START APPLICATION
// =====================================================

try {

    const course = readCourseData();

    document.title = course.title;

    document.documentElement.lang =
        course.language || "en";

    // Create one stable runtime instance
    // for the entire training session.

    const runtime =
        createExportRuntime(course);

    root.render(

        <ExportErrorBoundary

            standalone={
                runtime.mode === "standalone"
            }

        >

            <ExportApp

                course={makeCoverCourse(course)}

                runtime={runtime}

            />

        </ExportErrorBoundary>
    );

} catch (error) {

    console.error(
        "[SCORM] Failed to initialize training:",
        error
    );

    root.render(

        <LaunchMessage

            error

            title="Unable to open training"

            message={

                error instanceof Error

                    ? error.message

                    : "The exported training could not be initialized. Contact your training administrator."

            }

        />
    );
}