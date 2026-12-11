import { useState } from "react";

import { useWizard } from "../../wizard/WizardContext";

import type { CourseFields } from "./courseInformation.types";

import {
    COURSE_DEPARTMENTS,
    GROUPED_SHIP_RANKS,
    GROUPED_SHIP_TYPES
} from "../../../../training/constants";


// =====================================================
// SHARED UI STYLES
// =====================================================

const inputClass = `
    block w-full
    rounded-lg
    border border-slate-200
    bg-white/90
    px-4 py-3
    text-sm text-slate-800
    placeholder:text-slate-400
    outline-none
    transition-all duration-200
    hover:border-slate-300
    focus:border-teal-500
    focus:ring-4 focus:ring-teal-500/10
    disabled:cursor-not-allowed
    disabled:opacity-60
`;

const labelClass = `
    block
    text-sm
    font-medium
    text-slate-700
`;

const checkboxClass = `
    h-[17px] w-[17px]
    shrink-0
    cursor-pointer
    rounded
    border-slate-300
    accent-teal-600
    text-teal-600
    focus:ring-2
    focus:ring-teal-500/30
    focus:ring-offset-1
    disabled:cursor-not-allowed
`;


// =====================================================
// GROUPED MULTI-SELECT COMPONENT
// =====================================================

interface GroupedMultiSelectProps {
    title: string;
    groups: Record<string, readonly string[]>;
    selected: string[];
    onChange: (values: string[]) => void;
}

