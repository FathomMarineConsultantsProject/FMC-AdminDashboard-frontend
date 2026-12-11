import type { ScormLesson } from "../types/course.types";

export default function CourseCover({
    title,
    description,
    category,
    coverUrl,
    objectives,
    audience,
    lessons,
    loading,
    actionLabel,
    onStart
}: {
    title: string;
    description: string | null;
    category?: string;
    coverUrl: string | null;
    durationMinutes: number | null;
    objectives: string[];
    audience: string[];
    lessons: ScormLesson[];
    progress: number;
    loading: boolean;
    actionLabel: string;
    onStart: () => void | Promise<unknown>;
}) {
    return (
        <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:py-10">
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                {/* COURSE HERO */}

                <div className="grid bg-gradient-to-br from-emerald-50 via-white to-sky-50 md:grid-cols-2">
                    <div className="flex min-w-0 flex-col justify-center gap-5 p-6 sm:p-10 lg:p-12">

                        <div className="text-xs font-semibold uppercase tracking-widest text-teal-700">
                            E-module learning
                        </div>

                        <h1 className="break-words text-3xl font-bold leading-tight tracking-tight text-slate-900 lg:text-4xl">
                            {title}
                        </h1>

                        <div
                            className="h-1 w-14 rounded-full bg-teal-600"
                            aria-hidden="true"
                        />

                        <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
                            <span className="rounded-md border border-teal-200 bg-white px-3 py-1.5">
                                {category}
                            </span>

                            <span>{lessons.length} lessons</span>
                        </div>

                        {/* COURSE PROGRESS */}

                        {/* <div className="max-w-sm space-y-2">
                            <div className="flex items-center justify-between gap-3 text-sm text-slate-600">
                                <span>Course progress</span>

                                <span className="font-semibold tabular-nums text-teal-700">
                                    {progress}% complete
                                </span>
                            </div>

                            <div
                                className="h-2 overflow-hidden rounded-full bg-teal-100"
                                aria-hidden="true"
                            >
                                <div
                                    className="h-full rounded-full bg-teal-700 transition-all"
                                    style={{
                                        width: `${Math.max(
                                            0,
                                            Math.min(100, progress)
                                        )}%`
                                    }}
                                />
                            </div>
                        </div> */}

                        {/* START TRAINING */}

                        <button
                            type="button"
                            disabled={loading}
                            className="
                                inline-flex w-fit min-h-12
                                items-center justify-center gap-3
                                rounded-lg bg-teal-700
                                px-6 py-3
                                text-sm font-semibold text-white
                                shadow-sm transition
                                hover:bg-teal-800
                                disabled:cursor-not-allowed
                                disabled:opacity-50
                            "
                            onClick={() => void onStart()}
                        >
                            {loading ? "Loading…" : actionLabel}
                            <span aria-hidden="true">→</span>
                        </button>

                    </div>

                    {/* COURSE COVER IMAGE */}

                    {coverUrl ? (
                        <div className="flex min-h-64 items-center justify-center bg-slate-50 p-4 sm:p-6">
                            <img
                                src={coverUrl}
                                alt="Course cover"
                                className="max-h-[420px] w-full rounded-xl object-contain"
                            />
                        </div>
                    ) : (
                        <div
                            className="flex min-h-40 items-center justify-center bg-gradient-to-br from-teal-50 to-sky-100 p-8"
                            aria-hidden="true"
                        >
                            <svg
                                viewBox="0 0 24 24"
                                width="72"
                                height="72"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="text-teal-700"
                            >
                                <path d="m12 3 10 5-10 5L2 8l10-5ZM6 10v6c3 3 9 3 12 0v-6M22 8v6" />
                            </svg>
                        </div>
                    )}
                </div>

                {/* COURSE INFORMATION */}

                <div className="space-y-7 border-t border-slate-200 p-6 sm:p-10">

                    <section className="space-y-2">
                        <h2 className="text-lg font-semibold text-slate-900">
                            About this E-module
                        </h2>

                        <p className="whitespace-pre-wrap break-words text-base leading-8 text-slate-600">
                            {description}
                        </p>
                    </section>

                    {/* LEARNING OBJECTIVES */}

                    {objectives.length > 0 && (
                        <section className="space-y-4 rounded-xl border border-teal-200 bg-emerald-50/50 p-5 sm:p-6">
                            <h2 className="text-lg font-semibold text-slate-900">
                                Learning objectives
                            </h2>

                            <ul className="space-y-3">
                                {objectives.map((o, i) => (
                                    <li
                                        key={i}
                                        className="flex items-start gap-3 text-sm leading-7 text-slate-700"
                                    >
                                        <span
                                            className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-100 text-xs font-bold text-teal-700"
                                            aria-hidden="true"
                                        >
                                            ✓
                                        </span>

                                        <span className="min-w-0 break-words">
                                            {o}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}

                    {/* TARGET AUDIENCE */}

                    {audience.length > 0 && (
                        <section className="space-y-2 border-t border-slate-200 pt-5">
                            <h2 className="text-sm font-semibold text-slate-800">
                                Audience
                            </h2>

                            <p className="break-words text-sm leading-7 text-slate-600">
                                {audience.join(", ")}
                            </p>
                        </section>
                    )}

                </div>
            </section>
        </main>
    );
}