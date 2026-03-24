import { fetchUserMeetingsHistory } from '@/features/training/api';
import  { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';


const Training = () => {

    const navigate = useNavigate();
    const [activeTabs, setActiveTabs] = useState("All Items");
    const [meetingFilter, setMeetingFilter] = useState<'all' | 'upcoming' | 'past'>('all');

    //APi data state
    const [apiMeetings, setApiMeetings] = useState<any[]>([]);
    const [apiTrainings, setApiTrainings] = useState<any[]>([]);
    const [apiCourses, setApiCourses] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    //Get currentUserId
    const currentUserId = localStorage.getItem('user_id');

    // The 4 requested filters
    const filters = [
        { name: "All Items", icon: "📚" },
        { name: "Meetings", icon: "📅" },
        { name: "Training", icon: "🎯" },
        { name: "Courses", icon: "📖" }
    ];

    // meeting sub filters
    const meetingSubFilters = [
        {label: "All Meetings", value: "all"},
        {label:"Upcoming", value: "upcoming"},
        {label:"Past", value:"past"}
    ];

    //fetch the real data from the backend
    useEffect(()=>{
        const loadData =async()=>{
            if(!currentUserId)
            {
                return;
            }
            setIsLoading(true);
            try {
                
                //Fetch meeting
                if(activeTabs === 'Meetings' || activeTabs ==="All Items")
                {
                    const mRes = await fetchUserMeetingsHistory(userId, {
                        type: meetingFilter,
                        limit:50
                    });
                    setApiMeetings(mRes.items || mRes || []);
                }

                //Fetch Training
                if(activeTabs ==="Trainings" || activeTabs === "All Items")
                {
                    const tRes = await fetchUserTraining();
                    setApiTrainings(tRes.rows || tRes ||[]);
                }

                //Fetch Courses
                if(activeTabs === "Courses" || activeTabs==="AllItems")
                {
                    const cRes = await fetchUserCourses();
                    setApiCourses(cRes.rows || cRes || []);
                }
            } catch (error) {
                console.error("Failed to load training data:", error);
            } finally{
                setIsLoading(false);
            }
        };
        loadData();
    },[activeTabs, meetingFilter, currentUserId]);

    const displayData = useMemo(()=>{

        //  Format API Meetings
        const formattedMeetings = (apiMeetings || []).map(m => ({
            id: m.meeting_id || Math.random().toString(),
            type: "Meeting",
            title: m.title || "Untitled Meeting",
            series: m.course_title || "General Meeting",
            department: m.department || "General",
            description: m.description || "",
            scheduled_at: m.scheduled_at 
        }));

        //  Format API Trainings
        const formattedTrainings = (apiTrainings || []).map(t => ({
            id: t.training_id || t.id || Math.random().toString(),
            type: "Training",
            title: t.title || "Untitled Training",
            series: t.courseTitle || t.course_title || "General Training",
            department: t.department || "General",
            description: t.description || "",
            scheduled_at: t.created_at
        }));

        //  Format API Courses
        const formattedCourses = (apiCourses || []).map(c => ({
            id: c.course_id || c.id || Math.random().toString(),
            type: "Course",
            title: c.title || "Untitled Course",
            series: c.predefinedCourse || c.predefined_course || "General Course",
            department: c.department || "General",
            description: c.description || "",
            scheduled_at: c.created_at
        }));

        //Combining the filter items on active tab

        let combinedItems: any[] = [];

        if(activeTabs === "Training")
        {
            combinedItems = formattedTrainings;
        }
        else if(activeTabs === "Courses")
        {
            combinedItems = formattedCourses;
        }
        else if(activeTabs === "Meetings")
        {
            combinedItems = formattedMeetings;
        }
        else
        {
            combinedItems = [...formattedTrainings, ...formattedCourses, ...formattedMeetings]
        }

        //  Group the flat array back into Departments
        const grouped = combinedItems.reduce((acc, item) => {
            const rawDept = item.department ? String(item.department).trim() : "General";
            // Ensure "Department" suffix isn't duplicated
            const deptName = rawDept.toLowerCase().includes("department") 
                ? rawDept 
                : `${rawDept} Department`;

            if (!acc[deptName]) acc[deptName] = [];
            acc[deptName].push(item);
            return acc;
        }, {} as Record<string, typeof combinedItems>);

        //  Convert grouped object to array format for rendering
        return Object.keys(grouped).map(dept => ({
            departmentName: dept,
            items: grouped[dept]
        })).filter(group => group.items.length > 0);


    }, [activeTabs, apiMeetings, apiTrainings, apiCourses]);

    



    return (
        <div className="min-h-screen bg-slate-50 p-6 md:p-8">
            <div className="max-w-7xl mx-auto space-y-6">
                {/**Header Section */}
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
                            className="bg-purple-600 hover:bg-purple-700 text-white px-5 py-2.5 rounded-lg text-sm font-semibold shadow-sm transition-colors flex items-center gap-2">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                            Upload Training
                        </button>
                    </div>
                </div>
                {/** 4 filters */}
                <div className="flex flex-wrap gap-3 pt-2">
                    {filters.map((tab) => (
                        <button
                            key={tab.name}
                            onClick={()=> setActiveTabs(tab.name)}
                            className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 border ${
                                activeTabs === tab.name 
                                    ? "bg-blue-600 text-white border-blue-600 shadow-md" 
                                    : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:border-slate-300 shadow-sm"
                            }`}
                            >
                            <span className = {activeTabs === tab.name ? "opacity-100": "opacity-70 text-base"}>
                                {tab.icon}
                            </span>
                            {tab.name}
                        </button>
                    ))}
                </div>

                {/** 3. Department grouping and  Cards */}
                {filteredData.length> 0 ? (
                    filteredData.map((group, groupIdx)=>(
                        <div key={groupIdx} className="space-y-4 pt-4">
                            {/**Department Header */}
                            <div className="flex items-center gap-3 border-b border-slate-200 pb-2">
                                <span className="text-2xl">🧭</span>
                                <h2 className="text-xl font-bold text-slate-900">{group.departmentName}</h2>
                                <span className="text-sm font-medium text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full">
                                    ({group.items.length} items)
                                </span>
                            </div>
                            {/**Card Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {group.items.map((item)=> (
                                    <div key={item.id} className="bg-white rounded-xl p-5 shadow-sm border border-slate-200 hover:shadow-md transition-shadow relative group">
                                        
                                            {/**Action Buttons (EDIT / DELETE) */}
                                            <div className="absolute top-4 right-4 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button className="text-xs font-semibold text-blue-600 bg-blue-50 px-3 py-1.5 rounded flex items-center gap-1 hover:bg-blue-100">
                                                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                                                    Edit
                                                </button>
                                                <button className="text-xs font-semibold text-red-600 bg-red-50 px-3 py-1.5 rounded flex items-center gap-1 hover:bg-red-100">
                                                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                                    Delete
                                                </button>
                                            </div>

                                            {/**Card Header */}
                                            <div className="flex items-center gap-3 mb-4 pr-32">
                                                <span className="text-2xl">
                                                    {item.type ==="Meeting" ? "📅" : item.type === "Course" ? "📖" : "🎓"}
                                                </span>
                                                <h3 className="text-lg font-bold text-slate-900 truncate" title={item.title}>
                                                    {item.title}
                                                </h3>
                                            </div>
                                            {/**Card Details */}
                                            <div className="space-y-3">
                                                <div className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 cursor-pointer font-medium">
                                                    <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
                                                    <span>{item.series}</span>
                                                </div>
                                                <div>
                                                    <span>🧭</span>{item.department}
                                                </div>
                                                {item.description && (
                                                    <p className="text-sm text-slate-600 line-clamp-2 mt-2">
                                                        {item.description}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                ))}
                            </div>
                        </div>
                    ))
                ):(
                    // Empty State if a filter has no items
                    <div className="text-center py-20 bg-white rounded-xl border border-dashed border-slate-300">
                        <span className="text-4xl opacity-50">📂</span>
                        <h3 className="text-lg font-semibold text-slate-700 mt-4">No {activeTabs} Found</h3>
                        <p className="text-sm text-slate-500 mt-1">Try selecting a different filter or create a new item.</p>
                    </div>
                )}
            </div>
        </div>
    )
}

export default Training