function GroupedMultiSelect({
    title,
    groups,
    selected,
    onChange
}: GroupedMultiSelectProps) {

    // =================================================
    // INDIVIDUAL SELECTION — UNCHANGED
    // =================================================

    function toggleItem(value: string) {

        onChange(
            selected.includes(value)
                ? selected.filter(item => item !== value)
                : [...selected, value]
        );
    }


    // =================================================
    // GROUP SELECTION — UNCHANGED
    // =================================================

    function toggleCategory(values: readonly string[]) {

        const allSelected = values.every(
            value => selected.includes(value)
        );

        if (allSelected) {

            onChange(
                selected.filter(
                    value => !values.includes(value)
                )
            );

        } else {

            onChange(
                [...new Set([...selected, ...values])]
            );
        }
    }


    // =================================================
    // PRESERVE EXISTING LEGACY VALUES
    // =================================================

    const availableValues = new Set(
        Object.values(groups).flat()
    );

    const legacyValues = selected.filter(
        value => !availableValues.has(value)
    );


    // =================================================
    // GROUPED SELECTOR UI
    // =================================================

    return (

        <div className="min-w-0 space-y-3">

            {/* SELECTOR HEADER */}

            <div className="flex items-center justify-between gap-3">

                <span className={labelClass}>
                    {title}
                </span>

                <span
                    className="
                        inline-flex
                        shrink-0
                        items-center
                        gap-1.5
                        rounded-full
                        bg-teal-50
                        px-3 py-1
                        text-xs
                        font-medium
                        text-teal-700
                        tabular-nums
                    "
                >

                    <span
                        className="h-1.5 w-1.5 rounded-full bg-teal-500"
                        aria-hidden="true"
                    />

                    {selected.length} selected

                </span>

            </div>


            {/* SCROLLABLE SELECTION CONTAINER */}

            <div
                role="group"
                aria-label={title}
                className="
                    h-80
                    overflow-y-auto
                    overscroll-contain
                    rounded-xl
                    border border-slate-200
                    bg-white/80
                    p-3
                    custom-scrollbar
                "
                style={{
                    scrollbarWidth: "thin",
                    scrollbarColor: "#cbd5e1 transparent"
                }}
            >

                <div className="space-y-3">

                    {Object.entries(groups).map(
                        ([category, values]) => {

                            const allSelected =
                                values.length > 0 &&
                                values.every(
                                    value => selected.includes(value)
                                );

                            const someSelected =
                                values.some(
                                    value => selected.includes(value)
                                );

                            return (

                                <div
                                    key={category}
                                    className="
                                        overflow-hidden
                                        rounded-lg
                                        border border-slate-200/80
                                        bg-white
                                    "
                                >

                                    {/* CATEGORY CHECKBOX */}

                                    <label
                                        className={`
                                            flex
                                            cursor-pointer
                                            items-center
                                            gap-3
                                            border-b
                                            border-slate-100
                                            px-3.5 py-3
                                            transition-colors
                                            duration-200

                                            ${
                                                allSelected ||
                                                someSelected

                                                    ? "bg-teal-50/80"

                                                    : "bg-slate-50/80 hover:bg-slate-100"
                                            }
                                        `}
                                    >

                                        <input

                                            type="checkbox"

                                            className={checkboxClass}

                                            checked={allSelected}

                                            ref={(
                                                el: HTMLInputElement | null
                                            ) => {

                                                if (el) {

                                                    el.indeterminate =
                                                        someSelected &&
                                                        !allSelected;
                                                }
                                            }}

                                            onChange={() =>
                                                toggleCategory(values)
                                            }

                                        />

                                        <span
                                            className={`
                                                flex-1
                                                text-sm
                                                font-semibold

                                                ${
                                                    allSelected ||
                                                    someSelected

                                                        ? "text-teal-800"

                                                        : "text-slate-700"
                                                }
                                            `}
                                        >

                                            {category}

                                        </span>

                                        <span
                                            className="
                                                shrink-0
                                                text-xs
                                                font-medium
                                                tabular-nums
                                                text-slate-400
                                            "
                                        >

                                            {
                                                values.filter(
                                                    value =>
                                                        selected.includes(value)
                                                ).length
                                            }

                                            /{values.length}

                                        </span>

                                    </label>


                                    {/* INDIVIDUAL CHECKBOXES */}

                                    <div className="space-y-1 p-2">

                                        {values.map(value => (

                                            <label

                                                key={value}

                                                className={`
                                                    flex
                                                    min-h-[38px]
                                                    cursor-pointer
                                                    items-start
                                                    gap-3
                                                    rounded-md
                                                    px-3 py-2
                                                    transition-colors
                                                    duration-150

                                                    ${
                                                        selected.includes(value)

                                                            ? "bg-teal-50/70"

                                                            : "hover:bg-slate-50"
                                                    }
                                                `}
                                            >

                                                <input

                                                    type="checkbox"

                                                    className={`
                                                        ${checkboxClass}
                                                        mt-0.5
                                                    `}

                                                    checked={
                                                        selected.includes(value)
                                                    }

                                                    onChange={() =>
                                                        toggleItem(value)
                                                    }

                                                />

                                                <span
                                                    className={`
                                                        text-sm
                                                        leading-5

                                                        ${
                                                            selected.includes(value)

                                                                ? "font-medium text-teal-800"

                                                                : "text-slate-600"
                                                        }
                                                    `}
                                                >

                                                    {value}

                                                </span>

                                            </label>

                                        ))}

                                    </div>

                                </div>
                            );
                        }
                    )}


                    {/* ================================
                        LEGACY VALUES
                    ================================= */}

                    {legacyValues.length > 0 && (

                        <div
                            className="
                                rounded-lg
                                border border-amber-200/80
                                bg-amber-50/60
                                p-3.5
                            "
                        >

                            <div className="mb-3 space-y-1">

                                <p
                                    className="
                                        text-sm
                                        font-semibold
                                        text-amber-900
                                    "
                                >

                                    Previously saved values

                                </p>

                                <p
                                    className="
                                        text-xs
                                        leading-relaxed
                                        text-amber-700
                                    "
                                >

                                    Replace these values with the
                                    appropriate selections above.

                                </p>

                            </div>

                            <div className="space-y-1">

                                {legacyValues.map(value => (

                                    <label

                                        key={value}

                                        className="
                                            flex
                                            cursor-pointer
                                            items-center
                                            gap-3
                                            rounded-md
                                            px-2 py-2
                                            transition-colors
                                            hover:bg-amber-100/60
                                        "
                                    >

                                        <input

                                            type="checkbox"

                                            checked={
                                                selected.includes(value)
                                            }

                                            onChange={() =>
                                                toggleItem(value)
                                            }

                                            className={checkboxClass}

                                        />

                                        <span
                                            className="
                                                text-sm
                                                text-slate-700
                                            "
                                        >

                                            {value}

                                        </span>

                                    </label>

                                ))}

                            </div>

                        </div>

                    )}

                </div>

            </div>

        </div>
    );
}


// =====================================================
// STEP 01 — COURSE INFORMATION
// =====================================================

