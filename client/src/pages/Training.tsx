import { useState, useMemo, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
    eModuleCatalogueApi
} from "@/features/scorm/catalogue/eModuleCatalogueApi";

import type {
    EModuleCatalogueItem
} from "@/features/scorm/catalogue/eModuleCatalogue.types";
import {
    fetchAllCourses,
    deleteCourse,
} from '../features/training/api';
import DownloadEModule
    from "@/features/scorm/catalogue/DownloadEModule";

import {
    eModulePermissions,
    getStoredScormRole,
    isAuthor
} from "@/features/scorm/catalogue/eModulePermissions";

import {
    errorText
} from "@/features/scorm/builder/shared/components/ErrorMessage";
import { CourseSummary } from '../features/training/types';
import { SHIP_TYPES, SHIP_RANKS, COURSE_DEPARTMENTS } from '../features/training/constants';
import { ConfirmDeleteModal } from '@/components/layout/ConfirmDeleteModal';
import { ManageRanksModal } from '@/features/training/helper/ManageRanksModal';
import AssignCourseModal from '../features/training/helper/AssignCourseModal';
import TrainingCategoryScroll from '@/features/training/helper/TrainingCategoryScroll';

// --- Helper to decode backend HTML ---
const decodeHTML = (html: string) => {
    const txt = document.createElement("textarea");
    txt.innerHTML = html;
    return txt.value;
};

// --- TYPES & INTERFACES ---
type ViewMode = 'grid' | 'list';

interface DisplayItem {
    id: string | number;

    type: "Meeting" | "Training" | "Course" | "E-Module";

    title: string;
    series: string;
    department: string;
    description: string;

    scheduled_at?: string | null;
    status?: string;

    ranks?: string[];
    ship_types?: string[];

    can_start?: boolean;
    can_edit?: boolean;
    can_download?: boolean;
    can_delete?: boolean;
}

interface GroupedData {
    departmentName: string;
    items: DisplayItem[];
}

// Helper to consistently format department names without destroying uppercase acronyms
const formatDeptName = (dept?: string | null) => {
    if (!dept) return "General";

    // Convert to string and trim spaces (DO NOT use .toLowerCase() here to preserve acronyms like RISQ)
    let rawDept = String(dept).trim();

    // Remove the word "department" if the backend accidentally includes it
    rawDept = rawDept.replace(/\b[Dd]epartments?\b/g, '').trim();

    if (!rawDept) return "General";

    // Capitalize the FIRST letter, but leave the rest of the string exactly as the backend sent it
    return rawDept.charAt(0).toUpperCase() + rawDept.slice(1);
};

// Preserve E-module department labels, including custom values and All Departments.
const formatEModuleDeptName = (dept?: string | null) =>
    dept?.trim().toLowerCase() === "all departments"
        ? "All Departments"
        : formatDeptName(dept);

