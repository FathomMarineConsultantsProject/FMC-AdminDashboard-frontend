// import { useEffect, useState } from 'react';
// import { useNavigate, useParams } from 'react-router-dom';
// import {
//     fetchShipOptions,
//     postIncident,
//     fillIncidentReport,
//     getIncidentById,
//     updateIncident,
// } from './api';
// import axios from 'axios';

// // Defined a quick interface for the ships dropdown
// interface Ship {
//     ship_id: number;
//     ship_name: string;
// }

// const ReportIncident = () => {
//     const navigate = useNavigate();
//     const { id } = useParams<{ id: string }>();

//     // If ID exists in the URL, this page is being used for editing
//     const isEditMode = Boolean(id);

//     const [formData, setFormData] = useState({
//         title: '',
//         type: '',
//         severity: '',
//         priority: '',
//         shipId: undefined as number | string | undefined,
//         location: '',
//         dateOccured: '',
//         description: '',
//         immediateAction: '',
//         rootCause: '',
//         lessonLearned: '',
//         correctiveActions: '',
//         preventiveActions: '',
//     });

//     const [ships, setShips] = useState<Ship[]>([]);
//     const [isSubmitting, setIsSubmitting] = useState(false);
//     const [isFilling, setIsFilling] = useState(false);
//     const [fillError, setFillError] = useState('');
//     const [isLoadingIncident, setIsLoadingIncident] = useState(false);

//     // ============================================================
//     // AI FILL
//     // ============================================================

//     const handleFill = async () => {
//         if (!formData.type) {
//             setFillError('Select an incident type first.');
//             return;
//         }

//         setIsFilling(true);
//         setFillError('');

//         try {
//             const suggestions = await fillIncidentReport(formData.type);

//             const now = new Date();

//             const today = `${now.getFullYear()}-${String(
//                 now.getMonth() + 1
//             ).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

//             setFormData((previous) => ({
//                 ...previous,

//                 title:
//                     previous.title ||
//                     suggestions.title,

//                 severity:
//                     previous.severity ||
//                     suggestions.severity,

//                 priority:
//                     previous.priority ||
//                     suggestions.priority,

//                 location:
//                     previous.location ||
//                     suggestions.location_on_ship,

//                 dateOccured:
//                     previous.dateOccured ||
//                     today,

//                 description:
//                     previous.description ||
//                     suggestions.description,

//                 immediateAction:
//                     previous.immediateAction ||
//                     suggestions.immediate_action,

//                 rootCause:
//                     previous.rootCause ||
//                     suggestions.root_cause,

//                 lessonLearned:
//                     previous.lessonLearned ||
//                     suggestions.lesson_learned,

//                 correctiveActions:
//                     previous.correctiveActions ||
//                     suggestions.corrective_action,

//                 preventiveActions:
//                     previous.preventiveActions ||
//                     suggestions.preventive_action,
//             }));
//         } catch (error) {
//             const serverError = axios.isAxiosError(error)
//                 ? error.response?.data?.error
//                 : null;

//             setFillError(
//                 typeof serverError === 'string'
//                     ? serverError
//                     : 'Could not fill the report.'
//             );
//         } finally {
//             setIsFilling(false);
//         }
//     };

//     // ============================================================
//     // LOAD SHIPS
//     // ============================================================

//     useEffect(() => {
//         const getAllShips = async () => {
//             try {
//                 const response = await fetchShipOptions();

//                 setShips(
//                     Array.isArray(response)
//                         ? response
//                         : []
//                 );
//             } catch (error) {
//                 console.error('Failed to fetch ships:', error);
//             }
//         };

//         getAllShips();
//     }, []);

//     // ============================================================
//     // LOAD INCIDENT WHEN EDITING
//     // ============================================================

//     useEffect(() => {
//         if (!isEditMode || !id) {
//             return;
//         }

//         const loadIncident = async () => {
//             setIsLoadingIncident(true);

//             try {
//                 const incident = await getIncidentById(id);

//                 setFormData({
//                     title: incident.title || '',

//                     type:
//                         incident.incident_type ||
//                         incident.incidentType ||
//                         '',

//                     severity:
//                         incident.severity || '',

//                     priority:
//                         incident.priority || '',

//                     shipId:
//                         incident.ship_id ??
//                         undefined,

//                     location:
//                         incident.location_on_ship ||
//                         incident.location ||
//                         '',

//                     dateOccured: incident.occurred_at
//                         ? new Date(incident.occurred_at)
//                             .toISOString()
//                             .split('T')[0]
//                         : '',

//                     description:
//                         incident.description || '',

//                     immediateAction:
//                         incident.immediate_action || '',

//                     rootCause:
//                         incident.root_cause || '',

