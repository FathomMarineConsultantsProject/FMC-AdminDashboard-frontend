import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { fetchAllCompanies, Company } from "../features/ships/api";
import axios from "axios";

const Ships = () => {
  const navigate = useNavigate();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const [userRole] = useState<string>(() =>
    (localStorage.getItem("role") || "").toLowerCase().trim()
  );

  const isSuperAdmin = userRole === "super_admin" || userRole === "superadmin";
  const isAdmin = userRole === "admin";
  const canEditCompany = isSuperAdmin || isAdmin;

  useEffect(() => {
    const getCompanies = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchAllCompanies();
        setCompanies(data);
      } catch (err: unknown) {
        if (axios.isAxiosError(err)) {
          setError(err.response?.data?.error || "Failed to load fleet data.");
        } else {
          setError("An unexpected error occurred.");
        }
      } finally {
        setLoading(false);
      }
    };
    getCompanies();
  }, []);

  const filteredCompanies = companies.filter(
    (c) =>
      c.company_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.company_id?.toString().toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8 bg-white">
        <div className="bg-white p-8 rounded-lg shadow-sm border border-red-200 text-center max-w-md">
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Sync Error</h2>
          <p className="text-slate-600 text-[16px] mb-6">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full p-4 space-y-4 bg-white font-sans">
      {/* Header */}
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-[38px] font-bold text-slate-900">
          Companies and Ships
        </h1>
      </div>

      {/* Search + Add Button */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex justify-between items-end gap-4">
        <div className="flex-1 max-w-xl">
          <label className="block text-[18px] font-bold mb-2">
            Search Company
          </label>
          <input
            type="text"
            placeholder="Search by name or ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-5 py-4 border rounded-lg text-[18px]"
          />
        </div>

        {isSuperAdmin && (
          <button
            onClick={() => navigate("/ships/addCompany")}
            className="
              inline-flex items-center gap-3
              bg-blue-600 hover:bg-blue-700
              text-white font-bold text-[19px]
              px-10 py-5 rounded-xl
              shadow-lg hover:-translate-y-0.5
              transition-all
            "
          >
            <span className="text-[24px]">＋</span>
            Add New Company
          </button>
        )}
      </div>

      {/* Company Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filteredCompanies.map((company) => (
          <div
            key={company.company_id}
            className="bg-white rounded-xl border shadow-sm p-6"
          >
            <div className="flex justify-between items-start gap-4">
              <h3 className="text-[24px] font-extrabold">
                {company.company_name}
              </h3>

              <div className="flex gap-3">
                <ActionButton
                  label="View Ships"
                  icon="🔍"
                  onClick={() =>
                    navigate(`/ships/manageShip/${company.company_id}`)
                  }
                />
                <ActionButton
                  label="Add Ships"
                  icon="🛳️"
                  onClick={() =>
                    navigate(`/ships/manageShip/${company.company_id}/addShip`)
                  }
                />
                {canEditCompany && (
                  <ActionButton
                    label="Edit"
                    icon="✏️"
                    onClick={() =>
                      navigate(`/ships/editCompany/${company.company_id}`)
                    }
                  />
                )}
              </div>
            </div>

            <div className="mt-5 space-y-3 text-[18px] leading-relaxed">
              <p><b>Role:</b> {company.role}</p>
              <p><b>Regional Address:</b> {company.regional_address}</p>
              <p><b>ISM Address:</b> {company.ism_address}</p>
              <p><b>Type:</b> {company.type}</p>
              <p><b>Contact Person Name:</b> {company.contact_person_name}</p>
              <p><b>Phone Number:</b> {company.phone_no}</p>
              <p><b>Email ID:</b> {company.email}</p>
              <p><b>Username:</b> {company.username}</p>
              <p><b>Password:</b> {company.password_hash}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* Reusable attractive button (BIGGER FONT) */
const ActionButton = ({
  label,
  icon,
  onClick,
}: {
  label: string;
  icon: string;
  onClick: () => void;
}) => (
  <button
    onClick={onClick}
    className="
      inline-flex items-center gap-2
      bg-blue-600 hover:bg-blue-700
      text-white font-bold text-[18px]
      px-6 py-4 rounded-lg
      shadow-lg hover:-translate-y-0.5
      transition-all
      min-w-[140px]
    "
  >
    <span className="text-[22px]">{icon}</span>
    {label}
  </button>
);

export default Ships;
