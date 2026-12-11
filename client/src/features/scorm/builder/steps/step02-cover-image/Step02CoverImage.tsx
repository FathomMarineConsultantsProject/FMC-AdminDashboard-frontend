import { useWizard } from "../../wizard/WizardContext";
import CoverImageUploader from "./CoverImageUploader";

export default function Step02CoverImage() {

    const { form, update } = useWizard();

    return (

        <section className="min-w-0 space-y-6">

            {/* =========================================
                SECTION HEADER
            ========================================= */}

            <div className="flex flex-wrap items-start justify-between gap-4">

                <div>

                    <h2
                        className="
                            text-xl
                            font-semibold
                            tracking-tight
                            text-slate-900
                            md:text-2xl
                        "
                    >
                        Cover Image
                    </h2>

                    <p
                        className="
                            mt-1.5
                            text-sm
                            leading-relaxed
                            text-slate-500
                        "
                    >
                        Add a cover image that represents
                        the content of your E-module.
                    </p>

                </div>

                <span
                    className="
                        inline-flex
                        items-center
                        rounded-full
                        border border-slate-200
                        bg-white/70
                        px-3 py-1
                        text-xs
                        font-medium
                        text-slate-500
                    "
                >
                    Optional
                </span>

            </div>


            {/* =========================================
                COVER IMAGE WORKSPACE
            ========================================= */}

            <div
                className="
                    overflow-hidden
                    rounded-xl
                    border border-slate-200/80
                    bg-white/70
                    shadow-[0_2px_12px_rgba(15,23,42,0.025)]
                "
            >

                {/* WORKSPACE HEADER */}

                <div
                    className="
                        flex
                        items-center
                        gap-4
                        border-b border-slate-200/70
                        bg-gradient-to-r
                        from-emerald-50/70
                        via-white/60
                        to-sky-50/70
                        px-5 py-5
                        sm:px-6
                    "
                >

                    {/* IMAGE ICON */}

                    <div
                        className="
                            flex
                            h-12 w-12
                            shrink-0
                            items-center
                            justify-center
                            rounded-xl
                            border border-teal-100
                            bg-gradient-to-br
                            from-emerald-50
                            to-teal-100
                            text-teal-700
                        "
                    >

                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.7"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <rect
                                x="3"
                                y="3"
                                width="18"
                                height="18"
                                rx="3"
                            />

                            <circle
                                cx="8.5"
                                cy="8.5"
                                r="1.5"
                            />

                            <path d="m21 15-5-5L5 21" />

                        </svg>

                    </div>


                    {/* WORKSPACE TITLE */}

                    <div className="min-w-0">

                        <h3
                            className="
                                text-base
                                font-semibold
                                text-slate-800
                            "
                        >
                            E-Module Cover
                        </h3>

                        <p
                            className="
                                mt-1
                                text-xs
                                leading-relaxed
                                text-slate-500
                                sm:text-sm
                            "
                        >
                            Choose an image relevant to
                            your training content.
                        </p>

                    </div>

                </div>


                {/* =====================================
                    EXISTING IMAGE UPLOADER

                    Upload logic remains unchanged.
                ===================================== */}

                <div
                    className="
                        min-w-0
                        p-4
                        sm:p-6
                        lg:p-8
                    "
                >

                    <CoverImageUploader

                        value={form.cover}

                        onChange={cover =>
                            update(f => ({
                                ...f,
                                cover,
                                report: undefined
                            }))
                        }

                    />

                </div>

            </div>


            {/* =========================================
                IMAGE GUIDELINES
            ========================================= */}

            <div
                className="
                    grid
                    grid-cols-1
                    gap-4
                    md:grid-cols-3
                "
            >

                {/* GUIDELINE 01 */}

                <div
                    className="
                        flex
                        items-start
                        gap-3
                        rounded-xl
                        border border-slate-200/70
                        bg-white/50
                        p-4
                    "
                >

                    <div
                        className="
                            flex
                            h-9 w-9
                            shrink-0
                            items-center
                            justify-center
                            rounded-lg
                            bg-teal-50
                            text-teal-700
                        "
                    >

                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="19"
                            height="19"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.7"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <rect
                                x="3"
                                y="5"
                                width="18"
                                height="14"
                                rx="2"
                            />

                            <path d="M8 5v14" />
                            <path d="M16 5v14" />
                        </svg>

                    </div>

                    <div>

                        <h4 className="text-sm font-medium text-slate-800">

                            Recommended Layout

                        </h4>

                        <p className="mt-1 text-xs leading-relaxed text-slate-500">

                            Use a landscape image with a
                            16:9 aspect ratio for a balanced
                            cover appearance.

                        </p>

                    </div>

                </div>


                {/* GUIDELINE 02 */}

                <div
                    className="
                        flex
                        items-start
                        gap-3
                        rounded-xl
                        border border-slate-200/70
                        bg-white/50
                        p-4
                    "
                >

                    <div
                        className="
                            flex
                            h-9 w-9
                            shrink-0
                            items-center
                            justify-center
                            rounded-lg
                            bg-sky-50
                            text-sky-700
                        "
                    >

                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="19"
                            height="19"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.7"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <circle cx="12" cy="12" r="9" />

                            <circle cx="12" cy="12" r="5" />

                            <circle cx="12" cy="12" r="1" />

                        </svg>

                    </div>

                    <div>

                        <h4 className="text-sm font-medium text-slate-800">

                            Relevant Content

                        </h4>

                        <p className="mt-1 text-xs leading-relaxed text-slate-500">

                            Select an image that clearly
                            reflects the subject of
                            the E-module.

                        </p>

                    </div>

                </div>


                {/* GUIDELINE 03 */}

                <div
                    className="
                        flex
                        items-start
                        gap-3
                        rounded-xl
                        border border-slate-200/70
                        bg-white/50
                        p-4
                    "
                >

                    <div
                        className="
                            flex
                            h-9 w-9
                            shrink-0
                            items-center
                            justify-center
                            rounded-lg
                            bg-emerald-50
                            text-emerald-700
                        "
                    >

                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="19"
                            height="19"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.7"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <path d="m12 3 2.5 5.5 6 .7-4.5 4.2 1.2 6-5.2-3-5.2 3 1.2-6-4.5-4.2 6-.7L12 3z" />
                        </svg>

                    </div>

                    <div>

                        <h4 className="text-sm font-medium text-slate-800">

                            Image Quality

                        </h4>

                        <p className="mt-1 text-xs leading-relaxed text-slate-500">

                            Use a clear, high-quality image
                            without unnecessary text
                            or visual clutter.

                        </p>

                    </div>

                </div>

            </div>


            {/* =========================================
                STANDARD THEME INFORMATION
            ========================================= */}

            <div
                className="
                    flex
                    items-start
                    gap-3
                    rounded-lg
                    border border-teal-100/80
                    bg-teal-50/50
                    px-4 py-3.5
                "
            >

                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="19"
                    height="19"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="mt-0.5 shrink-0 text-teal-700"
                >
                    <circle cx="12" cy="12" r="10" />

                    <path d="M12 11v5" />

                    <path d="M12 8h.01" />

                </svg>

                <p className="text-sm leading-relaxed text-teal-800">

                    All E-modules use the standard theme.
                    The cover image is optional, and you
                    can continue without uploading one.

                </p>

            </div>

        </section>
    );
}