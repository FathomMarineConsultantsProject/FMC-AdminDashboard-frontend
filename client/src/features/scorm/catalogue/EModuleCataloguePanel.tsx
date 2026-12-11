import {
    useEffect,
    useMemo,
    useState
} from "react";

import {
    useNavigate,
    useSearchParams
} from "react-router-dom";

import api from "../../../config/axios";

import {
    eModuleCatalogueApi
} from "./eModuleCatalogueApi";

import {
    eModulePermissions,
    getStoredScormRole,
    isAuthor
} from "./eModulePermissions";

import type {
    EModuleCatalogueItem
} from "./eModuleCatalogue.types";

import DownloadEModule from "./DownloadEModule";

import MyScormTrainings
    from "../learner/MyScormTrainings";

import {
    errorText
} from "../builder/shared/components/ErrorMessage";


// =====================================================
// CONFIGURATION
// =====================================================

const PAGE_SIZE = 12;


// =====================================================
// COMPONENT PROPS
// =====================================================

interface EModuleCataloguePanelProps {

    onEditCourse?: (
        courseId: string
    ) => void;
}


// =====================================================
// MAIN COMPONENT
// =====================================================

export default function EModuleCataloguePanel({

    onEditCourse

}: EModuleCataloguePanelProps = {}) {

    const navigate = useNavigate();

    const [params, setParams] = useSearchParams();

    const myTraining =
        params.get("view") === "my-training";

    const role = getStoredScormRole();


    // =================================================
    // STATE MANAGEMENT
    // =================================================

    const [courses, setCourses] =
        useState<EModuleCatalogueItem[]>([]);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState("");

    const [search, setSearch] =
        useState("");

    const [category, setCategory] =
        useState("All");

    const [page, setPage] =
        useState(1);

    const [reload, setReload] =
        useState(0);


    // =================================================
    // SWITCH BETWEEN AVAILABLE AND MY TRAINING
    // =================================================

    function switchView(personal: boolean) {

        const next = new URLSearchParams(params);

        next.set("tab", "e-modules");

        if (personal) {

            next.set(
                "view",
                "my-training"
            );

        } else {

            next.delete("view");
        }

        setParams(next);
    }


    // =================================================
    // FETCH AVAILABLE E-MODULES
    // =================================================

    useEffect(() => {

        if (myTraining) return;

        const controller = new AbortController();

        let current = true;

        setLoading(true);

        setError("");

        eModuleCatalogueApi
            .listAllAvailable(controller.signal)

            .then(rows => {

                if (current) {
                    setCourses(rows);
                }
            })

            .catch(error => {

                if (
                    current &&
                    !controller.signal.aborted
                ) {

                    setError(
                        errorText(error)
                    );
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

    }, [myTraining, reload]);


    // =================================================
    // EXTRACT CATEGORIES
    // =================================================

    const categories = useMemo(() => {

        return [

            "All",

            ...Array.from(

                new Set(

                    courses.map(
                        course =>
                            course.category || "General"
                    )
                )

            ).sort()

        ];

    }, [courses]);


    // =================================================
    // SEARCH AND CATEGORY FILTER
    // =================================================

    const filtered = useMemo(() => {

        const searchTerm =
            search.trim().toLowerCase();

        return courses.filter(course => {

            const matchesCategory =

                category === "All" ||

                (
                    course.category || "General"
                ) === category;

            const matchesSearch = [

                course.title,

                course.description,

                course.category

            ].some(value =>

                value?.toLowerCase()
                    .includes(searchTerm)
            );

            return (
                matchesCategory &&
                matchesSearch
            );
        });

    }, [
        courses,
        category,
        search
    ]);


    // =================================================
    // PAGINATION
    // =================================================

    const totalPages = Math.max(

        1,

        Math.ceil(
            filtered.length / PAGE_SIZE
        )
    );

    const currentPage =
        Math.min(page, totalPages);

    const visible = filtered.slice(

        (currentPage - 1) * PAGE_SIZE,

        currentPage * PAGE_SIZE
    );


    // =================================================
    // TRAINING NAVIGATION
    // =================================================

    const navigationTabs = [

        {
            name: "Courses",

            action: () =>
                navigate("/training"),

            active: false
        },

        {
            name: "Meetings",

            action: () =>
                navigate("/training/calendar"),

            active: false
        },

        {
            name: "E-Modules",

            action: () =>
                switchView(false),

            active: !myTraining
        },

        {
            name: "My SCORM Trainings",

            action: () =>
                switchView(true),

            active: myTraining
        }
    ];


    // =================================================
    // RENDER COMPONENT
    // =================================================

    return (

        <div className="min-h-screen bg-slate-100 text-slate-800">

            {/* =========================================
                TRAINING NAVIGATION
            ========================================= */}

            <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-8">

                <nav

                    aria-label="Training navigation"

                    className="mb-5 flex flex-wrap gap-2"

                >

                    {navigationTabs.map(tab => (

                        <button

                            key={tab.name}

                            type="button"

                            onClick={tab.action}

                            aria-current={
                                tab.active
                                    ? "page"
                                    : undefined
                            }

                            className={`
                                rounded-xl
                                px-4 py-2.5
                                text-sm
                                font-semibold
                                transition-colors

                                ${tab.active

                                    ? "bg-[#153447] text-white"

                                    : "border border-slate-200 bg-white hover:bg-slate-50"
                                }
                            `}

                        >

                            {tab.name}

                        </button>

                    ))}

                </nav>

            </div>


            {/* =========================================
                MY SCORM TRAININGS
            ========================================= */}

            {myTraining ? (

                <MyScormTrainings api={api} />

            ) : (

                <div className="mx-auto max-w-7xl space-y-6 px-4 pb-8 sm:px-8">


                    {/* =================================
                        PAGE HEADER
                    ================================= */}

                    <header className="
                        overflow-hidden
                        rounded-2xl
                        bg-[#153447]
                        p-7
                        text-white
                        shadow-sm
                        md:p-10
                    ">

                        <p className="
                            text-xs
                            font-bold
                            uppercase
                            tracking-widest
                            text-teal-200
                        ">

                            Maritime learning centre

                        </p>

                        <div className="
                            mt-4
                            flex flex-wrap
                            items-end
                            justify-between
                            gap-5
                        ">

                            <div className="max-w-2xl">

                                <h1 className="
                                    text-3xl
                                    font-bold
                                    tracking-tight
                                    md:text-4xl
                                ">

                                    Explore your E-modules

                                </h1>

                                <p className="
                                    mt-3
                                    text-sm
                                    leading-relaxed
                                    text-slate-200
                                ">

                                    Build knowledge,
                                    practise operational competencies
                                    and complete your maritime training.

                                </p>

                            </div>


                            {/* CREATE BUTTON */}

                            {isAuthor(role) && (

                                <button

                                    type="button"

                                    onClick={() =>

                                        navigate(
                                            "/training/e-modules/create"
                                        )
                                    }

                                    className="
                                        rounded-xl
                                        bg-teal-600
                                        px-5 py-3
                                        text-sm
                                        font-semibold
                                        text-white
                                        hover:bg-teal-500
                                    "

                                >

                                    + Create E-module

                                </button>
                            )}

                        </div>

                    </header>


                    {/* =================================
                        SEARCH AND FILTER TOOLBAR
                    ================================= */}

                    <div className="
                        flex flex-wrap
                        items-center
                        gap-3
                        rounded-2xl
                        border border-slate-200
                        bg-white
                        p-4
                        shadow-sm
                    ">

                        {/* SEARCH */}

                        <label className="min-w-0 flex-1">

                            <span className="sr-only">

                                Search E-modules

                            </span>

                            <input

                                value={search}

                                onChange={event => {

                                    setSearch(
                                        event.target.value
                                    );

                                    setPage(1);
                                }}

                                placeholder="Search E-modules..."

                                className="
                                    w-full
                                    rounded-xl
                                    border border-slate-300
                                    px-4 py-3
                                    text-sm
                                    outline-none
                                    focus:ring-2
                                    focus:ring-teal-600
                                "

                            />

                        </label>


                        {/* CATEGORY FILTER */}

                        <label>

                            <span className="sr-only">

                                Category

                            </span>

                            <select

                                value={category}

                                onChange={event => {

                                    setCategory(
                                        event.target.value
                                    );

                                    setPage(1);
                                }}

                                className="
                                    max-w-xs
                                    rounded-xl
                                    border border-slate-300
                                    bg-white
                                    px-4 py-3
                                    text-sm
                                "

                            >

                                {categories.map(item => (

                                    <option key={item}>

                                        {item}

                                    </option>
                                ))}

                            </select>

                        </label>


                        {/* REFRESH */}

                        <button

                            type="button"

                            disabled={loading}

                            onClick={() =>
                                setReload(value => value + 1)
                            }

                            className="
                                rounded-xl
                                border border-slate-300
                                px-4 py-3
                                text-sm
                                font-semibold
                                disabled:opacity-50
                            "

                        >

                            Refresh

                        </button>

                    </div>


                    {/* =================================
                        LOADING STATE
                    ================================= */}

                    {loading ? (

                        <div

                            role="status"

                            className="
                                grid gap-5
                                sm:grid-cols-2
                                lg:grid-cols-3
                            "

                        >

                            {[1, 2, 3].map(item => (

                                <div

                                    key={item}

                                    className="
                                        h-72
                                        animate-pulse
                                        rounded-2xl
                                        bg-white
                                    "

                                />
                            ))}

                        </div>


                    /* =================================
                        ERROR STATE
                    ================================= */

                    ) : error ? (

                        <section

                            role="alert"

                            className="
                                rounded-2xl
                                bg-white
                                p-8
                                text-red-700
                            "

                        >

                            <p>{error}</p>

                            <button

                                type="button"

                                className="
                                    mt-4
                                    rounded-xl
                                    bg-teal-700
                                    px-4 py-2
                                    text-white
                                "

                                onClick={() =>
                                    setReload(value => value + 1)
                                }

                            >

                                Try again

                            </button>

                        </section>

                    ) : (

                        <>

                            {/* COURSE COUNT */}

                            <p className="text-sm text-slate-500">

                                {filtered.length} available E-module

                                {filtered.length === 1 ? "" : "s"}

                            </p>


                            {/* =========================
                                EMPTY STATE
                            ========================= */}

                            {visible.length === 0 ? (

                                <div className="
                                    rounded-2xl
                                    bg-white
                                    p-10
                                    text-center
                                    text-slate-600
                                ">

                                    No E-modules match your search.

                                </div>

                            ) : (

                                /* =====================
                                    COURSE GRID
                                ===================== */

                                <div className="
                                    grid gap-5
                                    sm:grid-cols-2
                                    xl:grid-cols-3
                                ">

                                    {visible.map(course => {

                                        const permission =
                                            eModulePermissions(
                                                role,
                                                course
                                            );

                                        return (

                                            <article

                                                key={course.course_id}

                                                className="
                                                    flex min-w-0
                                                    flex-col
                                                    overflow-hidden
                                                    rounded-2xl
                                                    border border-slate-200
                                                    bg-white
                                                    shadow-sm
                                                    transition
                                                    hover:shadow-md
                                                "

                                            >


                                                {/* COURSE COVER */}

                                                <div className="
                                                    aspect-[16/9]
                                                    overflow-hidden
                                                    bg-gradient-to-br
                                                    from-[#153447]
                                                    to-teal-700
                                                ">

                                                    {course.cover_url ? (

                                                        <img

                                                            src={
                                                                course.cover_url
                                                            }

                                                            alt=""

                                                            className="
                                                                h-full w-full
                                                                object-cover
                                                            "

                                                        />

                                                    ) : (

                                                        <div className="
                                                            flex h-full
                                                            items-center
                                                            justify-center
                                                            text-sm
                                                            font-bold
                                                            tracking-widest
                                                            text-teal-100
                                                        ">

                                                            E-MODULE

                                                        </div>

                                                    )}

                                                </div>


                                                {/* COURSE CONTENT */}

                                                <div className="
                                                    flex flex-1
                                                    flex-col
                                                    gap-3
                                                    p-5
                                                ">

                                                    <p className="
                                                        text-xs
                                                        font-semibold
                                                        uppercase
                                                        tracking-wide
                                                        text-teal-800
                                                    ">

                                                        {
                                                            course.category ||
                                                            "General"
                                                        }

                                                    </p>


                                                    <h2 className="
                                                        break-words
                                                        text-xl
                                                        font-bold
                                                        leading-snug
                                                    ">

                                                        {course.title}

                                                    </h2>


                                                    <p className="
                                                        line-clamp-3
                                                        text-sm
                                                        leading-relaxed
                                                        text-slate-600
                                                    ">

                                                        {course.description}

                                                    </p>


                                                    <p className="
                                                        mt-auto
                                                        text-xs
                                                        font-medium
                                                        text-slate-500
                                                    ">

                                                        Learning content · Final assessment

                                                    </p>


                                                    {/* START TRAINING */}

                                                    <button

                                                        type="button"

                                                        disabled={
                                                            !permission.start
                                                        }

                                                        onClick={() =>

                                                            navigate(
                                                                `/training/e-modules/${course.course_id}`
                                                            )
                                                        }

                                                        className="
                                                            rounded-xl
                                                            bg-teal-700
                                                            px-4 py-3
                                                            text-sm
                                                            font-semibold
                                                            text-white
                                                            transition
                                                            hover:bg-teal-800
                                                            disabled:cursor-not-allowed
                                                            disabled:opacity-50
                                                        "

                                                    >

                                                        {permission.start

                                                            ? "Start Training →"

                                                            : "Training unavailable"
                                                        }

                                                    </button>


                                                    {/* AUTHOR ACTIONS */}

                                                    {permission.edit && (

                                                        <div className="
                                                            flex flex-wrap
                                                            items-center
                                                            gap-2
                                                            border-t
                                                            pt-3
                                                            text-sm
                                                        ">

                                                            <button

                                                                type="button"

                                                                onClick={() => {

                                                                    if (onEditCourse) {

                                                                        onEditCourse(
                                                                            course.course_id
                                                                        );

                                                                    } else {

                                                                        navigate(
                                                                            `/training/e-modules/${course.course_id}/edit`
                                                                        );
                                                                    }
                                                                }}

                                                                className="
                                                                    rounded
                                                                    border
                                                                    px-3 py-2
                                                                    hover:bg-slate-50
                                                                "

                                                            >

                                                                Edit

                                                            </button>


                                                            {permission.download && (

                                                                <DownloadEModule

                                                                    courseId={
                                                                        course.course_id
                                                                    }

                                                                />
                                                            )}

                                                        </div>

                                                    )}

                                                </div>

                                            </article>
                                        );
                                    })}

                                </div>

                            )}


                            {/* =========================
                                PAGINATION
                            ========================= */}

                            {totalPages > 1 && (

                                <nav className="
                                    flex items-center
                                    justify-between
                                    text-sm
                                ">

                                    <button

                                        type="button"

                                        disabled={currentPage <= 1}

                                        onClick={() =>

                                            setPage(
                                                currentPage - 1
                                            )
                                        }

                                        className="
                                            rounded-xl
                                            border
                                            bg-white
                                            px-4 py-2
                                            disabled:opacity-50
                                        "

                                    >

                                        Previous

                                    </button>


                                    <span>

                                        Page {currentPage} of {totalPages}

                                    </span>


                                    <button

                                        type="button"

                                        disabled={
                                            currentPage >= totalPages
                                        }

                                        onClick={() =>

                                            setPage(
                                                currentPage + 1
                                            )
                                        }

                                        className="
                                            rounded-xl
                                            border
                                            bg-white
                                            px-4 py-2
                                            disabled:opacity-50
                                        "

                                    >

                                        Next

                                    </button>

                                </nav>

                            )}

                        </>

                    )}

                </div>

            )}

        </div>
    );
}