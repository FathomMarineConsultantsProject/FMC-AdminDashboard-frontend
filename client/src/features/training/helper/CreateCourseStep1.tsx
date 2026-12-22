import React, { useState } from "react";

import {
    createTrainingOutline,
    generateCourseDescription,
    generateCurriculumTOC,
} from "../api";

import type { CreatedContent } from "../types";

import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";

import {
    GROUPED_SHIP_TYPES,
    GROUPED_SHIP_RANKS,
} from "../constants";

import {
    Sparkles,
    Loader2,
} from "lucide-react";

// ============================================================
// Department options
// ============================================================

const departmentList = [
    "All Departments",
    "Navigation",
    "Deck",
    "Engine",
    "Galley",
    "Shore",
    "Safety",
    "Environment",
    "Human",
    "Cyber Security",
    "General Induction",
    "Catering Galley",
    "Cargo",
];

// ============================================================
// Types
// ============================================================

interface UIFileSlot {
    contentType:
        | "video_file"
        | "ppt"
        | "image"
        | "document"
        | "youtube";

    slotTitle: string;
    slotDescription: string;
    url?: string;
}

interface UIModule {
    moduleTitle: string;
    slots: UIFileSlot[];
}

export interface IncidentCoursePrefill {
    incident_id: string;
    title: string;
    description: string;
    
}

interface Props {
    onSuccess: (contents: CreatedContent[]) => void;
    incidentId?: string | null;
    initialData?: IncidentCoursePrefill | null;
}

// ============================================================
// React Quill configuration
// ============================================================

const quillModules = {
    toolbar: [
        [{ header: [1, 2, 3, 4, 5, 6, false] }],
        [{ font: [] }],
        [{ size: ["small", false, "large", "huge"] }],
        ["bold", "italic", "underline", "strike"],
        [{ color: [] }, { background: [] }],
        [{ script: "sub" }, { script: "super" }],
        [{ align: [] }],
        [{ list: "ordered" }, { list: "bullet" }],
        [{ indent: "-1" }, { indent: "+1" }],
        ["clean"],
    ],
};

// ============================================================
// Description word count
// ============================================================

const getWordCount = (html: string) => {
    if (!html) return 0;

    let text = html.replace(/&nbsp;/g, " ");

    text = text.replace(/<[^>]*>?/gm, " ");

    text = text.trim();

    return text
        ? text.split(/\s+/).filter((w) => w.length > 0).length
        : 0;
};

// ============================================================
// Convert incident description to React Quill HTML
// ============================================================

const formatIncidentDescription = (
    description?: string
): string => {
    if (!description) {
        return "";
    }

    const escapedDescription = description
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

    return `<p>${escapedDescription.replace(
        /\r\n|\r|\n/g,
        "<br/>"
    )}</p>`;
};

// ============================================================
// Component
// ============================================================