export default function Step01CourseInformation() {

    const { form, update } = useWizard();

    const c = form.course;

    const [
        customDepartmentMode,
        setCustomDepartmentMode
    ] = useState(false);


    // =================================================
    // DEPARTMENT OPTIONS — UNCHANGED
    // =================================================

    const departmentList = [

        ...new Set([

            "All Departments",

            ...COURSE_DEPARTMENTS

        ])

    ].filter(department =>

        department !== "All" &&

        department !== "Other" &&

        department !== "Other (Specify)"

    );

    const isCustomDepartment =

        customDepartmentMode ||

        Boolean(

            c.category &&

            !departmentList.includes(c.category)

        );


    // =================================================
    // UPDATE WIZARD FORM — UNCHANGED
    // =================================================

    function set<K extends keyof CourseFields>(

        key: K,

        value: CourseFields[K]

    ) {

        update(f => ({

            ...f,

            course: {

                ...f.course,

                [key]: value

            },

            report: undefined

        }));
    }


    // =================================================
    // DEPARTMENT HANDLER — UNCHANGED
    // =================================================

    function handleDepartmentChange(value: string) {

        if (value === "Other") {

            setCustomDepartmentMode(true);

            set("category", "");

        } else {

            setCustomDepartmentMode(false);

            set("category", value);
        }
    }


    // =================================================
    // COURSE INFORMATION UI
    // =================================================

    return (

        <section
            className="
                min-w-0
                space-y-8
                animate-in
                fade-in
                duration-300
            "
        >

            {/* =========================================
                SECTION 01 — COURSE INFORMATION
            ========================================= */}

            <div className="space-y-6">

                {/* SECTION HEADING */}

                <div
                    className="
                        flex
                        flex-wrap
                        items-start
                        justify-between
                        gap-4
                    "
                >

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

                            Course Information

                        </h2>

                        <p
                            className="
                                mt-1.5
                                text-sm
                                leading-relaxed
                                text-slate-500
                            "
                        >

                            Define the essential information
                            and learning objectives of your
                            E-module.

                        </p>

                    </div>

                    <p className="text-xs text-slate-500">

                        <span className="text-red-500">*</span>

                        {" "}Required fields

                    </p>

                </div>


                {/* =====================================
                    COURSE TITLE
                ===================================== */}

                <div className="space-y-2">

                    <label

                        htmlFor="emodule-course-title"

                        className={labelClass}

                    >

                        Course Title

                        <span className="ml-1 text-red-500">
                            *
                        </span>

                    </label>

                    <input

                        id="emodule-course-title"

                        type="text"

                        className={inputClass}

                        placeholder="Enter course title"

                        value={c.title}

                        maxLength={255}

                        required

                        onChange={e =>
                            set("title", e.target.value)
                        }

                    />

                    <div className="flex justify-end">

                        <span
                            className="
                                text-xs
                                tabular-nums
                                text-slate-400
                            "
                        >

                            {c.title.length}/255

                        </span>

                    </div>

                </div>


                {/* =====================================
                    COURSE DESCRIPTION
                ===================================== */}

                <div className="space-y-2">

                    <label

                        htmlFor="emodule-description"

                        className={labelClass}

                    >

                        Overall Description

                    </label>

                    <textarea

                        id="emodule-description"

                        className={`
                            ${inputClass}
                            min-h-[120px]
                            resize-y
                            leading-relaxed
                        `}

                        placeholder="Enter course description..."

                        value={c.description ?? ""}

                        onChange={e =>
                            set(
                                "description",
                                e.target.value
                            )
                        }

                    />

                    <p className="text-xs text-slate-400">

                        Provide a brief overview of the training
                        content and its purpose.

                    </p>

                </div>


                {/* =====================================
                    DEPARTMENT
                ===================================== */}

                <div className="space-y-2">

                    <label

                        htmlFor="emodule-department"

                        className={labelClass}

                    >

                        Department

                        <span className="ml-1 text-red-500">
                            *
                        </span>

                    </label>

                    <div className="relative">

                        <select

                            id="emodule-department"

                            className={`
                                ${inputClass}
                                cursor-pointer
                                appearance-none
                                pr-10
                            `}

                            value={

                                isCustomDepartment

                                    ? "Other"

                                    : c.category ?? ""

                            }

                            required

                            onChange={e =>
                                handleDepartmentChange(
                                    e.target.value
                                )
                            }

                        >

                            <option value="">

                                Select Department

                            </option>

                            {departmentList.map(department => (

                                <option

                                    key={department}

                                    value={department}

                                >

                                    {department}

                                </option>

                            ))}

                            <option value="Other">

                                Other (Specify)

                            </option>

                        </select>

                        {/* DROPDOWN ICON */}

                        <svg

                            xmlns="http://www.w3.org/2000/svg"

                            width="18"

                            height="18"

                            viewBox="0 0 24 24"

                            fill="none"

                            stroke="currentColor"

                            strokeWidth="1.8"

                            strokeLinecap="round"

                            strokeLinejoin="round"

                            aria-hidden="true"

                            className="
                                pointer-events-none
                                absolute
                                right-4
                                top-1/2
                                -translate-y-1/2
                                text-slate-400
                            "

                        >

                            <path d="m6 9 6 6 6-6" />

                        </svg>

                    </div>


                    {/* CUSTOM DEPARTMENT */}

                    {isCustomDepartment && (

                        <div
                            className="
                                space-y-2
                                rounded-lg
                                border border-teal-100
                                bg-teal-50/50
                                p-4
                                animate-in
                                fade-in
                            "
                        >

                            <label

                                htmlFor="emodule-custom-department"

                                className={labelClass}

                            >

                                Custom Department

                                <span className="ml-1 text-red-500">
                                    *
                                </span>

                            </label>

                            <input

                                id="emodule-custom-department"

                                type="text"

                                placeholder="Enter custom department..."

                                className={inputClass}

                                value={c.category ?? ""}

                                maxLength={150}

                                required

                                onChange={e =>
                                    set(
                                        "category",
                                        e.target.value
                                    )
                                }

                            />

                        </div>

                    )}

                </div>


                {/* =====================================
                    LEARNING OBJECTIVES
                ===================================== */}

                <div className="space-y-2">

                    <label

                        htmlFor="emodule-learning-objectives"

                        className={labelClass}

                    >

                        Learning Objectives

                    </label>

                    <p className="text-xs text-slate-500">

                        Enter one learning objective per line.

                    </p>

                    <textarea

                        id="emodule-learning-objectives"

                        className={`
                            ${inputClass}
                            min-h-[120px]
                            resize-y
                            leading-relaxed
                        `}

                        placeholder={

                            "Understand the key concepts\n" +

                            "Identify potential risks\n" +

                            "Apply appropriate safety procedures"

                        }

                        value={
                            c.learning_objectives.join("\n")
                        }

                        onChange={e =>

                            set(

                                "learning_objectives",

                                e.target.value.split("\n")

                            )

                        }

                    />

                </div>

            </div>


            {/* =========================================
                SECTION DIVIDER
            ========================================= */}

            <div
                className="
                    h-px
                    bg-gradient-to-r
                    from-slate-200/80
                    via-slate-200
                    to-transparent
                "
            />


            {/* =========================================
                SECTION 02 — TARGET AUDIENCE
            ========================================= */}

            <div className="space-y-6">

                {/* SECTION HEADING */}

                <div
                    className="
                        flex
                        items-start
                        gap-3
                    "
                >

                    <div
                        className="
                            flex
                            h-11 w-11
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

                            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />

                            <circle cx="9" cy="7" r="4" />

                            <path d="M22 21v-2a4 4 0 0 0-3-3.87" />

                            <path d="M16 3.13a4 4 0 0 1 0 7.75" />

                        </svg>

                    </div>

                    <div>

                        <h2
                            className="
                                text-lg
                                font-semibold
                                tracking-tight
                                text-slate-900
                            "
                        >

                            Target Audience

                        </h2>

                        <p
                            className="
                                mt-1
                                text-sm
                                leading-relaxed
                                text-slate-500
                            "
                        >

                            Select the ranks and ship types
                            relevant to this E-module.

                        </p>

                    </div>

                </div>


                {/* =====================================
                    RANK AND SHIP TYPE SELECTORS
                ===================================== */}

                <div
                    className="
                        grid
                        grid-cols-1
                        gap-6
                        lg:grid-cols-2
                        lg:gap-8
                    "
                >

                    {/* TARGET RANKS */}

                    <GroupedMultiSelect

                        title="Target Ranks"

                        groups={GROUPED_SHIP_RANKS}

                        selected={
                            c.target_audience ?? []
                        }

                        onChange={values =>
                            set(
                                "target_audience",
                                values
                            )
                        }

                    />


                    {/* TARGET SHIP TYPES */}

                    <GroupedMultiSelect

                        title="Target Ship Types"

                        groups={GROUPED_SHIP_TYPES}

                        selected={
                            c.ship_types ?? []
                        }

                        onChange={values =>
                            set(
                                "ship_types",
                                values
                            )
                        }

                    />

                </div>

            </div>

        </section>
    );
}