//                     lessonLearned:
//                         incident.lesson_learned || '',

//                     correctiveActions:
//                         incident.corrective_action || '',

//                     preventiveActions:
//                         incident.preventive_action || '',
//                 });
//             } catch (error) {
//                 console.error(
//                     'Failed to load incident:',
//                     error
//                 );

//                 const serverError = axios.isAxiosError(error)
//                     ? error.response?.data?.error
//                     : null;

//                 alert(
//                     typeof serverError === 'string'
//                         ? serverError
//                         : 'Failed to load incident.'
//                 );

//                 navigate('/incidents');
//             } finally {
//                 setIsLoadingIncident(false);
//             }
//         };

//         loadIncident();
//     }, [id, isEditMode, navigate]);

//     // ============================================================
//     // HANDLE INPUT CHANGE
//     // ============================================================

//     const handleChange = (
//         e: React.ChangeEvent<
//             HTMLInputElement |
//             HTMLSelectElement |
//             HTMLTextAreaElement
//         >
//     ) => {
//         const { name, value } = e.target;

//         setFormData((prev) => ({
//             ...prev,
//             [name]:
//                 name === 'shipId'
//                     ? Number(value)
//                     : value,
//         }));
//     };

//     // ============================================================
//     // SUBMIT
//     // CREATE OR UPDATE
//     // ============================================================

//     const handleSubmit = async (
//         e: React.FormEvent
//     ) => {
//         e.preventDefault();

//         setIsSubmitting(true);

//         try {
//             if (isEditMode && id) {
//                 // EDIT EXISTING INCIDENT
//                 await updateIncident(
//                     id,
//                     formData
//                 );

//                 alert(
//                     'Incident updated successfully!'
//                 );
//             } else {
//                 // CREATE NEW INCIDENT
//                 await postIncident(formData);

//                 alert(
//                     'Incident successfully reported!'
//                 );
//             }

//             navigate('/incidents');
//         } catch (error) {
//             console.error(error);

//             const serverError = axios.isAxiosError(error)
//                 ? error.response?.data?.error
//                 : null;

//             if (isEditMode) {
//                 alert(
//                     typeof serverError === 'string'
//                         ? serverError
//                         : 'Failed to update incident.'
//                 );
//             } else {
//                 alert(
//                     typeof serverError === 'string'
//                         ? serverError
//                         : 'Failed to report incident. Please try again.'
//                 );
//             }
//         } finally {
//             setIsSubmitting(false);
//         }
//     };

//     // ============================================================
//     // LOADING STATE FOR EDIT MODE
//     // ============================================================

//     if (isLoadingIncident) {
//         return (
//             <div className="w-full h-64 flex flex-col items-center justify-center">
//                 <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>

//                 <p className="mt-4 text-slate-500 font-medium">
//                     Loading incident...
//                 </p>
//             </div>
//         );
//     }

//     // ============================================================
//     // UI
//     // ============================================================

//     return (
//         <div className="max-w-4xl mx-auto w-full pb-12 font-sans text-slate-900">

//             {/* Header */}
//             <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">

//                 <div>

//                     <h1 className="text-3xl font-bold text-slate-950">
//                         {isEditMode
//                             ? 'Edit Incident Report'
//                             : 'Create Incident Report'}
//                     </h1>

//                     <p className="text-sm text-slate-500 font-medium mt-1">
//                         {isEditMode
//                             ? 'Update the incident details and save your changes.'
//                             : 'Fill out the details of the incident. This can later be converted into a training program.'}
//                     </p>

//                 </div>

//                 <button
//                     onClick={() => navigate(-1)}
//                     type="button"
//                     className="px-4 py-2 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg font-bold transition-colors shadow-sm"
//                 >
//                     ← Back
//                 </button>

//             </div>

//             {/* Form Card */}
//             <form
//                 className="bg-white p-8 rounded-xl shadow-sm border border-slate-200"
//                 onSubmit={handleSubmit}
//             >

//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

//                     {/* ====================================================
//                         TITLE
//                     ==================================================== */}

//                     <div className="col-span-1 md:col-span-2">

//                         <label className="block text-sm font-bold text-slate-700 mb-2">
//                             Incident Title
//                         </label>

//                         <input
//                             name="title"
//                             value={formData.title}
//                             onChange={handleChange}
//                             type="text"
//                             required
//                             placeholder="Brief description of the Incident"
//                             className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
//                         />

//                     </div>

//                     {/* ====================================================
//                         INCIDENT TYPE
//                     ==================================================== */}

//                     <div>

//                         <div className="flex items-center justify-between mb-2">

//                             <label className="block text-sm font-bold text-slate-700">
//                                 Incident Type
//                             </label>

