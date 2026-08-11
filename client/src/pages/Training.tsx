import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    fetchUserMeetingsHistory,
    fetchAllCourses,
    deleteCourse,
} from '../features/training/api';
import { CourseSummary } from '../features/training/types';
import { SHIP_TYPES, SHIP_RANKS } from '../features/training/constants';
import { ConfirmDeleteModal } from '@/components/layout/ConfirmDeleteModal';
import { ManageRanksModal } from '@/features/training/helper/ManageRanksModal';
import AssignCourseModal from '../features/training/helper/AssignCourseModal'

// --- Helper to decode backend HTML ---
const decodeHTML = (html: string) => {
    const txt = document.createElement("textarea");
    txt.innerHTML = html;
    return txt.value;
};

// --- TYPES & INTERFACES ---
type MeetingFilterType = 'all' | 'upcoming' | 'past';
type ViewMode = 'grid' | 'list';
interface ApiMeeting {
    id?: string | number;
    meeting_id?: string | number;
    title: string;
    course_title?: string | null;
    department?: string | null;
    description?: string | null;
    scheduled_at?: string | null;
}

interface DisplayItem {
    id: string | number;
    type: "Meeting" | "Training" | "Course";
    title: string;
    series: string;
    department: string;
    description: string;
    scheduled_at?: string | null;
    status?: string;
    ranks?: string[];
    ship_types?: string[];
}

interface GroupedData {
    departmentName: string;
    items: DisplayItem[];
}