const CreateCourseStep1: React.FC<Props> = ({
    onSuccess,
    incidentId = null,
    initialData = null,
}) => {

    // ========================================================
    // Loading states
    // ========================================================

    const [isSubmitting, setIsSubmitting] =
        useState(false);

    const [isGeneratingDesc, setIsGeneratingDesc] =
        useState(false);

    const [isGeneratingTOC, setIsGeneratingTOC] =
        useState(false);

    // ========================================================
    // Course information
    // ========================================================

    const [courseData, setCourseData] = useState({
    title: initialData?.title || "",

    description: formatIncidentDescription(
        initialData?.description
    ),

    department: "",

    customDepartment: "",

    predefinedCourseTitle: "",

    ranks: [] as string[],

    shipTypes: [] as string[],
});

    // ========================================================
    // Course modules
    // ========================================================

    const [modules, setModules] = useState<UIModule[]>([
        {
            moduleTitle: "",
            slots: [
                {
                    contentType: "video_file",
                    slotTitle: "",
                    slotDescription: "",
                    url: "",
                },
            ],
        },
    ]);

    const isCustomDepartment =
        courseData.department === "Other";

    const wordCount =
        getWordCount(courseData.description);

    const isOverWordLimit =
        wordCount > 250;

    // ========================================================
    // AI Generate Course Description
    // ========================================================

    const handleGenerateDescription = async () => {

        if (!courseData.title) {
            alert("Please enter a Course Title first.");
            return;
        }

        setIsGeneratingDesc(true);

        try {
            const data = await generateCourseDescription(
                courseData.title
            );

            let htmlDesc = `<p>${
                data.short_description ||
                data.description ||
                ""
            }</p>`;

            if (
                data.key_highlights &&
                data.key_highlights.length > 0
            ) {
                htmlDesc +=
                    "<br/><p><strong>Key Highlights:</strong></p><ul>";

                data.key_highlights.forEach((h: string) => {
                    htmlDesc += `<li>${h}</li>`;
                });

                htmlDesc += "</ul>";
            }

            if (
                data.what_you_will_learn &&
                data.what_you_will_learn.length > 0
            ) {
                htmlDesc +=
                    "<br/><p><strong>What you will learn:</strong></p><ul>";

                data.what_you_will_learn.forEach((w: any) => {
                    htmlDesc += `
                        <li>
                            <strong>${w.title}</strong>: ${w.details}
                        </li>
                    `;
                });

                htmlDesc += "</ul>";
            }

            setCourseData((prev) => ({
                ...prev,
                description: htmlDesc,
            }));

        } catch (error: any) {

            alert(
                error.message ||
                "Failed to generate description"
            );

        } finally {

            setIsGeneratingDesc(false);

        }
    };

    // ========================================================
    // AI Generate Course Curriculum
    // ========================================================

    const handleGenerateTOC = async () => {

        if (!courseData.title) {
            alert("Please enter a Course Title first.");
            return;
        }

        setIsGeneratingTOC(true);

        try {
            const cleanDescContext =
                courseData.description
                    ? courseData.description.replace(
                        /<[^>]*>?/gm,
                        ""
                    )
                    : undefined;

            const data = await generateCurriculumTOC(
                courseData.title,
                cleanDescContext
            );

            if (
                data.chapters &&
                data.chapters.length > 0
            ) {

                const aiModules: UIModule[] =
                    data.chapters.map((chap: any) => ({
                        moduleTitle: chap.chapter_title,

                        slots: chap.items.map((item: any) => ({
                            contentType: "video_file",
                            slotTitle: item.content_title,
                            slotDescription: "Auto-generated topic",
                            url: "",
                        })),
                    }));

                setModules(aiModules);
            }

        } catch (error: any) {

            alert(
                error.message ||
                "Failed to generate curriculum"
            );

        } finally {

            setIsGeneratingTOC(false);

        }
    };

    // ========================================================
    // Rank selection
    // ========================================================

    const toggleRank = (rank: string) => {

        setCourseData((prev) => ({
            ...prev,

            ranks: prev.ranks.includes(rank)
                ? prev.ranks.filter((r) => r !== rank)
                : [...prev.ranks, rank],
        }));
    };

    const toggleRankCategory = (
        ranksInCategory: string[]
    ) => {

        setCourseData((prev) => {

            const allSelected =
                ranksInCategory.every((r) =>
                    prev.ranks.includes(r)
                );

            let newRanks = [...prev.ranks];

            if (allSelected) {

                newRanks = newRanks.filter(
                    (r) => !ranksInCategory.includes(r)
                );

            } else {

                ranksInCategory.forEach((r) => {

                    if (!newRanks.includes(r)) {
                        newRanks.push(r);
                    }

                });
            }

            return {
                ...prev,
                ranks: newRanks,
            };
        });
    };

    // ========================================================
    // Ship type selection
    // ========================================================

    const toggleShipType = (ship: string) => {

        setCourseData((prev) => ({
            ...prev,

            shipTypes: prev.shipTypes.includes(ship)
                ? prev.shipTypes.filter((s) => s !== ship)
                : [...prev.shipTypes, ship],
        }));
    };

    const toggleShipTypeCategory = (
        typesInCategory: string[]
    ) => {

        setCourseData((prev) => {

            const allSelected =
                typesInCategory.every((t) =>
                    prev.shipTypes.includes(t)
                );

            let newTypes = [...prev.shipTypes];

            if (allSelected) {

                newTypes = newTypes.filter(
                    (t) => !typesInCategory.includes(t)
                );

            } else {

                typesInCategory.forEach((t) => {

                    if (!newTypes.includes(t)) {
                        newTypes.push(t);
                    }

                });
            }

            return {
                ...prev,
                shipTypes: newTypes,
            };
        });
    };

    // ========================================================
    // Add module
    // ========================================================

    const addModule = () => {

        setModules([
            ...modules,

            {
                moduleTitle: "",

                slots: [
                    {
                        contentType: "video_file",
                        slotTitle: "",
                        slotDescription: "",
                        url: "",
                    },
                ],
            },
        ]);
    };

    // ========================================================
    // Remove module
    // ========================================================

    const removeModule = (modIdx: number) => {

        setModules(
            modules.filter((_, i) => i !== modIdx)
        );
    };

    // ========================================================
    // Add media slot
    // ========================================================

    const addSlotToModule = (modIdx: number) => {

        const updated = [...modules];

        updated[modIdx].slots.push({
            contentType: "video_file",
            slotTitle: "",
            slotDescription: "",
            url: "",
        });

        setModules(updated);
    };

    // ========================================================
    // Remove media slot
    // ========================================================

    const removeSlotFromModule = (
        modIdx: number,
        slotIdx: number
    ) => {

        const updated = [...modules];

        updated[modIdx].slots =
            updated[modIdx].slots.filter(
                (_, i) => i !== slotIdx
            );

        setModules(updated);
    };

    // ========================================================
    // Update media slot
    // ========================================================

    const handleSlotChange = (
        modIdx: number,
        slotIdx: number,
        field: keyof UIFileSlot,
        value: string
    ) => {

        const updated = [...modules];

        updated[modIdx].slots[slotIdx] = {
            ...updated[modIdx].slots[slotIdx],
            [field]: value,
        };

        setModules(updated);
    };

    // ========================================================
    // Create Course Framework
    // ========================================================

    const handleCreateOutline = async (
        e: React.FormEvent
    ) => {

        e.preventDefault();

        // Prevent repeated submission.
        if (isSubmitting) {
            return;
        }

        // Prevent creating an incident-linked course
        // without valid incident information.
        if (
            incidentId !== null &&
            initialData?.incident_id !== incidentId
        ) {
            alert("Incident information is unavailable.");
            return;
        }

        // Description validation.
        if (isOverWordLimit) {

            alert(
                "Description exceeds the 250 word limit. Please shorten it before saving."
            );

            return;
        }

        // Custom department validation.
        if (
            isCustomDepartment &&
            !courseData.customDepartment.trim()
        ) {

            alert("Please enter a custom department name.");

            return;
        }

        setIsSubmitting(true);

        try {

            // ================================================
            // 1. Prepare module contents
            // ================================================

            let sortCounter = 1;

            const flatContents = modules.flatMap((mod) =>
                mod.slots.map((slot) => {

                    const isUrl =
                        slot.contentType === "youtube";

                    return {
                        content_title:
                            `[${mod.moduleTitle}] - ${slot.slotTitle}`,

                        content_description:
                            slot.slotDescription,

                        content_type:
                            slot.contentType,

                        sort_order:
                            sortCounter++,

                        ...(isUrl && {
                            youtube_url:
                                slot.url || undefined,
                        }),
                    };
                })
            );

            // ================================================
            // 2. Determine department
            // ================================================

            const finalDepartment =
                isCustomDepartment
                    ? courseData.customDepartment
                    : courseData.department;

            // ================================================
            // 3. Prepare course creation payload
            // ================================================

            const payload = {

                title:
                    courseData.title,

                description:
                    courseData.description,

                department:
                    finalDepartment,

                predefined_course_title:
                    courseData.predefinedCourseTitle || null,

                content_mode:
                    "course" as const,

                ranks:
                    courseData.ranks,

                ship_types:
                    courseData.shipTypes,

                contents:
                    flatContents,

                // Include incident ID only when creating
                // training from an incident.
                ...(incidentId !== null && {
                    incident_id: incidentId,
                }),
            };

            // ================================================
            // 4. Create Course and Incident Mapping
            // ================================================

            const res =
                await createTrainingOutline(payload);

            const createdCourseId =
                res?.course?.id ||
                res?.data?.course?.id;

            const createdContents =
                res?.course?.contents ||
                res?.data?.course?.contents ||
                [];

            // ================================================
            // 5. Move to Step 2
            // ================================================

            if (createdContents.length > 0) {

                onSuccess(createdContents);

            } else if (createdCourseId) {

                alert(
                    "Course framework created, but there was an issue loading the upload screen. Please add the files from the dashboard."
                );

                window.location.href = "/training";

            } else {

                throw new Error(
                    "Backend failed to return a valid course ID."
                );
            }

        } catch (error) {

            console.error("Framework Error:", error);

            const apiError = error as {
                response?: {
                    status?: number;
                    data?: {
                        message?: string;
                        error?: string;
                    };
                };
            };

            if (apiError.response?.status === 409) {

                alert(
                    "Training already exists for this incident."
                );

            } else {

                alert(
                    apiError.response?.data?.message ||
                    apiError.response?.data?.error ||
                    "Failed to create course framework."
                );
            }

        } finally {

            setIsSubmitting(false);

        }
    };

    // ========================================================
    // Main UI
    // ========================================================

    return (

        <form
            onSubmit={handleCreateOutline}
            className="space-y-6 animate-in fade-in pb-10"
        >

            {/* ============================================== */}
            {/* 1. COURSE DETAILS                              */}
            {/* ============================================== */}

            <div className="p-6 border border-slate-200 rounded-xl bg-white space-y-4 shadow-sm">

                <h2 className="font-bold text-lg border-b pb-2 text-slate-800">
                    Course Information
                </h2>

                {/* Course Title */}

                <div>

                    <label className="text-sm font-bold text-slate-700">
                        Course Title
                    </label>

                    <input
                        className="border border-slate-300 p-2.5 w-full rounded-lg mt-1 outline-none focus:ring-2 focus:ring-blue-500"
                        value={courseData.title}
                        onChange={(e) =>
                            setCourseData({
                                ...courseData,
                                title: e.target.value,
                            })
                        }
                        required
                    />

                </div>

                {/* Overall Description */}

                <div>

                    <label className="flex justify-between items-end mb-1">

                        <div className="flex items-center gap-3">

                            <span className="text-sm font-bold text-slate-700">
                                Overall Description
                            </span>

                            {/* AI Generate Description */}

                            <button
                                type="button"
                                onClick={handleGenerateDescription}
                                disabled={
                                    isGeneratingDesc ||
                                    !courseData.title
                                }
                                className="flex items-center gap-1.5 bg-purple-50 text-purple-700 border border-purple-200 px-2.5 py-1 rounded text-xs font-semibold hover:bg-purple-100 transition-colors disabled:opacity-50"
                            >

                                {isGeneratingDesc ? (
                                    <Loader2 className="w-3 h-3 animate-spin" />
                                ) : (
                                    <Sparkles className="w-3 h-3" />
                                )}

                                {isGeneratingDesc
                                    ? "Generating..."
                                    : "Auto-Generate"}

                            </button>

                        </div>

                        <span
                            className={`text-xs font-semibold ${
                                isOverWordLimit
                                    ? "text-red-600"
                                    : "text-slate-500"
                            }`}
                        >
                            {wordCount} / 250 words
                        </span>

                    </label>

                    <div
                        className={
                            isOverWordLimit
                                ? "border border-red-400 rounded-lg overflow-hidden"
                                : ""
                        }
                    >

                        <ReactQuill
                            theme="snow"
                            modules={quillModules}
                            value={courseData.description}
                            onChange={(content) =>
                                setCourseData({
                                    ...courseData,
                                    description: content,
                                })
                            }
                            className="bg-white rounded-lg mt-1 [&_.ql-editor]:min-h-[200px]"
                        />

                    </div>

                </div>

                {/* Department and Series */}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                    {/* Department */}

                    <div>

                        <label className="text-sm font-bold text-slate-700">
                            Department
                        </label>

                        <select
                            className="border border-slate-300 p-2.5 w-full rounded-lg mt-1 bg-white outline-none focus:ring-2 focus:ring-blue-500"
                            value={courseData.department}
                            onChange={(e) =>
                                setCourseData({
                                    ...courseData,
                                    department: e.target.value,
                                })
                            }
                            required
                        >

                            <option value="">
                                Select Department
                            </option>

                            {departmentList.map((d) => (
                                <option
                                    key={d}
                                    value={d}
                                >
                                    {d}
                                </option>
                            ))}

                            <option value="Other">
                                Other (Specify)
                            </option>

                        </select>

                        {isCustomDepartment && (

                            <input
                                type="text"
                                placeholder="Enter custom department..."
                                className="w-full border border-slate-300 p-2.5 rounded-lg mt-2 outline-none focus:ring-2 focus:ring-blue-500 animate-in fade-in slide-in-from-top-1"
                                value={courseData.customDepartment}
                                onChange={(e) =>
                                    setCourseData({
                                        ...courseData,
                                        customDepartment: e.target.value,
                                    })
                                }
                                required={isCustomDepartment}
                            />

                        )}

                    </div>

                    {/* Series */}

                    <div>

                        <label className="text-sm font-bold text-slate-700">
                            Series (Optional)
                        </label>

                        <select
                            className="border border-slate-300 p-2.5 w-full rounded-lg mt-1 bg-white outline-none focus:ring-2 focus:ring-blue-500"
                            value={courseData.predefinedCourseTitle}
                            onChange={(e) =>
                                setCourseData({
                                    ...courseData,
                                    predefinedCourseTitle: e.target.value,
                                })
                            }
                        >

                            <option value="">
                                Standalone (No Series)
                            </option>

                            <option value="Ship Board Operation Series">
                                Ship Board Operation Series
                            </option>

                            <option value="Dual Fuel Training">
                                Dual Fuel Training
                            </option>

                            <option value="Ship Safety Series">
                                Ship Safety Series
                            </option>

                            <option value="Personal Safety Series">
                                Personal Safety Series
                            </option>

                            <option value="Environmental Protection Series">
                                Environmental Protection Series
                            </option>

                            <option value="ISMS Series">
                                ISMS Series
                            </option>

                        </select>

                    </div>

                </div>

            </div>

            {/* ============================================== */}
            {/* 2. RANK AND SHIP TYPE SELECTION                */}
            {/* ============================================== */}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-slate-100">

                {/* Ranks multi-select */}

                <div>

                    <label className="flex justify-between items-end mb-2">

                        <span className="text-sm font-bold text-slate-700">
                            Target Ranks
                        </span>

                        <span className="text-xs text-slate-500">
                            {courseData.ranks.length} selected
                        </span>

                    </label>

                    <div className="border border-slate-300 rounded-lg p-4 h-80 overflow-y-auto bg-slate-50 shadow-inner custom-scrollbar space-y-4">

                        {Object.entries(GROUPED_SHIP_RANKS).map(
                            ([category, ranksInCategory]) => {

                                const allSelected =
                                    ranksInCategory.every((r) =>
                                        courseData.ranks.includes(r)
                                    );

                                const someSelected =
                                    ranksInCategory.some((r) =>
                                        courseData.ranks.includes(r)
                                    );

                                return (

                                    <div
                                        key={category}
                                        className="space-y-2"
                                    >

                                        {/* Category checkbox */}

                                        <label className="flex items-center gap-2 cursor-pointer group">

                                            <input
                                                type="checkbox"
                                                className="w-4 h-4 text-blue-700 rounded border-gray-400 focus:ring-blue-500 cursor-pointer"
                                                checked={allSelected}
                                                ref={(el: HTMLInputElement | null) => {
                                                    if (el) {
                                                        el.indeterminate =
                                                            someSelected &&
                                                            !allSelected;
                                                    }
                                                }}
                                                onChange={() =>
                                                    toggleRankCategory(
                                                        ranksInCategory
                                                    )
                                                }
                                            />

                                            <span className="text-sm font-bold text-slate-800 group-hover:text-blue-700 transition-colors">
                                                {category}
                                            </span>

                                        </label>

                                        {/* Individual ranks */}

                                        <div className="ml-6 space-y-2 border-l-2 border-slate-200 pl-3">

                                            {ranksInCategory.map((rank) => (

                                                <label
                                                    key={rank}
                                                    className="flex items-start gap-2 cursor-pointer group"
                                                >

                                                    <input
                                                        type="checkbox"
                                                        className="mt-0.5 w-4 h-4 text-blue-500 rounded border-gray-300 focus:ring-blue-500"
                                                        checked={
                                                            courseData.ranks.includes(
                                                                rank
                                                            )
                                                        }
                                                        onChange={() =>
                                                            toggleRank(rank)
                                                        }
                                                    />

                                                    <span className="text-sm text-slate-600 group-hover:text-blue-600 transition-colors">
                                                        {rank}
                                                    </span>

                                                </label>

                                            ))}

                                        </div>

                                    </div>

                                );
                            }
                        )}

                    </div>

                </div>

                {/* Ship types multi-select */}

                <div>

                    <label className="flex justify-between items-end mb-2">

                        <span className="text-sm font-bold text-slate-700">
                            Target Ship Types
                        </span>

                        <span className="text-xs text-slate-500">
                            {courseData.shipTypes.length} selected
                        </span>

                    </label>

                    <div className="border border-slate-300 rounded-lg p-4 h-80 overflow-y-auto bg-slate-50 shadow-inner custom-scrollbar space-y-4">

                        {Object.entries(GROUPED_SHIP_TYPES).map(
                            ([category, typesInCategory]) => {

                                const typeArray =
                                    typesInCategory as string[];

                                const allSelected =
                                    typeArray.length > 0 &&
                                    typeArray.every((t) =>
                                        courseData.shipTypes.includes(t)
                                    );

                                const someSelected =
                                    typeArray.some((t) =>
                                        courseData.shipTypes.includes(t)
                                    );

                                return (

                                    <div
                                        key={category}
                                        className="space-y-2"
                                    >

                                        {/* Category checkbox */}

                                        <label className="flex items-center gap-2 cursor-pointer group">

                                            <input
                                                type="checkbox"
                                                className="w-4 h-4 text-blue-700 rounded border-gray-400 focus:ring-blue-500 cursor-pointer"
                                                checked={allSelected}
                                                ref={(el: HTMLInputElement | null) => {
                                                    if (el) {
                                                        el.indeterminate =
                                                            someSelected &&
                                                            !allSelected;
                                                    }
                                                }}
                                                onChange={() =>
                                                    toggleShipTypeCategory(
                                                        typeArray
                                                    )
                                                }
                                            />

                                            <span className="text-sm font-bold text-slate-800 group-hover:text-blue-700 transition-colors">
                                                {category}
                                            </span>

                                        </label>

                                        {/* Individual ship types */}

                                        <div className="ml-6 space-y-2 border-l-2 border-slate-200 pl-3">

                                            {typeArray.map((ship) => (

                                                <label
                                                    key={ship}
                                                    className="flex items-start gap-2 cursor-pointer group"
                                                >

                                                    <input
                                                        type="checkbox"
                                                        className="mt-0.5 w-4 h-4 text-blue-500 rounded border-gray-300 focus:ring-blue-500"
                                                        checked={
                                                            courseData.shipTypes.includes(
                                                                ship
                                                            )
                                                        }
                                                        onChange={() =>
                                                            toggleShipType(ship)
                                                        }
                                                    />

                                                    <span className="text-sm text-slate-600 group-hover:text-blue-600 transition-colors">
                                                        {ship}
                                                    </span>

                                                </label>

                                            ))}

                                        </div>

                                    </div>

                                );
                            }
                        )}

                    </div>

                </div>

            </div>

            {/* ============================================== */}
            {/* 3. COURSE CURRICULUM                           */}
            {/* ============================================== */}

            <div className="space-y-6 pt-4">

                {/* Curriculum header */}

                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end mb-4 border-b border-slate-200 pb-2">

                    <div>

                        <h2 className="font-bold text-lg text-slate-800">
                            Course Curriculum (Modules)
                        </h2>

                        <p className="text-xs text-slate-500 mt-1">
                            Build your structure manually or let AI generate it based on the course title.
                        </p>

                    </div>

                    {/* AI Generate Curriculum */}

                    <button
                        type="button"
                        onClick={handleGenerateTOC}
                        disabled={
                            isGeneratingTOC ||
                            !courseData.title
                        }
                        className="mt-3 sm:mt-0 flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-purple-700 transition-colors shadow-sm disabled:opacity-50"
                    >

                        {isGeneratingTOC ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                            <Sparkles className="w-4 h-4" />
                        )}

                        {isGeneratingTOC
                            ? "Generating Outline..."
                            : "Auto-Generate Curriculum"}

                    </button>

                </div>

                {/* Module builder */}

                {modules.map((mod, modIdx) => (

                    <div
                        key={modIdx}
                        className="p-6 border-2 border-slate-200 rounded-2xl bg-slate-50 space-y-5 relative shadow-sm"
                    >

                        {/* Module header */}

                        <div className="flex justify-between items-center border-b border-slate-200 pb-3">

                            <h3 className="font-bold text-slate-800 text-xl">
                                Module {modIdx + 1}
                            </h3>

                            {modules.length > 1 && (

                                <button
                                    type="button"
                                    onClick={() =>
                                        removeModule(modIdx)
                                    }
                                    className="text-red-500 font-bold hover:bg-red-50 px-3 py-1.5 rounded-lg border border-red-200 bg-white transition-colors text-sm"
                                >
                                    🗑️ Delete Module
                                </button>

                            )}

                        </div>

                        {/* Module name */}

                        <div>

                            <label className="text-sm font-bold text-slate-700">
                                Module Name
                            </label>

                            <input
                                className="border border-slate-300 p-2.5 w-full rounded-lg mt-1 outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="e.g. Basic Navigation Concepts"
                                value={mod.moduleTitle}
                                onChange={(e) => {

                                    const updated = [...modules];

                                    updated[modIdx].moduleTitle =
                                        e.target.value;

                                    setModules(updated);

                                }}
                                required
                            />

                        </div>

                        {/* Module media slots */}

                        <div className="space-y-4 pt-2">

                            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                                Media Files in this Module
                            </h4>

                            {mod.slots.map((slot, slotIdx) => (

                                <div
                                    key={slotIdx}
                                    className="bg-white p-5 rounded-xl border border-slate-200 relative flex flex-col gap-4 shadow-sm"
                                >

                                    {/* File slot header */}

                                    <div className="flex justify-between items-center border-b border-slate-100 pb-2">

                                        <span className="bg-blue-100 text-blue-700 font-bold px-3 py-1 rounded-md text-xs uppercase tracking-wider">

                                            File {slotIdx + 1}

                                        </span>

                                        {mod.slots.length > 1 && (

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    removeSlotFromModule(
                                                        modIdx,
                                                        slotIdx
                                                    )
                                                }
                                                className="text-slate-400 hover:text-red-500 font-bold px-2 text-sm transition-colors"
                                            >

                                                ✕ Remove

                                            </button>

                                        )}

                                    </div>

                                    {/* File title and content type */}

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                                        <div>

                                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                                                File Title
                                            </label>

                                            <input
                                                className="w-full border border-slate-300 p-2.5 rounded-lg mt-1 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                                                placeholder="e.g. Intro Video"
                                                value={slot.slotTitle}
                                                onChange={(e) =>
                                                    handleSlotChange(
                                                        modIdx,
                                                        slotIdx,
                                                        "slotTitle",
                                                        e.target.value
                                                    )
                                                }
                                                required
                                            />

                                        </div>

                                        <div>

                                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                                                Content Type
                                            </label>

                                            <select
                                                className="w-full border border-slate-300 p-2.5 rounded-lg mt-1 bg-slate-50 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                                                value={slot.contentType}
                                                onChange={(e) =>
                                                    handleSlotChange(
                                                        modIdx,
                                                        slotIdx,
                                                        "contentType",
                                                        e.target.value
                                                    )
                                                }
                                            >

                                                <option value="video_file">
                                                    🎬 Video File
                                                </option>

                                                <option value="document">
                                                    📄 PDF/Document
                                                </option>

                                                <option value="ppt">
                                                    📊 Presentation
                                                </option>

                                                <option value="image">
                                                    🖼️ Image
                                                </option>

                                                <option value="youtube">
                                                    🔗 YouTube / URL
                                                </option>

                                            </select>

                                        </div>

                                    </div>

                                    {/* File description */}

                                    <div>

                                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                                            File Description
                                        </label>

                                        <textarea
                                            className="w-full border border-slate-300 p-2.5 rounded-lg mt-1 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                                            placeholder="Briefly describe what this file contains..."
                                            value={slot.slotDescription}
                                            onChange={(e) =>
                                                handleSlotChange(
                                                    modIdx,
                                                    slotIdx,
                                                    "slotDescription",
                                                    e.target.value
                                                )
                                            }
                                            rows={2}
                                            required
                                        />

                                    </div>

                                    {/* YouTube URL */}

                                    {slot.contentType === "youtube" && (

                                        <div>

                                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                                                YouTube Link / URL
                                            </label>

                                            <div className="relative mt-1">

                                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                                                    🔗
                                                </span>

                                                <input
                                                    type="url"
                                                    placeholder="https://youtube.com/watch?v=..."
                                                    className="w-full border border-slate-300 p-2.5 pl-10 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500"
                                                    value={slot.url || ""}
                                                    onChange={(e) =>
                                                        handleSlotChange(
                                                            modIdx,
                                                            slotIdx,
                                                            "url",
                                                            e.target.value
                                                        )
                                                    }
                                                    required
                                                />

                                            </div>

                                        </div>

                                    )}

                                </div>

                            ))}

                            {/* Add another file */}

                            <button
                                type="button"
                                onClick={() =>
                                    addSlotToModule(modIdx)
                                }
                                className="w-full py-3 border-2 border-dashed border-blue-300 text-blue-600 font-bold rounded-xl hover:bg-blue-50 transition-colors mt-2 text-sm"
                            >

                                + Add another file to{" "}

                                {mod.moduleTitle ||
                                    `Module ${modIdx + 1}`}

                            </button>

                        </div>

                    </div>

                ))}

                {/* Add module */}

                <button
                    type="button"
                    onClick={addModule}
                    className="w-full py-5 border-2 border-dashed border-slate-400 text-slate-700 font-bold text-lg rounded-2xl hover:bg-slate-100 transition-colors shadow-sm"
                >

                    ➕ Create New Module

                </button>

            </div>

            {/* ============================================== */}
            {/* 4. FIXED SUBMIT BUTTON                         */}
            {/* ============================================== */}

            <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-slate-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-50 flex justify-center">

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full max-w-4xl bg-slate-900 text-white font-bold py-4 rounded-xl disabled:opacity-50 hover:bg-black transition-all shadow-lg flex justify-center items-center text-lg tracking-wide"
                >

                    {isSubmitting ? (

                        <span className="animate-pulse">
                            ⏳ Generating Database Records...
                        </span>

                    ) : (

                        "Next: Upload Physical Files ➔"

                    )}

                </button>

            </div>

        </form>
    );
};

export default CreateCourseStep1;