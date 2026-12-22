// src/features/training/components/EditCourseForm.tsx

import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    updateCourseOutline,
    deleteCourseContent,
    deleteCourseMedia,
    uploadCourseMedia,
    replaceCourseMedia
} from '../api';
import { CoursePayload } from '../types';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import type { RawBackendContent } from '../types';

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
    "Cargo"
];

interface Props {
    initialData: {
        id: string;
        content_mode: string;
        title: string;
        description: string;
        department: string;
        predefined_course_title: string | null;
        contents: RawBackendContent[];
    };
}

interface UIFileSlot {
    id?: string;
    media_id?: string;
    content_type: string;
    uiTitle: string;
    content_description: string;
    youtube_url?: string;
}

interface UIModule {
    moduleTitle: string;
    slots: UIFileSlot[];
}

const quillModules = {
    toolbar: [
        // 1. Headers & Fonts
        [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
        [{ 'font': [] }],
        [{ 'size': ['small', false, 'large', 'huge'] }],

        // 2. Text Styling
        ['bold', 'italic', 'underline', 'strike'],
        [{ 'color': [] }, { 'background': [] }],
        [{ 'script': 'sub' }, { 'script': 'super' }],

        // 3. Paragraph Formatting
        [{ 'align': [] }],
        [{ 'list': 'ordered' }, { 'list': 'bullet' }],
        [{ 'indent': '-1' }, { 'indent': '+1' }],

        // 4. Clear Formatting
        ['clean']
    ]
};

const EditCourseForm: React.FC<Props> = ({ initialData }) => {
    const navigate = useNavigate();

    const [isSubmitting, setIsSubmitting] = useState(false);

    const isSingleTraining =
        initialData.content_mode === 'single_training';

    const isCustomInitially =
        initialData.department &&
        !departmentList.includes(initialData.department);

    const [courseData, setCourseData] = useState({
        title: initialData.title || '',
        description: initialData.description || '',
        department: isCustomInitially
            ? 'Other'
            : (initialData.department || ''),
        customDepartment: isCustomInitially
            ? initialData.department
            : '',
        predefinedCourseTitle:
            initialData.predefined_course_title || ''
    });

    const isCustomDepartment = courseData.department === 'Other';

    // Track newly selected files for upload
    const [selectedFiles, setSelectedFiles] = useState<
        Record<string, File | null>
    >({});

    // Track individual inline upload statuses
    const [uploadStatuses, setUploadStatuses] = useState<
        Record<string, 'uploading' | 'success' | 'error'>
    >({});

    // --- REVERSE ENGINEER MODULES & EXTRACT MEDIA IDs ---

    const initialModules = useMemo(() => {
        const extractSlotData = (
            c: RawBackendContent
        ): UIFileSlot => {

            // Correctly extract existing media file ID
            const mediaId =
                c.media?.[0]?.media_file_id ||
                c.media?.[0]?.id ||
                c.media_id ||
                undefined;

            return {
                id: c.id,
                media_id: mediaId,
                content_type: c.content_type,
                uiTitle: c.content_title || '',
                youtube_url: c.youtube_url || '',
                content_description: c.content_description || ''
            };
        };

        if (isSingleTraining) {
            return [
                {
                    moduleTitle: 'Training Media',
                    slots: initialData.contents.map(extractSlotData)
                }
            ];
        }

        const modsMap: Record<string, UIFileSlot[]> = {};

        let fallbackCounter = 1;

        initialData.contents.forEach((c) => {
            const match = c.content_title?.match(
                /^\[(.*?)\]\s*-\s*(.*)$/
            );

            let modTitle = `Module ${fallbackCounter}`;

            let cleanSlotTitle = c.content_title || "";

            if (match) {
                modTitle = match[1];
                cleanSlotTitle = match[2];
            } else {
                fallbackCounter++;
            }

            if (!modsMap[modTitle]) {
                modsMap[modTitle] = [];
            }

            const slotData = extractSlotData(c);

            slotData.uiTitle = cleanSlotTitle;

            modsMap[modTitle].push(slotData);
        });

        const modsArray = Object.entries(modsMap).map(
            ([title, slots]) => ({
                moduleTitle: title,
                slots
            })
        );

        return modsArray.length > 0
            ? modsArray
            : [{ moduleTitle: 'Module 1', slots: [] }];

    }, [initialData, isSingleTraining]);

    const [modules, setModules] =
        useState<UIModule[]>(initialModules);

    // --- STATE HANDLERS ---

    const handleModuleTitleChange = (
        mIdx: number,
        val: string
    ) => {
        const updated = [...modules];

        updated[mIdx].moduleTitle = val;

        setModules(updated);
    };

    const handleSlotChange = (
        mIdx: number,
        sIdx: number,
        field: keyof UIFileSlot,
        val: string
    ) => {
        const updated = [...modules];

        updated[mIdx].slots[sIdx] = {
            ...updated[mIdx].slots[sIdx],
            [field]: val
        };

        setModules(updated);
    };

    const handleFileChange = (
        mIdx: number,
        sIdx: number,
        file: File | null
    ) => {
        setSelectedFiles(prev => ({
            ...prev,
            [`${mIdx}-${sIdx}`]: file
        }));

        // Reset status when they pick a new file
        if (file) {
            const updatedStatuses = { ...uploadStatuses };

            delete updatedStatuses[`${mIdx}-${sIdx}`];

            setUploadStatuses(updatedStatuses);
        }
    };

    const addModule = () => {
        setModules([
            ...modules,
            {
                moduleTitle: `Module ${modules.length + 1}`,
                slots: [
                    {
                        content_type: 'video_file',
                        uiTitle: '',
                        content_description: '',
                        youtube_url: ''
                    }
                ]
            }
        ]);
    };

    const addSlotToModule = (mIdx: number) => {
        const updated = [...modules];

        updated[mIdx].slots.push({
            content_type: 'video_file',
            uiTitle: '',
            content_description: '',
            youtube_url: ''
        });

        setModules(updated);
    };

    // --- LIVE API DELETION HANDLERS ---

    const removeModule = async (mIdx: number) => {
        if (
            window.confirm(
                "Delete this entire module and all its files permanently?"
            )
        ) {
            const mod = modules[mIdx];

            try {
                const deletePromises = mod.slots
                    .filter(slot => slot.id)
                    .map(slot =>
                        deleteCourseContent(
                            initialData.id,
                            slot.id!
                        )
                    );

                await Promise.all(deletePromises);

                setModules(
                    modules.filter((_, i) => i !== mIdx)
                );

            } catch (error) {
                console.error(error);

                alert(
                    "Error: Failed to delete some items from the database."
                );
            }
        }
    };

    const removeSlotFromModule = async (
        mIdx: number,
        sIdx: number
    ) => {
        const slot = modules[mIdx].slots[sIdx];

        if (
            window.confirm(
                "Are you sure you want to permanently delete this file slot?"
            )
        ) {
            try {
                if (slot.id) {
                    await deleteCourseContent(
                        initialData.id,
                        slot.id
                    );
                }

                const updated = [...modules];

                updated[mIdx].slots =
                    updated[mIdx].slots.filter(
                        (_, i) => i !== sIdx
                    );

                setModules(updated);

                // Clear any pending file uploads for this slot
                const newFiles = { ...selectedFiles };

                delete newFiles[`${mIdx}-${sIdx}`];

                setSelectedFiles(newFiles);

            } catch (error) {
                console.error(error);

                alert(
                    "Error: Failed to delete the slot from the server."
                );
            }
        }
    };

    const removeServerMediaFile = async (
        mIdx: number,
        sIdx: number
    ) => {
        const slot = modules[mIdx].slots[sIdx];

        if (
            window.confirm(
                "Permanently delete the attached physical file from the server?"
            )
        ) {
            try {
                if (
                    slot.id &&
                    slot.media_id &&
                    slot.media_id !== "newly_uploaded"
                ) {
                    await deleteCourseMedia(
                        initialData.id,
                        slot.id,
                        slot.media_id
                    );
                }

                const updated = [...modules];

                updated[mIdx].slots[sIdx].media_id = undefined;

                setModules(updated);

                alert("File deleted successfully!");

            } catch (error) {
                console.error(error);

                alert(
                    "Error: Failed to delete the media file from the server."
                );
            }
        }
    };

    // --- MAIN SUBMISSION ---

    const handleSaveChanges = async (
        e: React.FormEvent
    ) => {
        e.preventDefault();

        setIsSubmitting(true);

        try {
            let sortCounter = 1;

            const flatContentsForPayload: Array<{
                id?: string;
                content_title: string;
                content_description: string;
                content_type: string;
                sort_order: number;
                youtube_url?: string;
            }> = [];

            const fileMapping: {
                contentIndex: number;
                mIdx: number;
                sIdx: number;
            }[] = [];

            modules.forEach((mod, mIdx) => {
                mod.slots.forEach((slot, sIdx) => {
                    const isYoutube =
                        slot.content_type === 'youtube';

                    const finalTitle = isSingleTraining
                        ? slot.uiTitle
                        : `[${mod.moduleTitle}] - ${slot.uiTitle}`;

                    flatContentsForPayload.push({
                        id: slot.id || undefined,
                        content_title: finalTitle,
                        content_description:
                            slot.content_description || "",
                        content_type: slot.content_type,
                        sort_order: sortCounter++,
                        ...(isYoutube && {
                            youtube_url:
                                slot.youtube_url || undefined
                        })
                    });

                    // Only map physical files selected for upload
                    if (
                        !isYoutube &&
                        selectedFiles[`${mIdx}-${sIdx}`]
                    ) {
                        fileMapping.push({
                            contentIndex:
                                flatContentsForPayload.length - 1,
                            mIdx,
                            sIdx
                        });
                    }
                });
            });

            const finalDepartment = isCustomDepartment
                ? courseData.customDepartment
                : courseData.department;

            const payload: CoursePayload = {
                title: courseData.title,
                description: courseData.description,
                department: finalDepartment,
                predefined_course_title:
                    courseData.predefinedCourseTitle || null,
                content_mode: initialData.content_mode,
                contents: flatContentsForPayload
            };

            // Update course information and content details

            const res = await updateCourseOutline(
                initialData.id,
                payload
            );

            const updatedContents: Array<
                RawBackendContent & {
                    sort_order?: number | string;
                }
            > =
                res?.course?.contents ||
                res?.data?.course?.contents ||
                [];

            // Upload new files or replace existing files

            if (fileMapping.length > 0) {
                const uploadPromises = fileMapping.map(
                    async (mapping) => {

                        const fileKey =
                            `${mapping.mIdx}-${mapping.sIdx}`;

                        const file = selectedFiles[fileKey];

                        if (!file) return;

                        const slot =
                            modules[mapping.mIdx]
                                .slots[mapping.sIdx];

                        const payloadContent =
                            flatContentsForPayload[
                                mapping.contentIndex
                            ];

                        // Existing content is matched using its ID.
                        // New content is matched using its sort order.

                        const updatedContent =
                            updatedContents.find(content =>
                                slot.id
                                    ? String(content.id) ===
                                      String(slot.id)
                                    : Number(content.sort_order) ===
                                      Number(payloadContent.sort_order)
                            );

                        const contentId = updatedContent?.id;

                        if (!contentId) {
                            throw new Error(
                                "Content ID not found for file upload."
                            );
                        }

                        // Identify the existing media file

                        const mediaId =
                            updatedContent.media?.[0]?.media_file_id ||
                            updatedContent.media?.[0]?.id ||
                            slot.media_id;

                        try {
                            setUploadStatuses(prev => ({
                                ...prev,
                                [fileKey]: 'uploading'
                            }));

                            if (mediaId) {

                                // Replace the existing physical file
                                // without creating another media record

                                await replaceCourseMedia(
                                    initialData.id,
                                    contentId,
                                    mediaId,
                                    file
                                );

                            } else {

                                // Upload a new physical file

                                await uploadCourseMedia(
                                    initialData.id,
                                    contentId,
                                    [file]
                                );
                            }

                            setUploadStatuses(prev => ({
                                ...prev,
                                [fileKey]: 'success'
                            }));

                        } catch (error) {
                            setUploadStatuses(prev => ({
                                ...prev,
                                [fileKey]: 'error'
                            }));

                            throw error;
                        }
                    }
                );

                await Promise.all(uploadPromises);
            }

            alert(
                "✅ Training content and media updated successfully!"
            );

            navigate('/training');

        } catch (error) {
            console.error("Update Error:", error);

            alert(
                "Failed to update training content. Please check the network tab."
            );

        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <form
            onSubmit={handleSaveChanges}
            className="space-y-6 animate-in fade-in pb-20"
        >
            {/* --- COURSE / TRAINING DETAILS --- */}

            <div className="p-6 border border-slate-200 rounded-xl bg-white space-y-4 shadow-sm">

                <h2 className="font-bold text-lg border-b pb-2 text-slate-800">
                    {isSingleTraining
                        ? "Training Information"
                        : "Course Details"}
                </h2>

                <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">
                        Overall Title
                    </label>

                    <input
                        className="border border-slate-300 p-2.5 w-full rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                        value={courseData.title}
                        onChange={e =>
                            setCourseData({
                                ...courseData,
                                title: e.target.value
                            })
                        }
                        required
                    />
                </div>

                <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">
                        Overall Description
                    </label>

                    <ReactQuill
                        theme="snow"
                        modules={quillModules}
                        value={courseData.description}
                        onChange={(content) =>
                            setCourseData({
                                ...courseData,
                                description: content
                            })
                        }
                        className="bg-white rounded-lg mt-1"
                    />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1">
                            Department
                        </label>

                        <select
                            className="border border-slate-300 p-2.5 w-full rounded-lg bg-white outline-none focus:ring-2 focus:ring-blue-500"
                            value={courseData.department}
                            onChange={e =>
                                setCourseData({
                                    ...courseData,
                                    department: e.target.value
                                })
                            }
                            required
                        >
                            <option value="">
                                Select Department
                            </option>

                            {departmentList.map(d => (
                                <option key={d} value={d}>
                                    {d}
                                </option>
                            ))}

                            <option value="Other">
                                Other (Specify)
                            </option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1">
                            Series
                        </label>

                        <select
                            className="border border-slate-300 p-2.5 w-full rounded-lg bg-white outline-none focus:ring-2 focus:ring-blue-500"
                            value={
                                courseData.predefinedCourseTitle || ''
                            }
                            onChange={e =>
                                setCourseData({
                                    ...courseData,
                                    predefinedCourseTitle:
                                        e.target.value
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

                        {isCustomDepartment && (
                            <input
                                type="text"
                                placeholder="Enter custom department..."
                                className="w-full border border-slate-300 p-2.5 rounded-lg mt-2 outline-none focus:ring-2 focus:ring-blue-500 animate-in fade-in slide-in-from-top-1"
                                value={courseData.customDepartment}
                                onChange={e =>
                                    setCourseData({
                                        ...courseData,
                                        customDepartment:
                                            e.target.value
                                    })
                                }
                                required={isCustomDepartment}
                            />
                        )}
                    </div>
                </div>
            </div>

            {/* --- NESTED CONTENT MODULES & FILES --- */}

            <div className="space-y-6">

                <h2 className="font-bold text-xl text-slate-800">
                    {isSingleTraining
                        ? "Attached Media Files"
                        : "Course Modules"}
                </h2>

                {modules.map((mod, mIdx) => (
                    <div
                        key={mIdx}
                        className="p-6 border-2 border-slate-200 rounded-2xl bg-slate-50 shadow-sm relative space-y-5"
                    >
                        {/* MODULE HEADER */}

                        {!isSingleTraining && (
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-2 border-slate-200 pb-4">

                                <div className="flex-1 w-full">

                                    <label className="block text-xs font-bold text-blue-600 uppercase tracking-wider mb-1">
                                        Module {mIdx + 1} Name
                                    </label>

                                    <input
                                        className="border border-slate-300 p-2.5 w-full md:w-2/3 rounded-lg font-bold text-slate-900 outline-none focus:ring-2 focus:ring-blue-500"
                                        value={mod.moduleTitle}
                                        onChange={e =>
                                            handleModuleTitleChange(
                                                mIdx,
                                                e.target.value
                                            )
                                        }
                                        required
                                    />
                                </div>

                                {modules.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            removeModule(mIdx)
                                        }
                                        className="text-red-500 hover:bg-red-50 px-3 py-2 rounded-lg font-bold text-sm transition-colors border border-red-200 bg-white"
                                    >
                                        🗑️ Delete Module
                                    </button>
                                )}
                            </div>
                        )}

                        {/* SLOTS INSIDE THE MODULE */}

                        <div className="space-y-4">

                            {mod.slots.map((slot, sIdx) => {

                                const isNew = !slot.id;

                                const fileKey = `${mIdx}-${sIdx}`;

                                const hasPendingFile =
                                    !!selectedFiles[fileKey];

                                const uploadStatus =
                                    uploadStatuses[fileKey];

                                return (
                                    <div
                                        key={slot.id || sIdx}
                                        className="p-5 rounded-xl border border-slate-200 bg-white relative flex flex-col gap-4 shadow-sm"
                                    >
                                        <div className="flex justify-between items-center pb-2 border-b border-slate-100">

                                            <div className="flex items-center gap-3">

                                                <span
                                                    className={`${
                                                        isNew
                                                            ? 'bg-blue-100 text-blue-700'
                                                            : 'bg-slate-100 text-slate-600'
                                                    } font-bold px-3 py-1 rounded-md text-xs uppercase tracking-wider`}
                                                >
                                                    {isSingleTraining
                                                        ? "File"
                                                        : `File ${sIdx + 1}`}

                                                    {isNew && " (Unsaved)"}
                                                </span>

                                                {/* SHOW IF A PHYSICAL FILE IS ATTACHED ON THE SERVER */}

                                                {slot.media_id && (
                                                    <span className="text-xs font-bold text-emerald-600 bg-emerald-50 border border-emerald-200 px-2 py-1 rounded">
                                                        ✅ Server File Attached
                                                    </span>
                                                )}
                                            </div>

                                            <div className="flex items-center gap-3">

                                                {/* DELETE PHYSICAL FILE BUTTON */}

                                                {slot.media_id && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            removeServerMediaFile(
                                                                mIdx,
                                                                sIdx
                                                            )
                                                        }
                                                        className="text-red-500 hover:underline font-bold px-2 text-xs transition-colors"
                                                    >
                                                        Delete Server File
                                                    </button>
                                                )}

                                                {/* DELETE ENTIRE SLOT BUTTON */}

                                                {mod.slots.length > 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            removeSlotFromModule(
                                                                mIdx,
                                                                sIdx
                                                            )
                                                        }
                                                        className="text-slate-400 hover:text-red-500 font-bold px-2 text-sm transition-colors border-l border-slate-300 pl-4"
                                                    >
                                                        ✕ Remove Slot
                                                    </button>
                                                )}
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                                            <div>
                                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">
                                                    File Title
                                                </label>

                                                <input
                                                    className="border border-slate-300 p-2.5 w-full rounded-lg text-sm outline-none focus:border-blue-500"
                                                    value={slot.uiTitle}
                                                    onChange={e =>
                                                        handleSlotChange(
                                                            mIdx,
                                                            sIdx,
                                                            'uiTitle',
                                                            e.target.value
                                                        )
                                                    }
                                                    placeholder="e.g. Intro Video"
                                                    required
                                                />
                                            </div>

                                            <div>
                                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">
                                                    Content Type
                                                </label>

                                                <select
                                                    className="border border-slate-300 p-2.5 w-full rounded-lg bg-slate-50 text-sm outline-none focus:border-blue-500"
                                                    value={slot.content_type}
                                                    onChange={e =>
                                                        handleSlotChange(
                                                            mIdx,
                                                            sIdx,
                                                            'content_type',
                                                            e.target.value
                                                        )
                                                    }
                                                >
                                                    <option value="video_file">
                                                        🎬 Video File
                                                    </option>

                                                    <option value="document">
                                                        📄 Doc/PDF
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

                                        <div>
                                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">
                                                File Description
                                            </label>

                                            <textarea
                                                className="border border-slate-300 p-2.5 w-full rounded-lg text-sm outline-none focus:border-blue-500"
                                                value={
                                                    slot.content_description
                                                }
                                                onChange={e =>
                                                    handleSlotChange(
                                                        mIdx,
                                                        sIdx,
                                                        'content_description',
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="Briefly describe what this specific file contains..."
                                                rows={2}
                                                required
                                            />
                                        </div>

                                        {/* FILE UPLOAD OR YOUTUBE URL */}

                                        {slot.content_type === 'youtube' ? (
                                            <div>

                                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">
                                                    YouTube Link
                                                </label>

                                                <div className="relative">

                                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                                                        🔗
                                                    </span>

                                                    <input
                                                        type="url"
                                                        placeholder="https://youtu.be/..."
                                                        className="border border-slate-300 p-2.5 pl-9 w-full rounded-lg text-sm outline-none focus:border-blue-500"
                                                        value={
                                                            slot.youtube_url || ''
                                                        }
                                                        onChange={e =>
                                                            handleSlotChange(
                                                                mIdx,
                                                                sIdx,
                                                                'youtube_url',
                                                                e.target.value
                                                            )
                                                        }
                                                        required
                                                    />
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="pt-2 border-t border-slate-100">

                                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">
                                                    {slot.media_id
                                                        ? "Replace Server File"
                                                        : "Select Physical File"}
                                                </label>

                                                <div className="flex flex-col sm:flex-row gap-3 items-start">

                                                    <input
                                                        type="file"
                                                        onChange={e =>
                                                            handleFileChange(
                                                                mIdx,
                                                                sIdx,
                                                                e.target.files?.[0] || null
                                                            )
                                                        }
                                                        className="flex-1 w-full text-sm text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer border border-slate-300 rounded-lg p-1 bg-slate-50"
                                                    />
                                                </div>

                                                {/* WARNING FOR NEW SLOTS */}

                                                {isNew && hasPendingFile && (
                                                    <p className="text-xs font-bold text-amber-600 mt-2">
                                                        * This file will upload automatically when you click "Save Changes & Upload" below.
                                                    </p>
                                                )}

                                                {uploadStatus === 'error' && (
                                                    <p className="text-xs font-bold text-red-600 mt-2">
                                                        ❌ Upload failed. Please try again.
                                                    </p>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        <button
                            type="button"
                            onClick={() =>
                                addSlotToModule(mIdx)
                            }
                            className="w-full py-3 border-2 border-dashed border-blue-300 text-blue-600 font-bold rounded-xl hover:bg-blue-50 transition-colors mt-2 text-sm"
                        >
                            + Add another file to {
                                mod.moduleTitle ||
                                `Module ${mIdx + 1}`
                            }
                        </button>
                    </div>
                ))}

                {!isSingleTraining && (
                    <button
                        type="button"
                        onClick={addModule}
                        className="w-full py-4 border-2 border-dashed border-slate-400 text-slate-700 font-bold text-lg rounded-2xl hover:bg-slate-100 transition-colors shadow-sm"
                    >
                        ➕ Add New Module
                    </button>
                )}
            </div>

            <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-slate-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-50 flex justify-center">

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full max-w-4xl bg-slate-900 text-white font-bold py-4 rounded-xl disabled:opacity-50 hover:bg-black transition-all shadow-lg flex justify-center items-center gap-2 text-lg tracking-wide"
                >
                    {isSubmitting ? (
                        <span className="animate-pulse">
                            ⏳ Saving Course & Remaining Files...
                        </span>
                    ) : (
                        "💾 Save Changes & Upload"
                    )}
                </button>
            </div>
        </form>
    );
};

export default EditCourseForm;