// Helper to consistently format department names across the dropdown and groups
const formatDeptName = (dept?: string | null) => {
    let rawDept = dept ? String(dept).trim().toLowerCase() : "general";

    rawDept = rawDept.replace(/\bdepartments?\b/i, '').trim();

    return rawDept.charAt(0).toUpperCase() + rawDept.slice(1);
};
const Training = () => {
    const navigate = useNavigate();

    const isSuperAdmin = localStorage.getItem('role') === 'super_admin';
    // --- STATE ---
    const [activeTabs, setActiveTabs] = useState<string>("All Items");
    const [meetingFilter, setMeetingFilter] = useState<MeetingFilterType>('all');
    const [viewMode, setViewMode] = useState<ViewMode>('grid');

    // Added Rank and Ship Type states alongside Department
    const [selectedDepartment, setSelectedDepartment] = useState<string>("All");
    const [selectedRank, setSelectedRank] = useState<string>("All");
    const [selectedShipType, setSelectedShipType] = useState<string>("All");
    const [searchQuery, setSearchQuery] = useState<string>("");

    // API Data States
    const [apiMeetings, setApiMeetings] = useState<ApiMeeting[]>([]);
    const [apiCoursesData, setApiCoursesData] = useState<CourseSummary[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);

    //Delete modal state
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [itemToDelete, setItemToDelete] = useState<{ id: string | number, type: string, title: string } | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);


    // This state helps us forcefully re-fetch data after a successful deletion
    const [refreshKey, setRefreshKey] = useState<number>(0);

    //rank management modal state
    const [isRankModalOpen, setIsRankModalOpen] = useState(false);
    const [itemToUpdateRanks, setItemToUpdateRanks] = useState<{ id: string | number, currentRanks: string[], title: string } | null>(null);

    // Assign to ships modal state
    const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
    const [courseToAssign, setCourseToAssign] = useState<number | null>(null);

    const [expandedCardId, setExpandedCardId] = useState<string | number | null>(null);


    // Pagination states
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [totalItems, setTotalItems] = useState<number>(0);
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
    // --- DELETE HANDLERS ---
    const promptDelete = (id: string | number, type: string, title: string, e: React.MouseEvent) => {
        e.stopPropagation(); // Prevents the card's onClick from triggering
        setItemToDelete({ id, type, title });
        setIsDeleteModalOpen(true);
    };

    const executeDelete = async () => {
        if (!itemToDelete) return;
        setIsDeleting(true);
        try {
            // Now strictly only handles Course deletions
            if (itemToDelete.type === "Course") {
                await deleteCourse(String(itemToDelete.id));
            }

            // Increment refreshKey to trigger the useEffect and reload the data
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

    //add edit rank button
    const openRankManager = (id: string | number, title: string, currentRanks: string[], e: React.MouseEvent) => {
        e.stopPropagation();
        setItemToUpdateRanks({ id, title, currentRanks });
        setIsRankModalOpen(true);
    }

    // Assign to ships handler
    const openAssignModal = (id: string | number, e: React.MouseEvent) => {
        e.stopPropagation();
        setCourseToAssign(Number(id));
        setIsAssignModalOpen(true);
    };

    // --- FILTERS CONFIG ---
    const filters = [
        { name: "All Items", icon: "📚" },
        { name: "Meetings", icon: "📅" },
        // { name: "Training", icon: "🎯" },
        { name: "Courses", icon: "📖" }
    ];

    const meetingSubFilters: { label: string; value: MeetingFilterType }[] = [
        { label: "All Meetings", value: "all" },
        { label: "Upcoming", value: "upcoming" },
        { label: "Past", value: "past" }
    ];

    // Fetch Real Data
    useEffect(() => {
        const loadData = async () => {
            if (!currentUserId) return;

            setIsLoading(true);
            try {
                let currentMeetingTotal = 0;
                let currentMeetingsArray: ApiMeeting[] = [];
                let currentCoursesArray: CourseSummary[] = [];

                // Fetch MEETINGS
                if (activeTabs === "Meetings" || activeTabs === "All Items") {
                    const mRes = await fetchUserMeetingsHistory(currentUserId, {
                        type: meetingFilter,
                        page: activeTabs === "Meetings" ? currentPage : 1,
                        limit: activeTabs === "Meetings" ? PAGE_LIMIT : 1000 // Fetch all for mixed tab to allow frontend pagination
                    });
                    currentMeetingsArray = mRes.items || mRes || [];
                    currentMeetingTotal = mRes.total || currentMeetingsArray.length;
                    setApiMeetings(currentMeetingsArray);
                }

                // Fetch COURSES
                if (activeTabs === "Training" || activeTabs === "Courses" || activeTabs === "All Items") {
                    const cRes = await fetchAllCourses();
                    currentCoursesArray = cRes.courses || [];
                    setApiCoursesData(currentCoursesArray);
                }

                // SET TOTAL ITEMS SAFELY
                if (activeTabs === "Meetings") {
                    setTotalItems(currentMeetingTotal);
                } else if (activeTabs === "Training") {
                    setTotalItems(currentCoursesArray.filter(c => c.content_mode === 'single_training').length);
                } else if (activeTabs === "Courses") {
                    setTotalItems(currentCoursesArray.filter(c => c.content_mode === 'course').length);
                } else if (activeTabs === "All Items") {
                    setTotalItems(currentMeetingTotal + currentCoursesArray.length);
                }

            } catch (error) {
                console.error("Failed to load dashboard data:", error);
            } finally {
                setIsLoading(false);
            }
        };

        loadData();
    }, [activeTabs, meetingFilter, currentUserId, currentPage, refreshKey]);

    //  Reset pagination to page 1 whenever ANY filter changes
    useEffect(() => {
        setCurrentPage(1);
    }, [activeTabs, meetingFilter, selectedDepartment, selectedRank, selectedShipType, searchQuery]);

    // MEMO: Process, Format, Filter & Merge Data
    const { displayData, availableDepartments, availableRanks, availableShipTypes, totalFilteredItems } = useMemo(() => {
        const formattedMeetings: DisplayItem[] = (apiMeetings || []).map(m => ({
            id: m.id || m.meeting_id || Math.random().toString(),
            type: "Meeting",
            title: m.title || "Untitled Meeting",
            series: m.course_title || "General Meeting",
            department: formatDeptName(m.department),
            description: m.description || "",
            scheduled_at: m.scheduled_at
        }));

        const formattedTrainings: DisplayItem[] = apiCoursesData
            .filter(c => c.content_mode === 'single_training')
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
            .filter(c => c.content_mode === 'course')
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

        let combinedItems: DisplayItem[] = [];

        switch (activeTabs) {
            case "Meetings":
                combinedItems = formattedMeetings;
                break;
            case "Training":
                combinedItems = formattedTrainings;
                break;
            case "Courses":
                combinedItems = formattedCourses;
                break;
            case "All Items":
                combinedItems = [...formattedMeetings, ...formattedTrainings, ...formattedCourses];
                break;
            default:
                combinedItems = formattedMeetings;
        }

        // Apply search filter
        let searchedItems = combinedItems;
        if (searchQuery.trim() !== "") {
            const lowerQuery = searchQuery.toLowerCase();
            searchedItems = combinedItems.filter(item =>
                (item.title && item.title.toLocaleLowerCase().includes(lowerQuery))
            )
        }

        // EXTRACT UNIQUE DEPARTMENTS (Keep this dynamic since departments might change)
        const uniqueDepts = new Set<string>();
        searchedItems.forEach(item => {
            if (item.department.toLowerCase() !== 'all') {
                uniqueDepts.add(item.department);
            }
        });
        const departmentsList = ["All", ...Array.from(uniqueDepts).sort()];

        // MASTER CONSTANTS FOR RANKS AND SHIPS
        const ranksList = ["All", ...SHIP_RANKS];
        const shipsList = ["All", ...SHIP_TYPES];
        // --- APPLY CUMULATIVE FILTERS ---
        let filteredItems = searchedItems;

        //  Department Filter
        if (selectedDepartment !== "All") {
            filteredItems = filteredItems.filter(item => item.department === selectedDepartment);
        }

        //  Rank Filter
        if (selectedRank !== "All") {
            filteredItems = filteredItems.filter(item => item.ranks && item.ranks.includes(selectedRank));
        }

        //  Ship Type Filter
        if (selectedShipType !== "All") {
            filteredItems = filteredItems.filter(item => item.ship_types && item.ship_types.includes(selectedShipType));
        }

        // Capture the true total length BEFORE we slice it down for pagination
        const trueFilteredCount = filteredItems.length;

        // APPLY PAGINATION SLICE (Only for frontend-paginated tabs)
        let paginatedItems = filteredItems;
        if (activeTabs !== "Meetings") {
            const startIndex = (currentPage - 1) * PAGE_LIMIT;
            const endIndex = startIndex + PAGE_LIMIT;
            paginatedItems = filteredItems.slice(startIndex, endIndex);
        }

        // APPLY GROUPING
        const grouped = paginatedItems.reduce<Record<string, DisplayItem[]>>((acc, item) => {
            if (!acc[item.department]) acc[item.department] = [];
            acc[item.department].push(item);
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

        //  Added selectedRank and selectedShipType to dependencies
    }, [activeTabs, apiMeetings, apiCoursesData, selectedDepartment, selectedRank, selectedShipType, currentPage, searchQuery]);

    //  Update actualTotalItems to consider the new filters
    const actualTotalItems = (activeTabs === "Meetings" && selectedDepartment === "All" && selectedRank === "All" && selectedShipType === "All" && searchQuery === "")
        ? totalItems
        : totalFilteredItems;

    const totalPages = Math.ceil(actualTotalItems / PAGE_LIMIT);
    const startItemIndex = actualTotalItems === 0 ? 0 : ((currentPage - 1) * PAGE_LIMIT) + 1;
    const endItemIndex = Math.min(currentPage * PAGE_LIMIT, actualTotalItems);

    //pagination logic
    const getVisiblePages = () => {
        const pages: number[] = [];
        const maxPages = 5; // Adjust this if you want to show more/fewer numbered buttons

        if (totalPages <= maxPages) {
            for (let i = 1; i <= totalPages; i++) pages.push(i);
        } else {
            let start = Math.max(1, currentPage - 2);
            let end = Math.min(totalPages, start + maxPages - 1);

            // Adjust if we are too close to the end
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
                setJumpPageInput(""); // Clear on success
            } else {
                setJumpPageInput(""); // Clear if invalid input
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
                        <button onClick={() => navigate('/training/createMeeting')}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg text-sm font-semibold shadow-sm transition-colors flex items-center gap-2">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                            Create Meeting
                        </button>
                        <button onClick={() => navigate('/training/createTraining')}
                            className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 px-5 py-2.5 rounded-lg text-sm font-semibold shadow-sm transition-colors flex items-center gap-2">
                            <span className="text-base">📚</span>
                            Create Training / Course
                        </button>
                    </div>
                </div>

                {/** Main Filters & Dropdowns */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pt-2">

                    {/* Left side: Tabs */}
                    <div className="flex flex-wrap gap-3">
                        {filters.map((tab) => (
                            <button
                                key={tab.name}
                                onClick={() => {
                                    setActiveTabs(tab.name);
                                    if (tab.name !== "Meetings") setMeetingFilter('all');
                                    // Reset all filters when switching tabs
                                    setSelectedDepartment("All");
                                    setSelectedRank("All");
                                    setSelectedShipType("All");
                                }}
                                className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 border ${activeTabs === tab.name
                                    ? "bg-blue-600 text-white border-blue-600 shadow-md"
                                    : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:border-slate-300 shadow-sm"
                                    }`}
                            >
                                <span className={activeTabs === tab.name ? "opacity-100" : "opacity-70 text-base"}>
                                    {tab.icon}
                                </span>
                                {tab.name}
                            </button>
                        ))}
                    </div>

                    {/* Right side: Search and Filters */}
                    <div className='flex flex-col sm:flex-row flex-wrap items-center gap-3 w-full xl:w-auto'>

                        {/** Search bar */}
                        <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-sm w-full sm:w-64">
                            <svg className="w-4 h-4 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                            <input
                                type="text"
                                placeholder="Search Courses / training..."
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

                        {/** --- Department Dropdown --- */}
                        <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-sm shrink-0">
                            <span className="text-sm font-semibold text-slate-500">Dept:</span>
                            <select
                                value={selectedDepartment}
                                onChange={(e) => setSelectedDepartment(e.target.value)}
                                className="bg-transparent text-sm font-bold text-slate-700 outline-none cursor-pointer py-1"
                            >
                                {availableDepartments.map(dept => (
                                    <option key={dept} value={dept}>{dept}</option>
                                ))}
                            </select>
                        </div>

                        {/** ---Rank Dropdown --- */}
                        <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-sm shrink-0">
                            <span className="text-sm font-semibold text-slate-500">Rank:</span>
                            <select
                                value={selectedRank}
                                onChange={(e) => setSelectedRank(e.target.value)}
                                className="bg-transparent text-sm font-bold text-slate-700 outline-none cursor-pointer py-1 max-w-[120px] truncate"
                            >
                                {availableRanks.map(rank => (
                                    <option key={rank} value={rank}>{rank}</option>
                                ))}
                            </select>
                        </div>

                        {/** --- Ship Type Dropdown --- */}
                        <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-sm shrink-0">
                            <span className="text-sm font-semibold text-slate-500">Ship:</span>
                            <select
                                value={selectedShipType}
                                onChange={(e) => setSelectedShipType(e.target.value)}
                                className="bg-transparent text-sm font-bold text-slate-700 outline-none cursor-pointer py-1 max-w-[120px] truncate"
                            >
                                {availableShipTypes.map(ship => (
                                    <option key={ship} value={ship}>{ship}</option>
                                ))}
                            </select>
                        </div>

                        {/* --- Grid/List View Toggle --- */}
                        <div className="flex items-center bg-white p-1 rounded-lg border border-slate-200 shadow-sm shrink-0">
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

                {/** MEETING SUB-FILTERS */}
                {activeTabs === "Meetings" && (
                    <div className="flex gap-2 bg-white p-1.5 rounded-lg border border-slate-200 w-fit shadow-sm">
                        {meetingSubFilters.map(sub => (
                            <button
                                key={sub.value}
                                onClick={() => setMeetingFilter(sub.value)}
                                className={`px-4 py-1.5 text-sm font-semibold rounded-md transition-all ${meetingFilter === sub.value
                                    ? "bg-slate-100 text-slate-900 shadow-sm"
                                    : "text-slate-500 hover:text-slate-700 hover:bg-slate-50"
                                    }`}
                            >
                                {sub.label}
                            </button>
                        ))}
                    </div>
                )}

                {/** Main Content Area */}
                {isLoading ? (
                    <div className="text-center py-20">
                        <div className="animate-spin rounded-full h-8 w-8 border-2 border-slate-200 border-t-blue-600 mx-auto" />
                        <p className="text-sm font-medium text-slate-500 mt-4">Loading data...</p>
                    </div>
                ) : displayData.length > 0 ? (
                    <div className='space-y-6'>
                        {displayData.map((group, groupIdx) => (
                            <div key={groupIdx} className="space-y-4 pt-4">
                                {/** Department Header */}
                                <div className="flex items-center gap-3 border-b border-slate-200 pb-2">

                                    <h2 className="text-xl font-bold text-slate-900">{group.departmentName.replace(/departments?/i, '').trim()}</h2>
                                    <span className="text-sm font-medium text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full">
                                        ({group.items.length} items)
                                    </span>
                                </div>

                                {/** --- DYNAMIC CARD CONTAINER (GRID OR LIST) --- */}
                                <div className={viewMode === 'grid' ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" : "flex flex-col gap-4"}>
                                    {group.items.map((item, index) => (
                                        <div
                                            key={`${item.id}-${index}`}
                                            onClick={() => {
                                                if (item.type === "Course") {
                                                    navigate(`/training/view/${item.id}`);
                                                }
                                            }}
                                            // --- DYNAMIC CARD CLASSES ---
                                            className={`bg-white rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow relative group 
                                                ${item.type === "Course" ? "cursor-pointer hover:border-blue-300" : ""}
                                                ${viewMode === 'grid' ? "p-5" : "p-4 sm:p-5 flex flex-col md:flex-row md:items-start gap-4 md:gap-6"}
                                            `}
                                        >
                                            {/** Action Buttons (EDIT & DELETE) **/}
                                            <div className="absolute top-4 right-4 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">

                                                {/* Assign to Ships Button (Courses Only) */}
                                                {item.type === "Course" && (
                                                    <button
                                                        onClick={(e) => openAssignModal(item.id, e)}
                                                        className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded flex items-center gap-1 hover:bg-emerald-100 transition-colors"
                                                        title="Assign to Ships"
                                                    >
                                                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                                        </svg>
                                                    </button>
                                                )}
                                                {/* Edit Button (Courses Only) */}
                                                {item.type === "Course" && (
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            navigate(`/training/edit/${item.id}`);
                                                        }}
                                                        className="text-xs font-semibold text-blue-600 bg-blue-50 px-3 py-1.5 rounded flex items-center gap-1 hover:bg-blue-100 transition-colors"
                                                    >
                                                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                                                    </button>
                                                )}

                                                {/* Delete Button (Courses Only, Super Admin Only) */}
                                                {isSuperAdmin && item.type === "Course" && (
                                                    <button
                                                        onClick={(e) => promptDelete(item.id, item.type, item.title, e)}
                                                        className="text-xs font-semibold text-red-600 bg-red-50 px-3 py-1.5 rounded flex items-center gap-1 hover:bg-red-100 transition-colors"
                                                        title={`Delete ${item.type}`}
                                                    >
                                                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>

                                                    </button>
                                                )}


                                            </div>

                                            {/** Card Header*/}

                                            <div className={`flex flex-col gap-1 min-w-0 ${viewMode === 'list' ? "md:w-1/3 shrink-0 pr-28" : "mb-4 pr-28"}`}>
                                                <div className="flex items-center gap-3 min-w-0">
                                                    <span className="text-2xl shrink-0">
                                                        {/**{item.type === "Meeting" ? "📅" : "📖"}*/}
                                                    </span>
                                                    <h3 className="text-lg font-bold text-slate-900 truncate" title={item.title}>
                                                        {item.title}
                                                    </h3>
                                                </div>
                                                {item.type === "Meeting" && item.scheduled_at && (
                                                    <div className={`text-xs font-semibold text-slate-500 ml-9 ${viewMode === 'list' ? 'mt-1' : ''}`}>
                                                        {new Date(item.scheduled_at).toLocaleString()}
                                                    </div>
                                                )}
                                            </div>

                                            {/** Card Details */}
                                            <div className={`space-y-3 ${viewMode === 'list' ? "md:w-2/3 md:pl-6 md:border-l md:border-slate-100 pr-12" : ""}`}>
                                                <div className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium">
                                                    <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477-4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
                                                    <span>{item.series}</span>
                                                </div>

                                                {/* --- Ranks --- */}
                                                {(item.ranks || item.type === "Course") && (
                                                    <div className="flex items-center gap-2 overflow-hidden mt-2">
                                                        <span className="text-xs text-slate-400 font-medium shrink-0">Ranks:</span>

                                                        <div className="flex gap-1.5 overflow-x-auto no-scrollbar items-center flex-1">

                                                            {/*  Render the Add/Edit button immediately beside the ranks */}
                                                            {item.type === "Course" && (
                                                                <button
                                                                    onClick={(e) => openRankManager(item.id, item.title, item.ranks || [], e)}
                                                                    className="text-[10px] bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-200 px-2 py-0.5 rounded-full font-semibold transition-colors flex items-center shrink-0 shadow-sm"
                                                                    title="Manage Ranks"
                                                                >
                                                                    {item.ranks && item.ranks.length > 0 ? "✎ Edit" : "+ Add"}
                                                                </button>
                                                            )}
                                                            {/*. Map and render the original ranks as pill badges */}
                                                            {item.ranks && item.ranks.map(r => (
                                                                <span
                                                                    key={r}
                                                                    className="text-[10px] bg-slate-100 text-slate-600 border border-slate-200 px-2 py-0.5 rounded-full whitespace-nowrap"
                                                                >
                                                                    {r}
                                                                </span>
                                                            ))}


                                                        </div>
                                                    </div>
                                                )}

                                                <div className="text-sm text-slate-600 flex justify-between pt-1">
                                                    <span>{item.department}</span>
                                                    {/**{item.status && (
                                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${item.status === 'published' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                                                            {item.status}
                                                        </span>
                                                    )}*/}
                                                </div>


                                                {(item.type === "Course" || item.type === "Training") && item.description ? (
                                                    <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col gap-4">
                                                        <div className="flex items-center justify-between">
                                                            {/* <span className="text-sm text-slate-500 font-medium">Assigned by Training Manager</span> */}
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    setExpandedCardId(expandedCardId === item.id ? null : item.id);
                                                                }}
                                                                className="px-4 py-1.5 border border-slate-300 rounded-full text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                                                            >
                                                                {expandedCardId === item.id ? "Close" : "View Course"}
                                                            </button>
                                                        </div>

                                                        {expandedCardId === item.id && (
                                                            <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
                                                                <div
                                                                    
                                                                    className="text-sm text-slate-600 leading-relaxed line-clamp-4 overflow-hidden text-ellipsis [&>p]:inline [&>ul]:inline [&>li]:inline [&_strong]:font-bold [&_em]:italic [&_u]:underline"
                                                                    dangerouslySetInnerHTML={{ __html: decodeHTML(item.description) }}
                                                                    title={decodeHTML(item.description)} 
                                                                />
                                                                <button
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        navigate(`/training/view/${item.id}`);
                                                                    }}
                                                                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg transition-colors shadow-sm mt-auto"
                                                                >
                                                                    Start Course
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>
                                                ) : (
                                                    item.description && (
                                                        <div
                                                            className="text-sm text-slate-600 line-clamp-2 mt-2 [&>p]:inline [&>ul]:inline [&>li]:inline [&_strong]:font-bold [&_em]:italic [&_u]:underline"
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
                            No {activeTabs === "Meetings" && meetingFilter !== 'all' ? `${meetingFilter} ` : ""}
                            {activeTabs === "All Items" ? "Data" : activeTabs} Found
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