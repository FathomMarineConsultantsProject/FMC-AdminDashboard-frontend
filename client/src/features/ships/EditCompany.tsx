import React, { useState, useEffect, ChangeEvent, FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import {
  editCompany,
  fetchCompanyById,
  CompanyData,
  BackendCompanyResponse,
} from "./api";

const EditCompany = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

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

        const data = (await fetchCompanyById(
          id
        )) as unknown as BackendCompanyResponse;

        setCompany({
          companyName: data.company_name || "",
          addressRegional: data.regional_address || "",
          addressIsm: data.ism_address || "",
          role: data.role || "",
          shipType: data.type || "",
          personOfContact: data.contact_person_name || "",
          phoneNumber: data.phone_no || "",
          email: data.email || "",
          username: data.username || "",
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

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setCompany((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!id) return;
    try {
      setLoading(true);
      await editCompany(id, company);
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

  // ✅ BLUE THEME STYLES
  const labelStyle =
    "text-[11px] font-semibold text-slate-500 uppercase tracking-widest mb-2 block";

  const inputStyle =
    "w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-base text-slate-900 placeholder-slate-400 outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition";

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 font-sans">
      {/* Header */}
      <div className="max-w-4xl mx-auto mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900 tracking-tight">
            Edit Organization
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Update profile details for{" "}
            <span className="font-semibold text-slate-700">
              {company.companyName || "Partner"}
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate(-1)}
          className="text-sm font-medium text-blue-500 hover:text-blue-700 transition-colors"
        >
          ← Back to List
        </button>
      </div>

      {/* Card */}
      <div className="max-w-4xl mx-auto bg-white border border-slate-200 rounded-3xl shadow-sm">
        <form onSubmit={handleSubmit} className="px-8 py-8 space-y-6">
          {error && (
            <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm font-medium flex items-center justify-between">
              <span>{error}</span>
              <button
                type="button"
                onClick={() => setError(null)}
                className="text-red-500 hover:text-red-700 font-semibold"
              >
                ✕
              </button>
            </div>
          )}

          {/* ✅ 2-column layout */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-6">
            <div>
              <label className={labelStyle}>Partner Role</label>
              <select
                name="role"
                value={company.role}
                onChange={handleChange}
                className={inputStyle}
              >
                <option value="Owner">Owner</option>
                <option value="Manager">Manager</option>
                <option value="Technical Manager">Technical Manager</option>
                <option value="Ship Owner">Ship Owner</option>
              </select>
            </div>

            <div>
              <label className={labelStyle}>Vessel Type Focus</label>
              <input
                type="text"
                name="shipType"
                value={company.shipType}
                onChange={handleChange}
                className={inputStyle}
                placeholder="e.g. Container / Tanker"
              />
            </div>

            <div>
              <label className={labelStyle}>Regional Address</label>
              <input
                type="text"
                name="addressRegional"
                value={company.addressRegional}
                onChange={handleChange}
                className={inputStyle}
                placeholder="Enter regional address"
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
                placeholder="Enter ISM address"
              />
            </div>

            <div>
              <label className={labelStyle}>Primary Contact Person</label>
              <input
                type="text"
                name="personOfContact"
                value={company.personOfContact}
                onChange={handleChange}
                className={inputStyle}
                placeholder="Enter full name"
              />
            </div>

            <div>
              <label className={labelStyle}>Business Phone</label>
              <input
                type="text"
                name="phoneNumber"
                value={company.phoneNumber}
                onChange={handleChange}
                className={inputStyle}
                placeholder="+91-9000000000"
              />
            </div>

            {/* ✅ Full width email (looks better) */}
            <div className="md:col-span-2">
              <label className={labelStyle}>Official Email Address</label>
              <input
                type="email"
                name="email"
                value={company.email}
                onChange={handleChange}
                className={inputStyle}
                placeholder="email@domain.com"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="pt-6 border-t border-slate-200 flex items-center justify-between">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="text-sm font-semibold text-slate-500 hover:text-slate-700 transition"
            >
              Discard Changes
            </button>

            <button
              type="submit"
              disabled={loading}
              className="
                px-12 py-3.5 rounded-xl
                bg-blue-600 hover:bg-blue-700 active:bg-blue-800
                text-white text-sm font-semibold
                tracking-widest uppercase
                shadow-md shadow-blue-600/25
                transition disabled:opacity-60 disabled:cursor-not-allowed
                flex items-center gap-2
              "
            >
              {loading ? (
                <>
                  <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditCompany;