const Training = () => {
    const navigate = useNavigate();
    const isSuperAdmin = localStorage.getItem('role') === 'super_admin';
    const scormRole = getStoredScormRole();

    const launchLock = useRef(false);

    const [startingCourseId, setStartingCourseId] =
        useState<string | null>(null);

    const [launchError, setLaunchError] =
        useState<{
            courseId: string;
            message: string;
        } | null>(null);
    // --- STATE ---
    const [searchParams, setSearchParams] = useSearchParams();
    const activeTabs = searchParams.get("tab") === "e-modules" ? "E-Modules" : "Courses";
    const isEModuleTab = activeTabs === "E-Modules";
    const [viewMode, setViewMode] = useState<ViewMode>('grid');

    // Filters
    const [selectedDepartment, setSelectedDepartment] = useState<string>("All");
    const [selectedRank, setSelectedRank] = useState<string>("All");
    const [selectedShipType, setSelectedShipType] = useState<string>("All");
    const [searchQuery, setSearchQuery] = useState<string>("");
    const [activeCategory, setActiveCategory] = useState<string>("All");

    // API Data States
    const [apiCoursesData, setApiCoursesData] =
    useState<CourseSummary[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [apiEModulesData, setApiEModulesData] =
    useState<EModuleCatalogueItem[]>([]);
    const [isEModulesLoading, setIsEModulesLoading] = useState(false);
    const [eModuleError, setEModuleError] = useState<string | null>(null);

    // Delete modal state
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [itemToDelete, setItemToDelete] = useState<{ id: string | number, type: string, title: string } | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [refreshKey, setRefreshKey] = useState<number>(0);

    // Rank management modal state
    const [isRankModalOpen, setIsRankModalOpen] = useState(false);
    const [itemToUpdateRanks, setItemToUpdateRanks] = useState<{ id: string | number, currentRanks: string[], title: string } | null>(null);

    // Assign to ships modal state
    const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
    const [courseToAssign, setCourseToAssign] = useState<number | null>(null);
    const [expandedCardId, setExpandedCardId] = useState<string | number | null>(null);

    // Pagination states
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [jumpPageInput, setJumpPageInput] = useState<string>("");
    const PAGE_LIMIT = 25;

    const currentUserId = useMemo(() => {
        try {
            const token = localStorage.getItem('token');
            if (!token) return null;
            const base64Url = token.split('.')[1];
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function (c) {
                return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
            }).join(''));
            const decoded = JSON.parse(jsonPayload);
            return decoded.user_id;
        } catch (error) {
            console.error("Failed to decode token", error);
            return null;
        }
    }, []);

    // --- E-MODULE DIRECT START ---
    const startEModule = async (item: DisplayItem) => {
        if (item.type !== "E-Module" || !item.can_start || launchLock.current) return;

        const courseId = String(item.id);
        launchLock.current = true;
        setStartingCourseId(courseId);
        setLaunchError(null);

        try {
            // Reuse an active assignment; create a new one for a completed retake.
            const enrollment = await eModuleCatalogueApi.enroll(courseId, true);
            navigate(`/training/e-modules/learn/${encodeURIComponent(enrollment.assignment_id)}`);
        } catch (error) {
            setLaunchError({ courseId, message: errorText(error) });
        } finally {
            launchLock.current = false;
            setStartingCourseId(null);
        }
    };

    // --- DELETE HANDLERS ---
    const promptDelete = (id: string | number, type: string, title: string, e: React.MouseEvent) => {
        e.stopPropagation();
        setItemToDelete({ id, type, title });
        setIsDeleteModalOpen(true);
    };

    const executeDelete = async () => {
        if (!itemToDelete) return;
        setIsDeleting(true);
        try {
            if (itemToDelete.type === "E-Module") {
                // The existing backend performs authorized soft deletion.
                await eModuleCatalogueApi.delete(String(itemToDelete.id));
                setCurrentPage(1);
                setLaunchError(null);
            } else if (itemToDelete.type === "Course" || itemToDelete.type === "Training") {
                await deleteCourse(String(itemToDelete.id));
            }
            setRefreshKey(prev => prev + 1);
        } catch (error) {
            console.error(`Failed to delete ${itemToDelete.type}:`, error);
            alert(`Failed to delete the ${itemToDelete.type.toLowerCase()}.`);
        } finally {
            setIsDeleting(false);
            setIsDeleteModalOpen(false);
            setItemToDelete(null);
        }
    };

    const openRankManager = (id: string | number, title: string, currentRanks: string[], e: React.MouseEvent) => {
        e.stopPropagation();
        setItemToUpdateRanks({ id, title, currentRanks });
        setIsRankModalOpen(true);
    }

    const openAssignModal = (id: string | number, e: React.MouseEvent) => {
        e.stopPropagation();
        setCourseToAssign(Number(id));
        setIsAssignModalOpen(true);
    };

    // --- TABS DEFINITION ---
    const filters = [
        { name: "Courses", icon: "📖" },
        { name: "Meetings", icon: "📅" },
        { name: "E-Modules", icon: "💻" }
    ];

    // --- DATA FETCHING ---
    useEffect(() => {
        const loadData = async () => {
            if (!currentUserId) return;
            setIsLoading(true);
            try {
                const cRes = await fetchAllCourses();
                const currentCoursesArray = cRes.courses || [];
                setApiCoursesData(currentCoursesArray);
            } catch (error) {
                console.error("Failed to load dashboard data:", error);
            } finally {
                setIsLoading(false);
            }
        };

        loadData();
    }, [currentUserId, currentPage, refreshKey]);

    // Fetch the authorized SCORM catalogue only when the E-Modules tab is active.
    useEffect(() => {
        if (!isEModuleTab) return;
        if (!currentUserId) {
            setApiEModulesData([]);
            setIsEModulesLoading(false);
            setEModuleError("Please sign in to load E-Modules.");
            return;
        }

        const controller = new AbortController();
        const loadEModules = async () => {
            setIsEModulesLoading(true);
            setEModuleError(null);
            setApiEModulesData([]);
            try {
                const courses = await eModuleCatalogueApi.listAllAvailable(controller.signal);
                if (!controller.signal.aborted) setApiEModulesData(courses);
            } catch (error) {
                if (!controller.signal.aborted) {
                    console.error("Failed to load E-Modules:", error);
                    setEModuleError("Unable to load E-Modules. Check your connection and permissions.");
                }
            } finally {
                if (!controller.signal.aborted) setIsEModulesLoading(false);
            }
        };
        void loadEModules();
        return () => controller.abort();
    }, [isEModuleTab, currentUserId, refreshKey]);

    // Reset pagination when filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [activeTabs, selectedDepartment, selectedRank, selectedShipType, searchQuery, activeCategory]);

    const { displayData, availableDepartments, availableRanks, availableShipTypes, totalFilteredItems } = useMemo(() => {

        // ---  Safely parse content_mode so we don't miss "Cargo" courses with null/empty values ---
        const formattedTrainings: DisplayItem[] = apiCoursesData
            .filter(c => {
                const mode = c.content_mode ? String(c.content_mode).trim().toLowerCase() : '';
                return mode === 'single_training';
            })
            .map(t => ({
                id: t.id,
                type: "Training",
                title: t.title,
                series: t.predefined_course_title || "Standalone Training",
                department: formatDeptName(t.department),
                description: t.description,
                status: t.status,
                ranks: t.ranks || [],
                ship_types: t.ship_types || []
            }));

        const formattedCourses: DisplayItem[] = apiCoursesData
            .filter(c => {
                const mode = c.content_mode ? String(c.content_mode).trim().toLowerCase() : '';
                // Include explicit "course" as well as items that have no mode defined
                return mode === 'course' || mode === '';
            })
            .map(c => ({
                id: c.id,
                type: "Course",
                title: c.title,
                series: c.predefined_course_title || "Standalone Course",
                department: formatDeptName(c.department),
                description: c.description,
                status: c.status,
                ranks: c.ranks || [],
                ship_types: c.ship_types || []
            }));

        // Choose the data source BEFORE applying the common filters.
        const formattedEModules: DisplayItem[] =
            apiEModulesData.map(course => {
                const permissions = eModulePermissions(scormRole, course);

                return {
                    id: course.course_id,
                    type: "E-Module",
                    title: course.title,
                    series: course.category || "General",
                    department: formatEModuleDeptName(course.category),
                    description: course.description || "",
                    ranks: course.target_audience ?? [],
                    ship_types: course.ship_types ?? [],
                    can_start: permissions.start,
                    can_edit: permissions.edit,
                    can_download: permissions.download,
                    can_delete: permissions.delete
                };
            });

        const combinedItems: DisplayItem[] = isEModuleTab
            ? formattedEModules
            : [...formattedTrainings, ...formattedCourses];

        //  Search Query Filter
        let searchedItems = combinedItems;
        if (searchQuery.trim() !== "") {
            const lowerQuery = searchQuery.toLowerCase();
            searchedItems = combinedItems.filter(item =>
                (item.title && item.title.toLocaleLowerCase().includes(lowerQuery))
            );
        }

        // --- Generate Dynamic + Static Department Dropdown ---
        const uniqueDepts = new Set<string>([...COURSE_DEPARTMENTS]);
        searchedItems.forEach(item => {
            if (item.department && item.department.trim() !== '' && item.department.toLowerCase() !== 'all') {
                uniqueDepts.add(item.type === "E-Module" ? item.department : formatDeptName(item.department));
            }
        });
        const departmentsList = ["All", ...Array.from(uniqueDepts).sort()];

        const ranksList = ["All", ...SHIP_RANKS];
        const shipsList = ["All", ...SHIP_TYPES];

        let filteredItems = searchedItems;

        //  Dropdown Filters
        if (selectedDepartment !== "All") {
            filteredItems = filteredItems.filter(item =>
                item.department && item.department.toLowerCase() === selectedDepartment.toLowerCase()
            );
        }
        if (selectedRank !== "All") {
            filteredItems = filteredItems.filter(item => item.ranks && item.ranks.includes(selectedRank));
        }
        if (selectedShipType !== "All") {
            filteredItems = filteredItems.filter(item => item.ship_types && item.ship_types.includes(selectedShipType));
        }

        // ---  Category Side Scroll Filter ---
        if (activeCategory !== "All") {
            const lowerCategory = activeCategory.trim().toLowerCase();
            filteredItems = filteredItems.filter(item =>
                (item.series && item.series.trim().toLowerCase() === lowerCategory) ||
                (item.department && item.department.trim().toLowerCase() === lowerCategory)
            );
        }

        const trueFilteredCount = filteredItems.length;

        // Pagination slice
        const startIndex = (currentPage - 1) * PAGE_LIMIT;
        const endIndex = startIndex + PAGE_LIMIT;
        const paginatedItems = filteredItems.slice(startIndex, endIndex);

        // Group by Department
        const grouped = paginatedItems.reduce<Record<string, DisplayItem[]>>((acc, item) => {
            const deptName = item.type === "E-Module" ? item.department : formatDeptName(item.department);
            if (!acc[deptName]) acc[deptName] = [];
            acc[deptName].push(item);
            return acc;
        }, {});

        const finalDisplayData = Object.keys(grouped).map(dept => ({
            departmentName: dept,
            items: grouped[dept]
        })).filter(group => group.items.length > 0) as GroupedData[];

        return {
            displayData: finalDisplayData,
            availableDepartments: departmentsList,
            availableRanks: ranksList,
            availableShipTypes: shipsList,
            totalFilteredItems: trueFilteredCount
        };
    }, [apiCoursesData, apiEModulesData, isEModuleTab, selectedDepartment, selectedRank, selectedShipType, currentPage, searchQuery, activeCategory, scormRole]);

    // Only the E-module category strip is dynamic; keep the Courses strip unchanged.
    const eModuleCategories = useMemo(() => [
        "All",
        ...Array.from(new Set(apiEModulesData.map(course => formatEModuleDeptName(course.category))))
            .filter(department => department.toLowerCase() !== "all")
            .sort()
    ], [apiEModulesData]);

    const actualTotalItems = totalFilteredItems;

    const totalPages = Math.ceil(actualTotalItems / PAGE_LIMIT);
    const startItemIndex = actualTotalItems === 0 ? 0 : ((currentPage - 1) * PAGE_LIMIT) + 1;
    const endItemIndex = Math.min(currentPage * PAGE_LIMIT, actualTotalItems);

    const getVisiblePages = () => {
        const pages: number[] = [];
        const maxPages = 5;
        if (totalPages <= maxPages) {
            for (let i = 1; i <= totalPages; i++) pages.push(i);
        } else {
            let start = Math.max(1, currentPage - 2);
            let end = Math.min(totalPages, start + maxPages - 1);
            if (end - start < maxPages - 1) {
                start = Math.max(1, end - maxPages + 1);
            }
            for (let i = start; i <= end; i++) pages.push(i);
        }
        return pages;
    };

    const handleJumpPage = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            const page = parseInt(jumpPageInput, 10);
            if (!isNaN(page) && page >= 1 && page <= totalPages) {
                setCurrentPage(page);
                setJumpPageInput("");
            } else {
                setJumpPageInput("");
            }
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 p-6 md:p-8">
            <div className="max-w-7xl mx-auto space-y-6">

                {/** Header Section */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                        Training management
                    </h1>
                    <div className="flex items-center gap-3">
                        {isEModuleTab ? (
                            <>
                                {/* <button type="button"
                                    onClick={() => navigate('/training/e-modules')}
                                    className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 px-5 py-2.5 rounded-lg text-sm font-semibold shadow-sm transition-colors flex items-center gap-2">
                                    My SCORM Trainings
                                </button> */}
                                {isAuthor(scormRole) && (
                                    <button type="button"
                                        onClick={() => navigate('/training/e-modules/create')}
                                        className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 px-5 py-2.5 rounded-lg text-sm font-semibold shadow-sm transition-colors flex items-center gap-2">
                                        <span className="text-base">💻</span>
                                        Create E-Module
                                    </button>
                                )}
                            </>
                        ) : (
                            <button onClick={() => navigate('/training/createTraining')}
                                className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 px-5 py-2.5 rounded-lg text-sm font-semibold shadow-sm transition-colors flex items-center gap-2">
                                <span className="text-base">📚</span>
                                Create Training / Course
                            </button>
                        )}
                    </div>
                </div>

                {/** --- NAVIGATION & FILTERS SECTION --- */}
                <div className="flex flex-col gap-4 pt-2">

                    {/*  Main Navigation Tabs */}
                    {/* Main Navigation Tabs */}
                    <div className="flex flex-wrap gap-3">
                        {filters.map((tab) => (
                            <button
                                key={tab.name}
                                type="button"
                                onClick={() => {

                                    if (tab.name === "Meetings") {
                                        navigate("/training/calendar");

                                    } else {
                                        const next = new URLSearchParams(searchParams);
                                        if (tab.name === "E-Modules") next.set("tab", "e-modules");
                                        else next.delete("tab");
                                        setSearchParams(next);
                                        setCurrentPage(1);
                                        setExpandedCardId(null);
                                        setJumpPageInput("");
                                        // Preserve the current search text; reset tab-specific selections.
                                        setSelectedDepartment("All");
                                        setSelectedRank("All");
                                        setSelectedShipType("All");
                                        setActiveCategory("All");
                                    }
                                }}
                                className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 border ${activeTabs === tab.name
                                    ? "bg-blue-600 text-white border-blue-600 shadow-md"
                                    : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:border-slate-300 shadow-sm"
                                    }`}
                            >
                                <span
                                    className={
                                        activeTabs === tab.name
                                            ? "opacity-100"
                                            : "opacity-70 text-base"
                                    }
                                >
                                    {tab.icon}
                                </span>

                                {tab.name}
                            </button>
                        ))}
                    </div>

                    {/*  Content Filters Toolbar (Search & Dropdowns) */}
                    <div className='flex flex-col sm:flex-row flex-wrap items-center gap-3 bg-white/60 p-3 rounded-xl border border-slate-200 shadow-sm backdrop-blur-sm'>

                        {/** Search bar */}
                        <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-sm w-full sm:w-64 shrink-0">
                            <svg className="w-4 h-4 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                            <input
                                type="text"
                                placeholder={isEModuleTab ? "Search E-Modules..." : "Search Courses / training..."}
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="bg-transparent text-sm font-medium text-slate-700 outline-none w-full placeholder:text-slate-400 placeholder:font-normal py-1"
                            />
                            {searchQuery && (
                                <button onClick={() => setSearchQuery("")} className="text-slate-400 hover:text-slate-600 shrink-0">
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                                </button>
                            )}
                        </div>

                        {/** Department Dropdown */}
                        <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-sm shrink-0 w-full sm:w-auto">
                            <span className="text-sm font-semibold text-slate-500">Dept:</span>
                            <select
                                value={selectedDepartment}
                                onChange={(e) => setSelectedDepartment(e.target.value)}
                                className="bg-transparent text-sm font-bold text-slate-700 outline-none cursor-pointer py-1 w-full sm:w-auto"
                            >
                                {availableDepartments.map(dept => (
                                    <option key={dept} value={dept}>{dept}</option>
                                ))}
                            </select>
                        </div>

                        {/** Rank Dropdown */}
                        <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-sm shrink-0 w-full sm:w-auto">
                            <span className="text-sm font-semibold text-slate-500">Rank:</span>
                            <select
                                value={selectedRank}
                                onChange={(e) => setSelectedRank(e.target.value)}
                                className="bg-transparent text-sm font-bold text-slate-700 outline-none cursor-pointer py-1 sm:max-w-[120px] truncate w-full sm:w-auto"
                            >
                                {availableRanks.map(rank => (
                                    <option key={rank} value={rank}>{rank}</option>
                                ))}
                            </select>
                        </div>

                        {/** Ship Type Dropdown */}
                        <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-sm shrink-0 w-full sm:w-auto">
                            <span className="text-sm font-semibold text-slate-500">Ship:</span>
                            <select
                                value={selectedShipType}
                                onChange={(e) => setSelectedShipType(e.target.value)}
                                className="bg-transparent text-sm font-bold text-slate-700 outline-none cursor-pointer py-1 sm:max-w-[120px] truncate w-full sm:w-auto"
                            >
                                {availableShipTypes.map(ship => (
                                    <option key={ship} value={ship}>{ship}</option>
                                ))}
                            </select>
                        </div>

                        {/* Grid/List View Toggle */}
                        <div className="sm:ml-auto flex items-center bg-white p-1 rounded-lg border border-slate-200 shadow-sm shrink-0 w-full sm:w-auto justify-center sm:justify-start mt-2 sm:mt-0">
                            <button
                                onClick={() => setViewMode('grid')}
                                className={`p-1.5 rounded transition-colors ${viewMode === 'grid' ? 'bg-blue-50 text-blue-600' : 'text-slate-400 hover:text-slate-700 hover:bg-slate-50'}`}
                                title="Grid View"
                            >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
                            </button>
                            <button
                                onClick={() => setViewMode('list')}
                                className={`p-1.5 rounded transition-colors ${viewMode === 'list' ? 'bg-blue-50 text-blue-600' : 'text-slate-400 hover:text-slate-700 hover:bg-slate-50'}`}
                                title="List View"
                            >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
                            </button>
                        </div>
                    </div>
                </div>

                {/** --- SHARED TRAINING CATEGORY SIDE SCROLL --- */}
                {isEModuleTab ? (
                    <div className="flex gap-2 overflow-x-auto pb-2" aria-label="E-module departments">
                        {eModuleCategories.map(category => (
                            <button
                                key={category}
                                type="button"
                                onClick={() => setActiveCategory(category)}
                                aria-pressed={activeCategory === category}
                                className={`shrink-0 px-4 py-2 rounded-full border text-sm font-semibold transition-colors ${activeCategory === category
                                    ? "bg-blue-600 text-white border-blue-600"
                                    : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                                }`}
                            >
                                {category}
                            </button>
                        ))}
                    </div>
                ) : (
                    <TrainingCategoryScroll
                        activeCategory={activeCategory}
                        onCategoryChange={setActiveCategory}
                    />
                )}

                {/** Main Content Area */}
                {(isEModuleTab ? isEModulesLoading : isLoading) ? (
                    <div className="text-center py-20">
                        <div className="animate-spin rounded-full h-8 w-8 border-2 border-slate-200 border-t-blue-600 mx-auto" />
                        <p className="text-sm font-medium text-slate-500 mt-4">Loading data...</p>
                    </div>
                ) : isEModuleTab && eModuleError ? (
                    <div className="text-center py-16 bg-white rounded-xl border border-red-200">
                        <p className="text-red-600 font-semibold">{eModuleError}</p>
                        <button type="button" onClick={() => setRefreshKey(prev => prev + 1)}
                            className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg">Retry</button>
                    </div>
                ) : displayData.length > 0 ? (
                    <div className='space-y-6'>
                        {displayData.map((group, groupIdx) => (
                            <div key={groupIdx} className="space-y-4 pt-4">

                                {/** Department Header */}
                                <div className="flex items-center gap-3 border-b border-slate-200 pb-2">
                                    <h2 className="text-xl font-bold text-slate-900">{isEModuleTab ? group.departmentName : group.departmentName.replace(/departments?/i, '').trim()}</h2>
                                    <span className="text-sm font-medium text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full">
                                        ({group.items.length} items)
                                    </span>
                                </div>

                                {/** --- DYNAMIC CARD CONTAINER --- */}
                                <div className={viewMode === 'grid' ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" : "flex flex-col gap-4"}>
                                    {group.items.map((item, index) => (
                                        <div
                                            key={`${item.id}-${index}`}
                                            onClick={() => {
                                                if (item.type === "Course") navigate(`/training/view/${item.id}`);
                                            }}
                                            className={`bg-white rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition-all relative group flex flex-col
                                                ${item.type === "Course" ? "cursor-pointer hover:border-blue-300" : ""}
                                                ${viewMode === 'grid' ? "p-5" : "p-4 sm:p-5 md:flex-row md:items-stretch gap-4 md:gap-6"}
                                            `}
                                        >
                                            {/** Absolute Action Buttons (For Grid Mode & Hover) **/}
                                            <div className="absolute top-4 right-4 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                {(item.type === "Course" || item.type === "Training") && (
                                                    <>
                                                        <button
                                                            onClick={(e) => openAssignModal(item.id, e)}
                                                            className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded flex items-center gap-1 hover:bg-emerald-100 transition-colors"
                                                            title="Assign to Ships"
                                                        >
                                                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                                            </svg>
                                                        </button>
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                navigate(`/training/edit/${item.id}`);
                                                            }}
                                                            className="text-xs font-semibold text-blue-600 bg-blue-50 px-3 py-1.5 rounded flex items-center gap-1 hover:bg-blue-100 transition-colors"
                                                        >
                                                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                                                        </button>
                                                        {isSuperAdmin && (
                                                            <button
                                                                onClick={(e) => promptDelete(item.id, item.type, item.title, e)}
                                                                className="text-xs font-semibold text-red-600 bg-red-50 px-3 py-1.5 rounded flex items-center gap-1 hover:bg-red-100 transition-colors"
                                                                title={`Delete ${item.type}`}
                                                            >
                                                                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                                            </button>
                                                        )}
                                                    </>
                                                )}
                                            </div>

                                            {item.type === "E-Module" && (item.can_edit || item.can_download || item.can_delete) && (
                                                <div className="flex flex-wrap items-center justify-end gap-2 mb-3"
                                                    onClick={e => e.stopPropagation()}>
                                                    {item.can_edit && (
                                                        <button type="button"
                                                            onClick={() => navigate(`/training/e-modules/${item.id}/edit`)}
                                                            className="text-xs font-semibold text-blue-600 bg-blue-50 px-3 py-1.5 rounded hover:bg-blue-100 transition-colors"
                                                            title="Edit E-Module">Edit</button>
                                                    )}
                                                    {item.can_download && (
                                                        <DownloadEModule courseId={String(item.id)} />
                                                    )}
                                                    {item.can_delete && (
                                                        <button type="button"
                                                            onClick={e => promptDelete(item.id, item.type, item.title, e)}
                                                            className="text-xs font-semibold text-red-600 bg-red-50 px-3 py-1.5 rounded hover:bg-red-100 transition-colors"
                                                            title="Delete E-Module">Delete</button>
                                                    )}
                                                </div>
                                            )}

                                            {/** Card Header (Title & Date) **/}
                                            <div className={`flex flex-col gap-1 min-w-0 ${viewMode === 'list' ? "md:w-1/3 shrink-0 pr-24 md:pr-4" : "mb-4 pr-24"}`}>
                                                <div className="flex items-center gap-3 min-w-0">
                                                    <h3 className="text-lg font-bold text-slate-900 truncate" title={item.title}>
                                                        {item.title}
                                                    </h3>
                                                </div>
                                            </div>

                                            {/** Card Details (Series, Ranks, Dept, View Course) **/}
                                            <div className={`flex flex-col flex-1 min-w-0 ${viewMode === 'list' ? "md:w-2/3 md:pl-6 md:border-l md:border-slate-100" : ""}`}>

                                                <div className="space-y-3">
                                                    {/* --- Series --- */}
                                                    <div className="flex items-center gap-2 text-sm text-blue-600 font-medium">
                                                        <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477-4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
                                                        <span className="truncate">{item.series}</span>
                                                    </div>

                                                    {item.type === "E-Module" && (
                                                        <div className="text-sm text-slate-500">
                                                            Ships: {item.ship_types?.join(", ") || "Not specified"}
                                                        </div>
                                                    )}

                                                    {/* --- Ranks --- */}
                                                    {(item.ranks || item.type === "Course") && (
                                                        <div className="flex items-center gap-2 overflow-hidden mt-2">
                                                            <span className="text-xs text-slate-400 font-medium shrink-0">Ranks:</span>
                                                            <div className="flex gap-1.5 overflow-x-auto no-scrollbar items-center flex-1 pb-1 -mb-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                                                                {item.type === "Course" && (
                                                                    <button
                                                                        onClick={(e) => openRankManager(item.id, item.title, item.ranks || [], e)}
                                                                        className="text-[10px] bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-200 px-2 py-0.5 rounded-full font-semibold transition-colors flex items-center shrink-0 shadow-sm"
                                                                        title="Manage Ranks"
                                                                    >
                                                                        {item.ranks && item.ranks.length > 0 ? "✎ Edit" : "+ Add"}
                                                                    </button>
                                                                )}
                                                                {item.ranks && item.ranks.map(r => (
                                                                    <span key={r} className="text-[10px] bg-slate-100 text-slate-600 border border-slate-200 px-2 py-0.5 rounded-full whitespace-nowrap">
                                                                        {r}
                                                                    </span>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>

                                                {/* ---  Department + View Course Button --- */}
                                                <div className={`flex items-center justify-between mt-auto pt-4 ${viewMode === 'grid' ? "border-t border-slate-100 mt-4" : "mt-2 pt-2 border-t border-slate-100"}`}>
                                                    <span className="text-sm font-medium text-slate-600 truncate pr-2">{item.department}</span>

                                                    {(item.type === "Course" || item.type === "Training") && item.description && (
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                setExpandedCardId(expandedCardId === item.id ? null : item.id);
                                                            }}
                                                            className="px-3 py-1.5 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors shadow-sm shrink-0"
                                                        >
                                                            {expandedCardId === item.id ? "Close Details" : "View Course"}
                                                        </button>
                                                    )}
                                                </div>

                                                {item.type === "E-Module" && (
                                                    <div className="space-y-3 mt-3">
                                                        {item.description && (
                                                            <p className="text-sm text-slate-600">{item.description}</p>
                                                        )}
                                                        <button
                                                            type="button"
                                                            disabled={!item.can_start || startingCourseId !== null}
                                                            onClick={e => {
                                                                e.stopPropagation();
                                                                void startEModule(item);
                                                            }}
                                                            className="w-fit px-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                                        >
                                                            {startingCourseId === String(item.id) ? "Starting..." : "Start Training"}
                                                        </button>
                                                        {launchError?.courseId === String(item.id) && (
                                                            <p role="alert" className="text-sm text-red-700">{launchError.message}</p>
                                                        )}
                                                    </div>
                                                )}

                                                {/* --- Expanded Description & Start Button --- */}
                                                {(item.type === "Course" || item.type === "Training") && item.description ? (
                                                    expandedCardId === item.id && (
                                                        <div className="space-y-3 animate-in fade-in slide-in-from-top-2 pt-3 mt-2 border-t border-slate-100">
                                                            <div
                                                                className="text-sm text-slate-600 leading-relaxed max-h-32 overflow-y-auto [&>p]:inline [&>ul]:inline [&>li]:inline [&_strong]:font-bold [&_em]:italic [&_u]:underline"
                                                                dangerouslySetInnerHTML={{ __html: decodeHTML(item.description) }}
                                                            />
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    navigate(`/training/view/${item.id}`);
                                                                }}
                                                                className="w-fit px-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition-colors shadow-sm"
                                                            >
                                                                Start Course
                                                            </button>
                                                        </div>
                                                    )
                                                ) : (
                                                    item.type !== "E-Module" && item.description && (
                                                        <div
                                                            className="text-sm text-slate-600 line-clamp-2 mt-2 pt-2 border-t border-slate-100 [&>p]:inline [&>ul]:inline [&>li]:inline [&_strong]:font-bold [&_em]:italic [&_u]:underline"
                                                            dangerouslySetInnerHTML={{ __html: decodeHTML(item.description) }}
                                                        />
                                                    )
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}

                        {/** Pagination Footer UI */}
                        {actualTotalItems > PAGE_LIMIT && (
                            <div className="flex flex-col lg:flex-row items-center justify-between px-6 py-4 border-t border-slate-200 bg-white rounded-xl shadow-sm gap-4 mt-8">

                                {/* Results Counter */}
                                <div className="text-sm text-slate-600 text-center lg:text-left shrink-0">
                                    Showing <span className="font-bold text-slate-900">{startItemIndex}</span> to{' '}
                                    <span className="font-bold text-slate-900">{endItemIndex}</span> of{' '}
                                    <span className="font-bold text-slate-900">{actualTotalItems}</span> results
                                </div>

                                {/* Numbered Pagination Buttons */}
                                <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
                                    <button
                                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                        disabled={currentPage === 1}
                                        className="flex items-center justify-center h-8 w-8 sm:w-auto sm:px-3 bg-white border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm"
                                        title="Previous Page"
                                    >
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
                                        <span className="hidden sm:block ml-1">Prev</span>
                                    </button>

                                    {getVisiblePages().map(page => (
                                        <button
                                            key={page}
                                            onClick={() => setCurrentPage(page)}
                                            className={`h-8 w-8 flex items-center justify-center rounded-lg text-sm font-semibold transition-all shadow-sm ${currentPage === page
                                                ? 'bg-blue-600 text-white border-transparent'
                                                : 'bg-white border border-slate-300 text-slate-700 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200'
                                                }`}
                                        >
                                            {page}
                                        </button>
                                    ))}

                                    <button
                                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                        disabled={currentPage >= totalPages}
                                        className="flex items-center justify-center h-8 w-8 sm:w-auto sm:px-3 bg-white border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm"
                                        title="Next Page"
                                    >
                                        <span className="hidden sm:block mr-1">Next</span>
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
                                    </button>
                                </div>

                                {/* Jump to Page Input */}
                                <div className="flex items-center gap-2 shrink-0">
                                    <span className="text-sm font-medium text-slate-600">Go to:</span>
                                    <input
                                        type="number"
                                        min={1}
                                        max={totalPages}
                                        value={jumpPageInput}
                                        onChange={(e) => setJumpPageInput(e.target.value)}
                                        onKeyDown={handleJumpPage}
                                        placeholder={String(currentPage)}
                                        className="w-16 px-2 py-1.5 text-sm border border-slate-300 rounded-lg outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-center shadow-sm"
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                ) : (
                    // Empty State
                    <div className="text-center py-20 bg-white rounded-xl border border-dashed border-slate-300">
                        <span className="text-4xl opacity-50">📂</span>
                        <h3 className="text-lg font-semibold text-slate-700 mt-4">
                            No Data Found
                            {selectedDepartment !== "All" && ` in ${selectedDepartment}`}
                        </h3>
                        <p className="text-sm text-slate-500 mt-1">Try selecting a different filter or create a new item.</p>
                    </div>
                )}
            </div>

            {/* --- Render the Delete Modal --- */}
            <ConfirmDeleteModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={executeDelete}
                itemName={itemToDelete ? `${itemToDelete.type.toLowerCase()} "${itemToDelete.title}"` : "this item"}
                isDeleting={isDeleting}
            />

            <ManageRanksModal
                isOpen={isRankModalOpen}
                onClose={() => setIsRankModalOpen(false)}
                courseId={itemToUpdateRanks?.id}
                courseTitle={itemToUpdateRanks?.title}
                initialRanks={itemToUpdateRanks?.currentRanks || []}
                onSuccess={() => setRefreshKey(prev => prev + 1)} // Refresh list on success
            />

            {/* Render the Ship Assignment Modal */}
            {courseToAssign !== null && (
                <AssignCourseModal
                    isOpen={isAssignModalOpen}
                    onClose={() => {
                        setIsAssignModalOpen(false);
                        setCourseToAssign(null);
                    }}
                    courseId={courseToAssign}
                />
            )}
        </div>
    );
}


export default Training;