//                             <button
//                                 type="button"
//                                 onClick={handleFill}
//                                 disabled={
//                                     isFilling ||
//                                     !formData.type
//                                 }
//                                 className="text-sm font-semibold text-blue-700 px-3 py-1 rounded-lg hover:bg-blue-50 disabled:opacity-50"
//                             >
//                                 {isFilling
//                                     ? 'Filling...'
//                                     : 'Fill'}
//                             </button>

//                         </div>

//                         {fillError && (
//                             <p
//                                 role="alert"
//                                 className="text-sm text-red-600 mb-2"
//                             >
//                                 {fillError}
//                             </p>
//                         )}

//                         <select
//                             name="type"
//                             value={formData.type}
//                             onChange={handleChange}
//                             required
//                             className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all appearance-none"
//                         >
//                             <option value="">
//                                 Select Incident Type
//                             </option>

//                             <option value="Equipment Failure">
//                                 Equipment Failure
//                             </option>

//                             <option value="Near Miss">
//                                 Near Miss
//                             </option>

//                             <option value="Injury">
//                                 Injury
//                             </option>

//                             <option value="Environmental">
//                                 Environmental
//                             </option>

//                             <option value="Security">
//                                 Security
//                             </option>

//                             <option value="Fire">
//                                 Fire
//                             </option>

//                             <option value="Collision">
//                                 Collision
//                             </option>

//                             <option value="Grounding">
//                                 Grounding
//                             </option>
//                         </select>

//                     </div>

//                     {/* ====================================================
//                         SEVERITY
//                     ==================================================== */}

//                     <div>

//                         <label className="block text-sm font-bold text-slate-700 mb-2">
//                             Severity
//                         </label>

//                         <select
//                             name="severity"
//                             value={formData.severity}
//                             onChange={handleChange}
//                             required
//                             className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all appearance-none"
//                         >

//                             <option value="">
//                                 Select Severity Level
//                             </option>

//                             <option value="Low">
//                                 Low
//                             </option>

//                             <option value="Medium">
//                                 Medium
//                             </option>

//                             <option value="High">
//                                 High
//                             </option>

//                             <option value="Critical">
//                                 Critical
//                             </option>

//                         </select>

//                     </div>

//                     {/* ====================================================
//                         PRIORITY
//                     ==================================================== */}

//                     <div>

//                         <label className="block text-sm font-bold text-slate-700 mb-2">
//                             Priority
//                         </label>

//                         <select
//                             name="priority"
//                             value={formData.priority}
//                             onChange={handleChange}
//                             required
//                             className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all appearance-none"
//                         >

//                             <option value="">
//                                 Select Priority
//                             </option>

//                             <option value="Low">
//                                 Low
//                             </option>

//                             <option value="Medium">
//                                 Medium
//                             </option>

//                             <option value="High">
//                                 High
//                             </option>

//                             <option value="Critical">
//                                 Critical
//                             </option>

//                         </select>

//                     </div>

//                     {/* ====================================================
//                         LOCATION
//                     ==================================================== */}

//                     <div>

//                         <label className="block text-sm font-bold text-slate-700 mb-2">
//                             Location
//                         </label>

//                         <select
//                             name="location"
//                             value={formData.location}
//                             onChange={handleChange}
//                             required
//                             className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all appearance-none"
//                         >

//                             <option value="">
//                                 Select Location
//                             </option>

//                             <option value="Cargo Hold">
//                                 Cargo Hold
//                             </option>

//                             <option value="Engine Room">
//                                 Engine Room
//                             </option>

//                             <option value="Accommodation">
//                                 Accommodation
//                             </option>

//                             <option value="Deck">
//                                 Deck
//                             </option>

//                         </select>

//                     </div>

//                     {/* ====================================================
//                         SHIP
//                     ==================================================== */}

//                     <div>

//                         <label className="block text-sm font-bold text-slate-700 mb-2">
//                             Ship
//                         </label>

//                         <select
//                             name="shipId"
//                             value={formData.shipId ?? ''}
//                             onChange={handleChange}
//                             required
//                             disabled={isEditMode}
//                             className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all appearance-none disabled:opacity-60 disabled:cursor-not-allowed"
//                         >

//                             <option value="">
//                                 Select Ship
//                             </option>

//                             {ships.map((sh) => (
//                                 <option
//                                     key={sh.ship_id}
//                                     value={sh.ship_id}
//                                 >
//                                     {sh.ship_name ||
//                                         `Ship #${sh.ship_name}`}
//                                 </option>
//                             ))}

//                         </select>

//                         {isEditMode && (
//                             <p className="text-xs text-slate-400 mt-1">
//                                 Ship cannot be changed while editing.
//                             </p>
//                         )}

