import { useNavigate } from "react-router-dom";

import { WizardProvider } from "./WizardContext";

import WizardLayout from "./WizardLayout";

import WizardFooter from "./WizardFooter";


// =====================================================
// EXISTING WIZARD HOOKS
// =====================================================

import { useLoadCourse }
    from "../shared/hooks/useLoadCourse";

import { useEModuleWizard }
    from "../shared/hooks/useEModuleWizard";

import { useStepSave }
    from "../shared/hooks/useStepSave";


// =====================================================
// SHARED UI COMPONENTS
// =====================================================

import LoadingState
    from "../shared/components/LoadingState";

import ErrorMessage
    from "../shared/components/ErrorMessage";


// =====================================================
// EXISTING WIZARD STEPS
// =====================================================

import Step1
    from "../steps/step01-course-information/Step01CourseInformation";

import Step2
    from "../steps/step02-cover-image/Step02CoverImage";

import Step3
    from "../steps/step03-lessons/Step03Lessons";

import Step4
    from "../steps/step04-lesson-content/Step04LessonContent";

import Step5
    from "../steps/step05-final-assessment/Step05FinalAssessment";

import Step6
    from "../steps/step06-review-validation/Step06ReviewValidation";

import Step7
    from "../steps/step07-finish/Step07Finish";


// =====================================================
// STEP COMPONENT MAPPING — UNCHANGED
// =====================================================

const components = [

    Step1,

    Step2,

    Step3,

    Step4,

    Step5,

    Step6,

    Step7
];


// =====================================================
// COMPONENT PROPS
// =====================================================

interface EModuleWizardProps {

    courseId?: string;
}


// =====================================================
// INTERNAL WIZARD COMPONENT
// =====================================================

