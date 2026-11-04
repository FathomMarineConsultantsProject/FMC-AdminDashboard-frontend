// import { useState } from 'react';
// import { requestIncidentTraining } from '../api';

// const TRAINING_OPTIONS = ['2D', '3D', 'Immersive'];

// interface TrainingRequestCellProps {
//     incidentId: string;
//     isRequested: boolean;
//     requestedTypes: string[];
//     onSuccessRefresh: () => void;
// }

// export const TrainingRequestCell = ({
//     incidentId,
//     isRequested,
//     requestedTypes,
//     onSuccessRefresh
// }: TrainingRequestCellProps) => {
//     const [isEditing, setIsEditing] = useState(false);
//     const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
//     const [isSubmitting, setIsSubmitting] = useState(false);
//     const [errorMsg, setErrorMsg] = useState<string | null>(null);

//     const handleToggleType = (type: string) => {
//         setSelectedTypes(prev =>
//             prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
//         );
//     };

//     const handleSubmit = async () => {
//         if (selectedTypes.length === 0) return;

//         setIsSubmitting(true);
//         setErrorMsg(null);
//         try {
//             await requestIncidentTraining({
//                 incident_id: incidentId,
//                 selected_types: selectedTypes,
//             });
//             setIsEditing(false);
//             setSelectedTypes([]);
//             onSuccessRefresh(); // Tell the parent component to fetch the updated data
//         } catch (error) {
//             console.error(error);
//             setErrorMsg("Failed to submit");
//         } finally {
//             setIsSubmitting(false);
//         }
//     };

//     const getBadgeStyle = (type: string, isSelected: boolean) => {
//         if (!isSelected) {
//             // Unselected state: gray text, but hovers into their specific color!
//             switch (type) {
//                 case '2D': return 'text-slate-500 hover:bg-red-50 hover:text-red-600 border-transparent';
//                 case '3D': return 'text-slate-500 hover:bg-amber-50 hover:text-amber-600 border-transparent';
//                 case 'Immersive': return 'text-slate-500 hover:bg-emerald-50 hover:text-emerald-600 border-transparent';
//                 default: return 'text-slate-500 hover:bg-slate-100 border-transparent';
//             }
//         }

//         // Selected / Requested state: Very light background with colored text and border
//         switch (type) {
//             case '2D': return 'bg-red-50 text-red-700 border-red-200 shadow-sm';
//             case '3D': return 'bg-amber-50 text-amber-700 border-amber-200 shadow-sm';
//             case 'Immersive': return 'bg-emerald-50 text-emerald-700 border-emerald-200 shadow-sm';
//             default: return 'bg-blue-50 text-blue-700 border-blue-200 shadow-sm';
//         }
//     };

//     // ALREADY REQUESTED
//     if (isRequested) {
//         return (
//             <div className="flex flex-col gap-1.5 min-w-[150px]">
//                 <div className="flex items-center gap-1 text-xs font-bold text-emerald-600">
//                     <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
//                     </svg>
//                     Training Requested
//                 </div>
//                 <div className="flex gap-1.5 flex-wrap">
//                     {requestedTypes.map(type => (
//                         <span
//                             key={type}
//                             className={`px-2 py-0.5 border text-[11px] uppercase tracking-wider font-bold rounded ${getBadgeStyle(type, true)}`}
//                         >
//                             {type}
//                         </span>
//                     ))}
//                 </div>
//             </div>
//         );
//     }

//     // EDIT MODE
//     if (isEditing) {
//         return (
//             <div className="flex flex-col gap-1">
//                 <div className="flex items-center gap-1.5">
//                     <div className="flex gap-1 bg-slate-100 p-1 rounded-lg">
//                         {TRAINING_OPTIONS.map(opt => {
//                             const isSelected = selectedTypes.includes(opt);
//                             return (
//                                 <button
//                                     key={opt}
//                                     onClick={() => handleToggleType(opt)}
//                                     className={`px-2 py-1 border text-[11px] uppercase tracking-wider font-bold rounded transition-colors ${getBadgeStyle(opt, isSelected)}`}
//                                 >
//                                     {opt}
//                                 </button>
//                             );
//                         })}
//                     </div>

//                     {/* Submit Button */}
//                     <button
//                         onClick={handleSubmit}
//                         disabled={selectedTypes.length === 0 || isSubmitting}
//                         className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-md disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
//                         title="Submit Request"
//                     >
//                         {isSubmitting ? (
//                             <div className="w-4 h-4 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
//                         ) : (
//                             <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
//                             </svg>
//                         )}
//                     </button>

//                     {/* Cancel Button */}
//                     <button
//                         onClick={() => setIsEditing(false)}
//                         disabled={isSubmitting}
//                         className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
//                         title="Cancel"
//                     >
//                         <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
//                         </svg>
//                     </button>
//                 </div>
//                 {errorMsg && <span className="text-xs font-medium text-red-500">{errorMsg}</span>}
//             </div>
//         );
//     }

//     // DEFAULT BUTTON
//     return (
//         <button
//             onClick={() => setIsEditing(true)}
//             className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 text-slate-600 text-xs font-bold rounded-lg hover:bg-slate-50 hover:border-blue-300 hover:text-blue-600 transition-all shadow-sm group"
//         >
//             <svg className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
//             </svg>
//             Request
//         </button>
//     );
// };