//                     </div>

//                     {/* ====================================================
//                         DATE
//                     ==================================================== */}

//                     <div>

//                         <label className="block text-sm font-bold text-slate-700 mb-2">
//                             Date Occurred
//                         </label>

//                         <input
//                             name="dateOccured"
//                             value={formData.dateOccured}
//                             onChange={handleChange}
//                             type="date"
//                             required
//                             className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-slate-600"
//                         />

//                     </div>

//                     {/* Divider */}
//                     <div className="col-span-1 md:col-span-2 my-4 border-t border-slate-200"></div>

//                     {/* ====================================================
//                         DESCRIPTION
//                     ==================================================== */}

//                     <div className="col-span-1 md:col-span-2">

//                         <label className="block text-sm font-bold text-slate-700 mb-2">
//                             Incident Description
//                         </label>

//                         <textarea
//                             name="description"
//                             value={formData.description}
//                             onChange={handleChange}
//                             rows={3}
//                             placeholder="Detailed description..."
//                             required
//                             className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
//                         />

//                     </div>

//                     {/* ====================================================
//                         IMMEDIATE ACTION
//                     ==================================================== */}

//                     <div className="col-span-1 md:col-span-2">

//                         <label className="block text-sm font-bold text-slate-700 mb-2">
//                             Immediate Actions Taken
//                         </label>

//                         <textarea
//                             name="immediateAction"
//                             value={formData.immediateAction}
//                             onChange={handleChange}
//                             rows={2}
//                             placeholder="Immediate actions taken..."
//                             className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none resize-none"
//                         />

//                     </div>

//                     {/* ====================================================
//                         ROOT CAUSE
//                     ==================================================== */}

//                     <div className="col-span-1 md:col-span-2">

//                         <label className="block text-sm font-bold text-slate-700 mb-2">
//                             Root Cause
//                         </label>

//                         <textarea
//                             name="rootCause"
//                             value={formData.rootCause}
//                             onChange={handleChange}
//                             rows={2}
//                             placeholder="Root cause analysis..."
//                             className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none resize-none"
//                         />

//                     </div>

//                     {/* ====================================================
//                         LESSON LEARNED
//                     ==================================================== */}

//                     <div className="col-span-1 md:col-span-2">

//                         <label className="block text-sm font-bold text-slate-700 mb-2">
//                             Lesson Learned
//                         </label>

//                         <textarea
//                             name="lessonLearned"
//                             value={formData.lessonLearned}
//                             onChange={handleChange}
//                             rows={2}
//                             placeholder="Key lessons learned..."
//                             className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none resize-none"
//                         />

//                     </div>

//                     {/* ====================================================
//                         CORRECTIVE ACTION
//                     ==================================================== */}

//                     <div className="col-span-1 md:col-span-2">

//                         <label className="block text-sm font-bold text-slate-700 mb-2">
//                             Corrective Actions
//                         </label>

//                         <textarea
//                             name="correctiveActions"
//                             value={formData.correctiveActions}
//                             onChange={handleChange}
//                             rows={2}
//                             placeholder="Corrective actions..."
//                             className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none resize-none"
//                         />

//                     </div>

//                     {/* ====================================================
//                         PREVENTIVE ACTION
//                     ==================================================== */}

//                     <div className="col-span-1 md:col-span-2">

//                         <label className="block text-sm font-bold text-slate-700 mb-2">
//                             Preventive Actions
//                         </label>

//                         <textarea
//                             name="preventiveActions"
//                             value={formData.preventiveActions}
//                             onChange={handleChange}
//                             rows={2}
//                             placeholder="Preventive actions..."
//                             className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none resize-none"
//                         />

//                     </div>

//                 </div>

//                 {/* ========================================================
//                     SUBMIT
//                 ======================================================== */}

//                 <div className="mt-8 flex justify-end gap-3">

//                     <button
//                         type="button"
//                         onClick={() => navigate(-1)}
//                         disabled={isSubmitting}
//                         className="w-full sm:w-auto px-6 py-3 bg-slate-100 text-slate-700 rounded-lg font-bold hover:bg-slate-200 transition-colors shadow-sm disabled:opacity-60"
//                     >
//                         Cancel
//                     </button>

//                     <button
//                         type="submit"
//                         disabled={isSubmitting}
//                         className="w-full sm:w-auto px-8 py-3 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-70"
//                     >
//                         {isSubmitting
//                             ? isEditMode
//                                 ? 'Saving...'
//                                 : 'Submitting...'
//                             : isEditMode
//                                 ? 'Save Changes'
//                                 : 'Submit Incident Report'}
//                     </button>

//                 </div>

//             </form>

//         </div>
//     );
// };

// export default ReportIncident;