import React, { useState, ChangeEvent, FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { registerCompany } from "./api";
import axios from "axios";

interface CompanyData {
  companyName: string;
  addressRegional: string;
  addressIsm: string;
  role: string;
  shipType: string;
  personOfContact: string;
  phoneNumber: string;
  email: string;
  username: string;
  password: string;
}

const AddCompany = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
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

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setCompany((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await registerCompany(company);
      navigate("/ships");
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.error || "Failed to register company");
      } else {
        setError("An unexpected error occurred");
      }
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full px-5 py-3.5 bg-white border border-slate-300 rounded-md text-base text-slate-800 placeholder-slate-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition";

  const labelClass = "text-base font-medium text-slate-800 mb-1 block";

  return (
    <div className="min-h-screen bg-white py-6 px-4 font-sans">
      <div className="max-w-5xl mx-auto">
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm px-10 py-8">
          {/* Header */}
          <div className="flex items-center justify-center gap-3 mb-6">
            <span className="text-3xl font-bold text-purple-600">+</span>
            <h1 className="text-3xl font-bold text-slate-900">Add Company</h1>
          </div>

          {error && (
            <div className="mb-4 p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-md">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
              <div className="space-y-2">
                <label className={labelClass}>Company Name</label>
                <input
                  name="companyName"
                  value={company.companyName}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Enter company name"
                />
              </div>

              <div className="space-y-2">
                <label className={labelClass}>Address (Regional)</label>
                <input
                  name="addressRegional"
                  value={company.addressRegional}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Enter regional address"
                />
              </div>

              <div className="space-y-2">
                <label className={labelClass}>Address (ISM)</label>
                <input
                  name="addressIsm"
                  value={company.addressIsm}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Enter ISM address"
                />
              </div>

              <div className="space-y-2">
                <label className={labelClass}>Role</label>
                <select
                  name="role"
                  value={company.role}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="">-- Select Role --</option>
                  <option value="Ship Owner">Ship Owner</option>
                  <option value="Manager">Manager</option>
                  <option value="Technical Manager">Technical Manager</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className={labelClass}>Type of Ship</label>
                <input
                  name="shipType"
                  value={company.shipType}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="e.g. Container"
                />
              </div>

              <div className="space-y-2">
                <label className={labelClass}>Contact Person Name</label>
                <input
                  name="personOfContact"
                  value={company.personOfContact}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Enter full name"
                />
              </div>

              <div className="space-y-2">
                <label className={labelClass}>Phone Number</label>
                <input
                  name="phoneNumber"
                  value={company.phoneNumber}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Enter phone number"
                />
              </div>

              <div className="space-y-2">
                <label className={labelClass}>Email ID</label>
                <input
                  name="email"
                  value={company.email}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="email@domain.com"
                />
              </div>

              {/* Username */}
              <div className="space-y-2">
                <label className={labelClass}>Username</label>
                <input
                  name="username"
                  value={company.username}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Enter username"
                />
              </div>

              {/* Password */}
              <div className="space-y-2">
                <label className={labelClass}>Password</label>
                <input
                  type="password"
                  name="password"
                  value={company.password}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Enter password"
                />
              </div>
            </div>

            <div className="mt-7 flex flex-col items-center gap-4">
              <button
                type="submit"
                disabled={loading}
                className="
                  inline-flex items-center justify-center
                  px-10 py-3 rounded-md
                  bg-red-500 hover:bg-red-600 active:bg-red-700
                  text-white text-base font-medium
                  transition disabled:opacity-60
                  shadow-sm
                "
              >
                {loading ? "Processing..." : "Add Company"}
              </button>

              <button
                type="button"
                onClick={() => navigate(-1)}
                className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 text-sm font-medium"
              >
                <span className="inline-flex items-center justify-center w-5 h-5 rounded bg-blue-500 text-white text-xs">
                  ←
                </span>
                Back to Company List
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddCompany;
