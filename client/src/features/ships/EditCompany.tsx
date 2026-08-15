import { useState, useEffect, ChangeEvent, FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import {
  editCompany,
  fetchCompanyById,
} from "./api";
import { CompanyData, BackendCompanyResponse } from "@/types/company";
const EditCompany = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const userRole = localStorage.getItem("role")?.toLowerCase().trim() || "";
  const isSuperAdmin = userRole === "super_admin" || userRole === "superadmin";

  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [company, setCompany] = useState<CompanyData>({
    companyName: "",
    addressRegional: "",
    addressIsm: "",
    role: "",
    shipType: "",
    personOfContact: "",
    phoneNumber: "",
    email: "",
    username: "",
    password: "",
  });

  useEffect(() => {
    const loadData = async () => {
      if (!id) return;
      try {
        setLoading(true);
        setError(null);
        const data =
          (await fetchCompanyById(id)) as unknown as BackendCompanyResponse;

        setCompany({
          companyName: data.company_name || "",
          addressRegional: data.regional_address || "",
          addressIsm: data.ism_address || "",
          role: data.role || "",
          shipType: data.type || "",
          personOfContact: data.contact_person_name || "",
          phoneNumber: data.phone_no || "",
          email: data.email || "",
          username: data.username  || "",
          password: "",
        });
      } catch (err: unknown) {
        if (axios.isAxiosError(err)) {
          setError(err.response?.data?.error || "Failed to load data");
        } else {
          setError("An unexpected error occurred");
        }
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [id]);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setCompany((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!id) return;
    
    try {
      setLoading(true);

      // 1. Create a copy of your form state to send as the payload
      const payload: any = { ...company };

      // 2. 🚨 If the password field is empty, delete it from the payload!
      // This allows the backend COALESCE to safely keep the existing password.
      if (!payload.password || payload.password.trim() === "") {
        delete payload.password;
      }

      // 3. (Optional but recommended) If username is empty, don't send it either
      if (!payload.username || payload.username.trim() === "") {
        delete payload.username;
      }

      // 4. Send the cleaned payload to your new PATCH endpoint
      await editCompany(id, payload);
      
      // Navigate back to the companies/ships list on success
      navigate("/ships"); 
      
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.error || "Failed to update organization");
      } else {
        setError("An unexpected error occurred");
      }
    } finally {
      setLoading(false);
    }
  };

  /* Thinner controls */
  const labelStyle = "block text-sm font-medium text-black mb-1.5 pl-1";
  const inputStyle =
    "w-full h-10 px-1 bg-white border border-slate-200 rounded-md text-sm text-black outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition";
  const selectStyle = inputStyle;

  return (
    
    <div className="min-h-screen bg-slate-50 py-10 px-4 font-sans">
      
      
      <div className="mx-auto w-full max-w-xl bg-white border border-slate-200 rounded-xl shadow-sm p-8">
        
        {/* Title */}
        <h1 className="text-3xl font-medium text-slate-900 mb-6 tracking-tight">
          Edit Organization
        </h1>

        {/* Error */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-md text-sm font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Role */}
          <div>
            <label className={labelStyle}>Role</label>
            <select
              name="role"
              value={company.role}
              onChange={handleChange}
              className={selectStyle}
            >
              <option value="Owner">Owner</option>
              <option value="Manager">Manager</option>
              <option value="Technical Manager">Technical Manager</option>
              <option value="Ship Owner">Ship Owner</option>
            </select>
          </div>

          <div>
            <label className={labelStyle}>Regional Address</label>
            <input
              type="text"
              name="addressRegional"
              value={company.addressRegional}
              onChange={handleChange}
              className={inputStyle}
            />
          </div>

          <div>
            <label className={labelStyle}>ISM Address</label>
            <input
              type="text"
              name="addressIsm"
              value={company.addressIsm}
              onChange={handleChange}
              className={inputStyle}
            />
          </div>

          <div>
            <label className={labelStyle}>Type</label>
            <input
              type="text"
              name="shipType"
              value={company.shipType}
              onChange={handleChange}
              className={inputStyle}
            />
          </div>

          <div>
            <label className={labelStyle}>Contact Person Name</label>
            <input
              type="text"
              name="personOfContact"
              value={company.personOfContact}
              onChange={handleChange}
              className={inputStyle}
            />
          </div>

          <div>
            <label className={labelStyle}>Phone Number</label>
            <input
              type="text"
              name="phoneNumber"
              value={company.phoneNumber}
              onChange={handleChange}
              className={inputStyle}
            />
          </div>

          <div>
            <label className={labelStyle}>Email ID</label>
            <input
              type="email"
              name="email"
              value={company.email}
              onChange={handleChange}
              className={inputStyle}
            />
          </div>
          {/* --- SUPERADMIN ONLY: CREDENTIALS --- */}
          {isSuperAdmin && (
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-4 mt-2">
              <h3 className="text-sm font-bold text-slate-800 border-b border-slate-200 pb-2">
                Admin Credentials
              </h3>
              
              <div>
                <label className={labelStyle}>Admin Username</label>
                <input
                  type="text"
                  name="username"
                  value={company.username}
                  onChange={handleChange}
                  className={inputStyle}
                  placeholder="Leave blank to keep unchanged"
                />
              </div>

              <div>
                <label className={labelStyle}>New Admin Password</label>
                <input
                  type="text"
                  name="password"
                  value={company.password}
                  onChange={handleChange}
                  className={inputStyle}
                  placeholder="Type to set a new password..."
                />
                <p className="text-xs text-slate-500 mt-1">
                  Leave blank unless you want to change the current password.
                </p>
              </div>
            </div>
          )}
          {/* Footer */}
          <div className="pt-4 flex items-center justify-between border-t border-slate-100">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="text-blue-600 hover:text-blue-700 text-sm font-semibold"
            >
              ← Back
            </button>

            <button
              type="submit"
              disabled={loading}
              className="
                h-11 px-8 rounded-md
                bg-[#3B82F6] hover:bg-blue-600
                text-white text-base font-semibold
                shadow-sm transition-all
                disabled:opacity-60 disabled:cursor-not-allowed
              "
            >
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditCompany;
