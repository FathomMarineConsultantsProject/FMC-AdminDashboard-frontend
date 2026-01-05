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

  const filteredCompanies = companies
    .filter(
      (c) =>
        c.company_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.company_id?.toString().toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      const dateA = a.updated_at ? new Date(a.updated_at).getTime() : 0;
      const dateB = b.updated_at ? new Date(b.updated_at).getTime() : 0;
      return dateB - dateA;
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
        <div className="max-w-md w-full rounded-lg p-5 text-center border border-slate-200 shadow-sm">
          <h2 className="text-lg font-bold text-black mb-1">Sync Error</h2>
          <p className="text-sm text-black">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white p-4 sm:p-5 space-y-4">
      {/* Header */}
      <div className="pb-2">
        <h1 className="text-2xl font-extrabold text-black">Companies and Ships</h1>
      </div>

      {/* Search + Add */}
      <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row gap-4 sm:items-end sm:justify-between">
        <div className="flex-1 max-w-xl">
          <label className="block text-sm font-bold mb-2 text-black">
            Search Company
          </label>
          <input
            type="text"
            placeholder="Search by name or ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="
              w-full px-4 py-3 rounded-md text-sm
              bg-white text-black
              border border-slate-300
              focus:outline-none focus:ring-2 focus:ring-blue-200
            "
          />
        </div>

        {isSuperAdmin && (
          <button
            onClick={() => navigate("/ships/addCompany")}
            className="
              bg-blue-600 hover:bg-blue-700
              text-white font-bold text-sm
              px-6 py-3 rounded-md
              shadow-sm transition
              w-full sm:w-auto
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
              w-full
              bg-white rounded-lg
              border border-slate-200
              shadow-sm
              p-5
              overflow-hidden
            "
          >
            {/* Name + Buttons */}
            <div className="flex items-start gap-4 w-full">
              {/* Company name can wrap but stays within card */}
              <h3 className="text-l font-bold text-black leading-tight break-words">
                {company.company_name}
              </h3>

              {/* Buttons at the end (fixed size) */}
              <div className="ml-auto shrink-0 flex items-start gap-2">
                <ActionButton
                  icon="🔍"
                  top="View"
                  bottom="Ships"
                  onClick={() => navigate(`/ships/manageShip/${company.company_id}`)}
                />

                {canAddShip && (
                  <ActionButton
                    icon="🛳️"
                    top="Add"
                    bottom="Ships"
                    onClick={() =>
                      navigate(`/ships/manageShip/${company.company_id}/addShip`)
                    }
                  />
                )}

                {canEditCompany && (
                  <ActionButton
                    icon="✏️"
                    top="Edit"
                    bottom=""
                    onClick={() => navigate(`/ships/editCompany/${company.company_id}`)}
                  />
                )}
              </div>
            </div>

            {/* Details: WRAPS inside card (no expanding) */}
            <div className="mt-5 space-y-1 text-[16px] text-black leading-relaxed">
              <Detail label="Role" value={company.role} />
              <Detail label="Regional Address" value={company.regional_address} />
              <Detail label="ISM Address" value={company.ism_address} />
              <Detail label="Type" value={company.type} />
              <Detail label="Contact Person Name" value={company.contact_person_name} />
              <Detail label="Phone Number" value={company.phone_no} />
              <Detail label="Email ID" value={company.email} />
              <Detail label="Username" value={company.username} />

              {/* IMPORTANT: password wraps even if it's a long hash */}
              <Detail label="Password" value={company.password_hash} wrapStrong />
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

/* Detail Row (WRAPS inside card) */
const Detail = ({
  label,
  value,
  wrapStrong,
}: {
  label: string;
  value: unknown;
  wrapStrong?: boolean;
}) => (
  <p className="flex items-start gap-2">
    <span className="font-extrabold shrink-0">{label}:</span>

    {/* Wrap behavior:
        - normal fields: break-words
        - passwords/hashes: break-all (break anywhere) */}
    <span
      className={[
        "font-normal min-w-0",
        wrapStrong ? "break-all" : "break-words",
      ].join(" ")}
    >
      {toDisplayValue(value)}
    </span>
  </p>
);

/* Screenshot-like buttons */
const ActionButton = ({
  icon,
  top,
  bottom,
  onClick,
}: {
  icon: string;
  top: string;
  bottom: string;
  onClick: () => void;
}) => (
  <button
    onClick={onClick}
    className="
      w-[80px] h-[70px]
      rounded-lg
      bg-[#3B82F6] hover:bg-[#2563EB]
      text-white
      shadow-md
      transition
      flex flex-col items-center justify-center
      text-[16px]
      leading-tight
    "
  >
    <div className="flex items-center gap-2">
      <span className="text-[18px]">{icon}</span>
      <span>{top}</span>
    </div>
    <div className="-mt-0.5">{bottom ? bottom : <span>&nbsp;</span>}</div>
  </button>
);

export default Ships;
