import type {
    AssessmentSettings as Settings
} from "./assessment.types";

interface AssessmentSettingsProps {
    settings: Settings;
    onChange: (settings: Settings) => void;
}


// =====================================================
// SHARED INPUT STYLES
// =====================================================

const inputClass = `
    block w-full
    rounded-lg
    border border-slate-200
    bg-white
    px-4 py-3
    text-sm text-slate-800
    placeholder:text-slate-400
    outline-none
    transition-all duration-200
    hover:border-slate-300
    focus:border-teal-500
    focus:ring-4
    focus:ring-teal-500/10
    disabled:cursor-not-allowed
    disabled:opacity-60
`;


// =====================================================
// ASSESSMENT SETTINGS
// =====================================================

export default function AssessmentSettings({
    settings: s,
    onChange
}: AssessmentSettingsProps) {

    return (

        <section className="
            min-w-0
            overflow-hidden
            rounded-xl
            border border-slate-200/80
            bg-white/85
            shadow-[0_2px_10px_rgba(15,23,42,0.025)]
        ">

            {/* =========================================
                SETTINGS HEADER
            ========================================= */}

            <div className="
                flex items-center gap-3
                border-b border-slate-200/70
                bg-gradient-to-r
                from-emerald-50/80
                via-white/60
                to-sky-50/60
                px-5 py-4
            ">

                <div className="
                    flex h-11 w-11
                    shrink-0
                    items-center justify-center
                    rounded-xl
                    border border-teal-100
                    bg-gradient-to-br
                    from-emerald-100
                    to-teal-50
                    text-teal-700
                ">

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

                        <path d="M4 7h16M4 12h16M4 17h16" />

                        <circle
                            cx="8"
                            cy="7"
                            r="2"
                            fill="white"
                        />

                        <circle
                            cx="15"
                            cy="12"
                            r="2"
                            fill="white"
                        />

                        <circle
                            cx="10"
                            cy="17"
                            r="2"
                            fill="white"
                        />

                    </svg>

                </div>

                <div>

                    <h3 className="
                        text-base
                        font-semibold
                        text-slate-800
                    ">
                        Assessment Settings
                    </h3>

                    <p className="
                        mt-1
                        text-xs
                        leading-relaxed
                        text-slate-500
                    ">
                        Configure the minimum passing criteria
                        for the assessment.
                    </p>

                </div>

            </div>


            {/* =========================================
                SETTINGS CONTENT
            ========================================= */}

            <div className="space-y-5 p-4 sm:p-6">


                {/* =====================================
                    PASSING PERCENTAGE
                ===================================== */}

                <label className="
                    block
                    w-full
                    max-w-sm
                    space-y-2
                ">

                    <span className="
                        text-sm
                        font-medium
                        text-slate-700
                    ">

                        Passing Percentage

                    </span>

                    <div className="relative">

                        <input
                            className={`${inputClass} pr-12`}
                            type="number"
                            min={1}
                            max={100}
                            value={s.passing_percentage}
                            onChange={e =>
                                onChange({
                                    ...s,
                                    passing_percentage:
                                        Number(e.target.value)
                                })
                            }
                        />

                        <span className="
                            pointer-events-none
                            absolute
                            right-4
                            top-1/2
                            -translate-y-1/2
                            text-sm
                            font-medium
                            text-slate-400
                        ">

                            %

                        </span>

                    </div>

                    <span className="
                        block
                        text-xs
                        leading-relaxed
                        text-slate-500
                    ">

                        Minimum percentage required to pass
                        the assessment.

                    </span>

                </label>


                {/* =====================================
                    TIME LIMIT

                    Disabled from UI.
                    Retained for future use.
                ===================================== */}

                {/*
                <label className="block space-y-2">

                    <span className="text-sm font-medium text-slate-700">
                        Time Limit (minutes)
                    </span>

                    <input
                        className={inputClass}
                        type="number"
                        min={1}
                        max={1440}
                        placeholder="No time limit"
                        value={s.time_limit_minutes ?? ""}
                        onChange={e =>
                            onChange({
                                ...s,
                                time_limit_minutes:
                                    e.target.value
                                        ? Number(e.target.value)
                                        : null
                            })
                        }
                    />

                </label>
                */}


                {/* =====================================
                    SHUFFLE QUESTIONS

                    Disabled from UI.
                    Retained for future use.
                ===================================== */}

                {/*
                <label className="flex items-center gap-3">

                    <input
                        type="checkbox"
                        checked={s.shuffle_questions}
                        onChange={e =>
                            onChange({
                                ...s,
                                shuffle_questions:
                                    e.target.checked
                            })
                        }
                        className="h-4 w-4 accent-teal-600"
                    />

                    <span className="text-sm text-slate-700">
                        Shuffle Questions
                    </span>

                </label>
                */}


                {/* =====================================
                    SHUFFLE OPTIONS

                    Disabled from UI.
                    Retained for future use.
                ===================================== */}

                {/*
                <label className="flex items-center gap-3">

                    <input
                        type="checkbox"
                        checked={s.shuffle_options}
                        onChange={e =>
                            onChange({
                                ...s,
                                shuffle_options:
                                    e.target.checked
                            })
                        }
                        className="h-4 w-4 accent-teal-600"
                    />

                    <span className="text-sm text-slate-700">
                        Shuffle Options
                    </span>

                </label>
                */}

            </div>

        </section>
    );
}