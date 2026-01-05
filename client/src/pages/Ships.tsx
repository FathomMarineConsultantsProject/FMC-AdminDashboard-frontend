import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { fetchAllCompanies, Company } from "../features/ships/api";
import axios from "axios";

interface ApiErrorResponse {
  error: string;
}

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
  const canAddShip = isSuperAdmin || isAdmin;

  useEffect(() => {
    const getCompanies = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchAllCompanies();
        setCompanies(data);
      } catch (err: unknown) {
        if (axios.isAxiosError<ApiErrorResponse>(err)) {
          setError(err.response?.data?.error || "Failed to load data.");
        } else {
          setError("Unexpected error occurred.");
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
  ).sort((a, b) => {
    // Handle potential null/undefined values by defaulting to an old date
    const dateA = a.updated_at ? new Date(a.updated_at).getTime() : 0;
    const dateB = b.updated_at ? new Date(b.updated_at).getTime() : 0;
    
    return dateB - dateA; // Descending order: Newest update at the top
  });

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-white">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-white px-4">
        <div className="max-w-md w-full rounded-xl p-5 text-center shadow-md">
          <h2 className="text-lg font-semibold text-black mb-1">Sync Error</h2>
          <p className="text-sm text-black">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-5 space-y-4">
      {/* Header */}
      <div className="pb-3">
        <h1 className="text-xl sm:text-2xl font-bold text-black">
          Companies and Ships
        </h1>
      </div>

      {/* Search + Add */}
      <div className="bg-white p-4 rounded-xl shadow-sm flex flex-col sm:flex-row gap-4 sm:items-end sm:justify-between">
        <div className="flex-1 max-w-xl">
          <label className="block text-sm font-semibold mb-1 text-black">
            Search Company
          </label>
          <input
            type="text"
            placeholder="Search by name or ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="
              w-full px-4 py-3 rounded-lg text-sm
              bg-slate-50 text-black
              focus:outline-none focus:ring-2 focus:ring-blue-200
            "
          />
        </div>

        {isSuperAdmin && (
          <button
            onClick={() => navigate("/ships/addCompany")}
            className="
              bg-blue-600 hover:bg-blue-700
              text-white font-semibold text-sm
              px-7 py-3 rounded-xl
              shadow-md transition
            "
          >
            ＋ Add New Company
          </button>
        )}
      </div>

      {/* Company Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filteredCompanies.map((company) => (
          <div
            key={company.company_id}
            className="
              bg-white rounded-2xl
              shadow-md
              p-5
            "
          >
            {/* Title + Buttons */}
            <div className="flex flex-col lg:flex-row lg:justify-between lg:items-start gap-3">
              <h3 className="text-xl font-extrabold text-black">
                {company.company_name}
              </h3>

              <div className="flex flex-wrap gap-2">
                <ActionButton
                  label="View Ships"
                  icon="🔍"
                  onClick={() =>
                    navigate(`/ships/manageShip/${company.company_id}`)
                  }
                />
                {canAddShip &&(
                <ActionButton
                  label="Add Ships"
                  icon="🛳️"
                  onClick={() =>
                    navigate(`/ships/manageShip/${company.company_id}/addShip`)
                  }
                />
                )}
                {canEditCompany && (
                  <ActionButton
                    label="Edit Company"
                    icon="✏️"
                    onClick={() =>
                      navigate(`/ships/editCompany/${company.company_id}`)
                    }
                  />
                )}
              </div>
            </div>

            {/* Details */}
            <div className="mt-4 space-y-2 text-base text-black">
              <Detail label="Role" value={company.role} />
              <Detail label="Regional Address" value={company.regional_address} />
              <Detail label="ISM Address" value={company.ism_address} />
              <Detail label="Type" value={company.type} />
              <Detail label="Contact Person Name" value={company.contact_person_name} />
              <Detail label="Phone Number" value={company.phone_no} />
              <Detail label="Email ID" value={company.email} />
              <Detail label="Username" value={company.username} />
              <Detail label="Password" value={company.password_hash} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const toDisplayValue = (value: unknown): string => {
  if (value === null || value === undefined) return "—";
  if (typeof value === "string") return value.trim() === "" ? "—" : value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (value instanceof Date) return value.toISOString();
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
};

/* Detail Row (no any) */
const Detail = ({ label, value }: { label: string; value: unknown }) => (
  <p className="flex items-start gap-2">
    <span className="font-semibold shrink-0">{label}:</span>
    <span className="font-normal min-w-0 overflow-x-auto whitespace-nowrap">
      {toDisplayValue(value)}
    </span>
  </p>
);

/* Action Button */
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
      bg-blue-500 hover:bg-blue-600
      text-white font-semibold text-sm
      px-5 py-2.5 rounded-xl
      shadow-md transition
    "
  >
    <span className="text-base">{icon}</span>
    {label}
  </button>
);

export default Ships;