function Wizard({
    courseId
}: EModuleWizardProps) {

    const navigate = useNavigate();


    // =================================================
    // EXISTING WIZARD STATE
    // =================================================

    const {

        step,

        next,

        previous

    } = useEModuleWizard();


    // =================================================
    // EXISTING COURSE LOADING LOGIC
    // =================================================

    const {

        loading,

        error: loadError

    } = useLoadCourse(courseId);


    // =================================================
    // EXISTING SAVE LOGIC
    // =================================================

    const {

        save,

        saving,

        error

    } = useStepSave();


    // =================================================
    // EXISTING EXIT NAVIGATION
    // =================================================

    const exit = () =>

        navigate("/training?tab=e-modules");


    // =================================================
    // ACTIVE STEP
    // =================================================

    const Step = components[step - 1];


    // =================================================
    // LOADING STATE
    // =================================================

    if (loading) {

        return (

            <main

                className="
                    mx-auto
                    w-full
                    max-w-screen-2xl
                    p-4
                    md:p-6
                "
            >

                <section

                    className="
                        flex
                        min-h-[320px]
                        items-center
                        justify-center
                        rounded-2xl
                        border border-slate-200/80
                        bg-gradient-to-br
                        from-emerald-50/70
                        via-white
                        to-sky-50/80
                        p-8
                        shadow-sm
                    "
                >

                    <LoadingState />

                </section>

            </main>
        );
    }


    // =================================================
    // COURSE LOADING ERROR
    // =================================================

    if (loadError) {

        return (

            <main

                className="
                    mx-auto
                    w-full
                    max-w-screen-2xl
                    p-4
                    md:p-6
                "
            >

                <section

                    className="
                        rounded-2xl
                        border border-slate-200
                        bg-gradient-to-br
                        from-emerald-50/50
                        via-white
                        to-sky-50/70
                        p-6
                        shadow-sm
                        md:p-8
                    "
                >

                    <div

                        className="
                            mx-auto
                            max-w-2xl
                            space-y-5
                            rounded-xl
                            border border-slate-200/80
                            bg-white/90
                            p-6
                            md:p-8
                        "
                    >

                        <div

                            className="
                                flex h-12 w-12
                                items-center
                                justify-center
                                rounded-xl
                                bg-red-50
                                text-red-500
                            "
                        >

                            <svg

                                xmlns="http://www.w3.org/2000/svg"

                                width="24"
                                height="24"

                                viewBox="0 0 24 24"

                                fill="none"

                                stroke="currentColor"

                                strokeWidth="1.8"

                                strokeLinecap="round"

                                strokeLinejoin="round"

                                aria-hidden="true"
                            >

                                <circle
                                    cx="12"
                                    cy="12"
                                    r="10"
                                />

                                <path d="M12 8v4" />

                                <path d="M12 16h.01" />

                            </svg>

                        </div>


                        <div>

                            <h2

                                className="
                                    text-xl
                                    font-semibold
                                    tracking-tight
                                    text-slate-900
                                "
                            >

                                Unable to load E-Module

                            </h2>

                            <p

                                className="
                                    mt-2
                                    text-sm
                                    leading-relaxed
                                    text-slate-500
                                "
                            >

                                The requested E-module
                                could not be loaded.

                            </p>

                        </div>


                        <ErrorMessage message={loadError} />


                        <button

                            type="button"

                            onClick={exit}

                            className="
                                inline-flex
                                items-center
                                justify-center
                                gap-2
                                rounded-lg
                                border border-slate-200
                                bg-white
                                px-5 py-2.5
                                text-sm
                                font-medium
                                text-slate-700
                                transition-colors
                                hover:bg-slate-50
                                focus-visible:outline-none
                                focus-visible:ring-2
                                focus-visible:ring-teal-500
                            "
                        >

                            <svg

                                xmlns="http://www.w3.org/2000/svg"

                                width="17"
                                height="17"

                                viewBox="0 0 24 24"

                                fill="none"

                                stroke="currentColor"

                                strokeWidth="1.8"

                                strokeLinecap="round"

                                strokeLinejoin="round"

                                aria-hidden="true"
                            >

                                <path d="m12 19-7-7 7-7" />

                                <path d="M19 12H5" />

                            </svg>

                            Back to training

                        </button>

                    </div>

                </section>

            </main>
        );
    }


    // =================================================
    // MAIN WIZARD LAYOUT
    // =================================================

    return (

        <WizardLayout

            step={step}

            title={

                courseId

                    ? "Edit E-Module"

                    : "Create E-Module"

            }
        >

            <div className="min-w-0 space-y-5">


                {/* =====================================
                    STEP PROGRESS INFORMATION
                ===================================== */}

                <div

                    className="
                        flex
                        flex-wrap
                        items-center
                        justify-between
                        gap-3
                    "
                >

                    <div

                        className="
                            flex
                            items-center
                            gap-2
                            text-xs
                            font-semibold
                            uppercase
                            tracking-[0.08em]
                            text-teal-700
                        "
                    >

                        <span

                            className="
                                h-2 w-2
                                rounded-full
                                bg-teal-500
                            "

                            aria-hidden="true"

                        />

                        Step {String(step).padStart(2, "0")}

                        <span className="text-slate-400">

                            of {String(components.length).padStart(2, "0")}

                        </span>

                    </div>


                    <div

                        className="
                            flex
                            items-center
                            gap-3
                        "
                    >

                        <div

                            role="progressbar"

                            aria-label="Wizard step progress"

                            aria-valuemin={0}

                            aria-valuemax={components.length}

                            aria-valuenow={step}

                            className="
                                h-1.5
                                w-24
                                overflow-hidden
                                rounded-full
                                bg-slate-200/80
                                sm:w-40
                            "
                        >

                            <div

                                className="
                                    h-full
                                    rounded-full
                                    bg-gradient-to-r
                                    from-emerald-400
                                    to-teal-600
                                    transition-all
                                    duration-300
                                "

                                style={{

                                    width: `${

                                        (step / components.length) * 100

                                    }%`

                                }}

                            />

                        </div>

                        <span

                            className="
                                text-xs
                                font-medium
                                tabular-nums
                                text-slate-500
                            "
                        >

                            {step}/{components.length}

                        </span>

                    </div>

                </div>


                {/* =====================================
                    ACTIVE STEP FORM
                ===================================== */}

                <section

                    className="
                        min-w-0
                        rounded-xl
                        border border-white/80
                        bg-white/60
                        p-4
                        shadow-[0_2px_12px_rgba(15,23,42,0.025)]
                        sm:p-6
                        lg:p-8
                    "
                >

                    <fieldset

                        disabled={saving}

                        className="
                            min-w-0
                            space-y-4
                            border-0
                            p-0
                            transition-opacity
                            duration-200
                            disabled:opacity-70
                        "
                    >

                        <Step />

                    </fieldset>

                </section>


                {/* =====================================
                    EXISTING SAVE ERROR MESSAGE
                ===================================== */}

                <ErrorMessage message={error} />


                {/* =====================================
                    EXISTING FOOTER NAVIGATION
                ===================================== */}

                <WizardFooter

                    step={step}

                    saving={saving}

                    onExit={exit}

                    onPrevious={previous}

                    onNext={() => {

                        void save(step).then(ok => {

                            if (ok) {

                                if (step === 7) {

                                    exit();

                                } else {

                                    next();

                                }
                            }
                        });
                    }}

                />

            </div>

        </WizardLayout>
    );
}


// =====================================================
// ROOT WIZARD PROVIDER — UNCHANGED
// =====================================================

export default function EModuleWizard({

    courseId

}: EModuleWizardProps) {

    return (

        <WizardProvider key={courseId ?? "new"}>

            <Wizard courseId={courseId} />

        </WizardProvider>
    );
}