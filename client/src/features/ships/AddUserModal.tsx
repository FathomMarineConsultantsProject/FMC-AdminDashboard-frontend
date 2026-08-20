import React, { useState } from 'react';
import { X, UserPlus } from 'lucide-react';
import { createUser } from './api';

interface AddUserModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    companies: { company_id: string; company_name: string }[];
    ships: { ship_id: string; ship_name: string; company_id?: string }[];
    currentUserRoleId: number;
}

const ALL_ROLES = [
    { value: 1, label: "Super Admin" },
    { value: 2, label: "Company Admin" },
    { value: 3, label: "Ship Admin" },
    { value: 4, label: "Crew Member" }
];
// list of canonical ranks derived from RANK_PRIORITY
const STANDARD_RANKS = [
    // Top Management
    "Master", "Chief Engineer",
    // Deck Department
    "Chief Officer", "Second Officer", "Third Officer", "Deck Cadet",
    // Engine Department
    "Second Engineer", "Third Engineer", "Fourth Engineer", "Engine Cadet",
    // Technical/Electrical
    "Electrical Engineer", "Assistant Electrician",
    // Deck Ratings
    "Bosun", "AB", "OS", "Trainee OS",
    // Engine Ratings
    "Fitter", "Oiler", "Wiper",
    // Catering/Other
    "Cook", "Second Cook", "Steward", "Messman", "Other"
];
const INITIAL_FORM_STATE = {
    seafarer_id: '',
    full_name: '',
    rank: '',
    status: 'OnLeave',
    ship_id: '',
    company_id: '',
    role_id: 4,
    embarkation_date: '',
    disembarkation_date: ''
};

export const AddUserModal: React.FC<AddUserModalProps> = ({ isOpen, onClose, onSuccess, companies, ships, currentUserRoleId }) => {
    const [formData, setFormData] = useState(INITIAL_FORM_STATE);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [isCustomRank, setIsCustomRank] = useState(false);
    // Filter roles: Users can only assign a role_id GREATER THAN OR EQUAL TO their own
    const availableRoles = ALL_ROLES.filter(role => role.value >= currentUserRoleId);

    if (!isOpen) return null;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const value = e.target.name === 'role_id' ? Number(e.target.value) : e.target.value;
        setFormData(prev => ({ ...prev, [e.target.name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        if (!formData.seafarer_id || !formData.full_name || !formData.rank || !formData.company_id || !formData.ship_id) {
            setError("Please fill in all mandatory fields marked with an asterisk (*).");
            return;
        }

        setLoading(true);

        try {
            await createUser(formData);
            handleComplete();
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const availableModalShips = formData.company_id 
        ? ships.filter(s => String(s.company_id) === String(formData.company_id))
        : ships;

    const handleComplete = () => {
        setFormData(INITIAL_FORM_STATE);
        setIsCustomRank(false);
        setError(null);
        onSuccess();
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">

                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
                    <div className="flex items-center gap-3">
                        <div className="bg-blue-100 text-blue-600 p-2 rounded-lg"><UserPlus className="w-5 h-5" /></div>
                        <h2 className="text-lg font-bold text-slate-800">Add New User</h2>
                    </div>
                    <button onClick={onClose} className="p-2 text-slate-400 hover:bg-slate-200 hover:text-slate-600 rounded-full transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6">
                    {error && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm font-medium">
                            {error}
                        </div>
                    )}

                    <form id="addUserForm" onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-5">

                        <div className="md:col-span-2">
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">System Permissions <span className="text-red-500">*</span></label>
                            <select name="role_id" value={formData.role_id} onChange={handleChange} required className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
                                {availableRoles.map(role => (
                                    <option key={role.value} value={role.value}>{role.label}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Seafarer ID <span className="text-red-500">*</span></label>
                            <input type="text" name="seafarer_id" value={formData.seafarer_id} onChange={handleChange} required className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Full Name <span className="text-red-500">*</span></label>
                            <input type="text" name="full_name" value={formData.full_name} onChange={handleChange} required className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Current Status</label>
                            <select name="status" value={formData.status} onChange={handleChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
                                <option value="Offboard">OnLeave</option>
                                <option value="Onboard">Onboard</option>
                            </select>
                        </div>

                        <div className="md:col-span-2 border-t border-slate-100 mt-2 pt-4">
                            <h3 className="text-sm font-bold text-slate-800">Assignment Details</h3>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Company <span className="text-red-500">*</span></label>
                            <select name="company_id" value={formData.company_id} onChange={handleChange} required className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
                                <option value="">Select Company...</option>
                                {companies.map(c => <option key={c.company_id} value={c.company_id}>{c.company_name}</option>)}
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Ship <span className="text-red-500">*</span></label>
                            <select name="ship_id" value={formData.ship_id} onChange={handleChange} required className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
                                <option value="">Select Ship...</option>
                                {availableModalShips.map(s => <option key={s.ship_id} value={s.ship_id}>{s.ship_name}</option>)}
                            </select>
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Rank Title <span className="text-red-500">*</span></label>
                            <div className="flex flex-col gap-3">
                                <select
                                    name="rankDropdown"
                                    value={isCustomRank ? 'OTHER' : formData.rank}
                                    onChange={(e) => {
                                        if (e.target.value === 'OTHER') {
                                            setIsCustomRank(true);
                                            setFormData(prev => ({ ...prev, rank: '' })); // Clear so they can type
                                        } else {
                                            setIsCustomRank(false);
                                            setFormData(prev => ({ ...prev, rank: e.target.value }));
                                        }
                                    }}
                                    required={!isCustomRank}
                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                >
                                    <option value="">Select Rank...</option>
                                    {STANDARD_RANKS.map(rankName => (
                                        <option key={rankName} value={rankName.toUpperCase()}>
                                            {rankName}
                                        </option>
                                    ))}
                                </select>

                                {/* Input appears directly below when "Other" is selected */}
                                {isCustomRank && (
                                    <input
                                        type="text"
                                        name="rank"
                                        value={formData.rank}
                                        onChange={(e) => setFormData(prev => ({ ...prev, rank: e.target.value.toUpperCase() }))}
                                        placeholder="Type custom rank here..."
                                        required
                                        autoFocus
                                        className="w-full px-4 py-2 bg-white border border-blue-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none animate-in fade-in slide-in-from-top-2"
                                    />
                                )}
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Embarkation Date <span className="text-slate-400 font-normal">(Optional)</span></label>
                            <input type="date" name="embarkation_date" value={formData.embarkation_date} onChange={handleChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Disembarkation Date <span className="text-slate-400 font-normal">(Optional)</span></label>
                            <input type="date" name="disembarkation_date" value={formData.disembarkation_date} onChange={handleChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                        </div>
                    </form>
                </div>

                <div className="flex items-center justify-between px-6 py-4 bg-slate-50 border-t border-slate-100">
                    <div className="text-xs text-slate-500"><span className="text-red-500">*</span> Mandatory fields</div>
                    <div className="flex items-center gap-3">
                        <button onClick={onClose} type="button" className="px-5 py-2 text-sm font-bold text-slate-600 hover:bg-slate-200 rounded-lg transition-colors">
                            Cancel
                        </button>
                        <button form="addUserForm" type="submit" disabled={loading} className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-sm font-bold rounded-lg shadow-sm transition-colors flex items-center gap-2">
                            {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : null}
                            {loading ? 'Creating...' : 'Create User'}
                        </button>
                    </div>
                </div>

            </div>
        </div>
    );
};