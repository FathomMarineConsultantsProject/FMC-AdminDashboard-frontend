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

  /* Thinner controls */
  const labelStyle = "block text-sm font-semibold text-black mb-1.5";
  const inputStyle =
    "w-full h-10 px-4 bg-white border border-slate-200 rounded-md text-sm text-black outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition";
  const selectStyle = inputStyle;

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto w-full max-w-lg px-6 pt-6 pb-6">
        {/* Title */}
        <h1 className="text-2xl font-extrabold text-black mb-4">
          Edit Organization
        </h1>

        {/* Error */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-md text-sm font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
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

          {/* Footer */}
          <div className="pt-2 flex items-center justify-between">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              ← Back
            </button>

            <button
              type="submit"
              disabled={loading}
              className="
                h-10 px-7 rounded-md
                bg-[#2563EB] hover:bg-blue-700
                text-white text-sm font-semibold
                shadow-sm transition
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
