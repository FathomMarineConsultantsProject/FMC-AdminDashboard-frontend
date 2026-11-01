import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { fetchAllCompaniesPagination } from "../features/ships/api";
import { Company } from "@/types/company";
import axios from "axios";
import { bulkUpdateCrewStatus } from "@/features/crew/api";



const Ships = () => {
  const navigate = useNavigate();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(50);
  const [totalItems, setTotalItems] = useState(0);

  //Debounced Search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setCurrentPage(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // --- Fetch Data ---
  useEffect(() => {
    const getCompanies = async () => {
      try {
        setLoading(true);
        setError(null);

        // Pass pagination params to API
        const data = await fetchAllCompaniesPagination(currentPage, itemsPerPage, debouncedSearch);

        // Handle response
        setCompanies(data.rows || []);
        setTotalItems(data.total || 0);

      } catch (err: unknown) {
        if (axios.isAxiosError(err)) {
          setError(err.response?.data?.error || "Failed to load data.");
        } else {
          setError("Unexpected error occurred.");
        }
      } finally {
        setLoading(false);
      }
    };
    getCompanies();
  }, [currentPage, itemsPerPage, debouncedSearch]);

  const totalPages = Math.ceil(totalItems / itemsPerPage);

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const [userRole] = useState<string>(() =>
    (localStorage.getItem("role") || "").toLowerCase().trim()
  );

  const isSuperAdmin = userRole === "super_admin" || userRole === "superadmin";
  const isAdmin = userRole === "admin";
  const canEditCompany = isSuperAdmin || isAdmin;
  const canAddShip = isSuperAdmin || isAdmin;
  

  {/** 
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
  */}



  const handleCompanyStatusToggle = async (company: Company) => {
    if (!isSuperAdmin || !company.user_id) {
      setError("Company admin account not found.");
      return;
    }

    const isCurrentlyActive =
      company.user_status?.toLowerCase() === "onboard";

    const nextStatus = isCurrentlyActive ? "Paused" : "Active";

    try {
      setError(null);

      await bulkUpdateCrewStatus(
        [String(company.user_id)],
        nextStatus
      );

      setCompanies((prev) =>
        prev.map((item) =>
          item.company_id === company.company_id
            ? {
              ...item,
              user_status:
                nextStatus === "Active" ? "onboard" : "offboard",
            }
            : item
        )
      );
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ||
          err.response?.data?.error ||
          "Failed to update admin status."
        );
      } else {
        setError("Failed to update admin status.");
      }
    }
  };


  if (loading && companies.length === 0) {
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
      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
          {error}
        </div>
      )}

      {/* Company Cards */}
<div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
  {[...companies]
  .sort((a, b) =>
    (a.company_name || "").localeCompare(
      b.company_name || "",
      undefined,
      { sensitivity: "base" }
    )
  )
  .map((company: Company) => {
    const isAdminActive =
      company.user_status?.toLowerCase() === "onboard";

    return (
      <div
        key={company.company_id}
        className="w-full bg-white rounded-lg border border-slate-200 shadow-sm p-5 overflow-hidden"
      >
        {/* Company Name, Status and Actions */}
        <div className="flex items-start gap-4 w-full">
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-bold text-black leading-tight break-words">
              {company.company_name}
            </h3>

            {/* Admin Status - Super Admin Only */}
            {isSuperAdmin && (
              <div className="flex flex-wrap items-center gap-3 mt-3">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    isAdminActive
                      ? "bg-green-100 text-green-700"
                      : "bg-amber-100 text-amber-700"
                  }`}
                >
                  {isAdminActive ? "Active" : "Paused"}
                </span>

                <button
                  type="button"
                  disabled={!company.user_id}
                  onClick={() => handleCompanyStatusToggle(company)}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isAdminActive ? "Pause" : "Activate"}
                </button>
              </div>
            )}
          </div>

          {/* Company Actions */}
          <div className="shrink-0 flex flex-wrap items-start justify-end gap-2">
            <ActionButton
              icon="🔍"
              top="View"
              bottom="Ships"
              onClick={() =>
                navigate(`/ships/manageShip/${company.company_id}`)
              }
            />

            {canAddShip && (
              <ActionButton
                icon="🛳️"
                top="Add"
                bottom="Ships"
                onClick={() =>
                  navigate(
                    `/ships/manageShip/${company.company_id}/addShip`
                  )
                }
              />
            )}

            {canEditCompany && (
              <ActionButton
                icon="✏️"
                top="Edit"
                bottom=""
                onClick={() =>
                  navigate(`/ships/editCompany/${company.company_id}`)
                }
              />
            )}
          </div>
        </div>

        {/* Company Details */}
        <div className="mt-5 space-y-1 text-base text-black leading-relaxed">
          <Detail label="Role" value={company.role} />

          <Detail
            label="Regional Address"
            value={company.regional_address}
          />

          <Detail
            label="ISM Address"
            value={company.ism_address}
          />

          <Detail label="Type" value={company.type} />

          <Detail
            label="Contact Person Name"
            value={company.contact_person_name}
          />

          <Detail label="Phone Number" value={company.phone_no} />

          <Detail label="Email ID" value={company.email} />

          <Detail label="Username" value={company.username} />

          <Detail
            label="Password"
            value={company.admin_password}
            wrapStrong
          />
        </div>
      </div>
    );
  })}
</div>
      {/* Pagination Controls (Consistent with Crew Page) */}
      {totalItems > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between px-4 py-4 border-t border-slate-200 bg-slate-50 rounded-lg gap-4">
          <div className="text-sm text-slate-600 text-center sm:text-left">
            Showing <span className="font-bold text-slate-900">{((currentPage - 1) * itemsPerPage) + 1}</span> to{' '}
            <span className="font-bold text-slate-900">{Math.min(currentPage * itemsPerPage, totalItems)}</span> of{' '}
            <span className="font-bold text-slate-900">{totalItems}</span> results
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handlePageChange(Math.max(currentPage - 1, 1))}
              disabled={currentPage === 1}
              className="group flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
              <span>Previous</span>
            </button>

            <span className="hidden sm:inline-flex px-4 py-2 bg-slate-100 text-slate-600 text-sm font-semibold rounded-lg border border-slate-200">
              Page {currentPage} / {totalPages}
            </span>
            <span className="sm:hidden text-sm font-medium text-slate-600">
              {currentPage} / {totalPages}
            </span>

            <button
              onClick={() => handlePageChange(Math.min(currentPage + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="group flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm"
            >
              <span>Next</span>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
            </button>
          </div>
        </div>
      )}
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

const Detail = ({
  label,
  value,
  wrapStrong,
}: {
  label: string;
  value: unknown;
  wrapStrong?: boolean;
}) => (
  <div className="mb-1">
    <span className="font-extrabold mr-2">{label}:</span>
    <span
      className={[
        "font-normal text-black",
        wrapStrong ? "break-all" : "break-words",
      ].join(" ")}
    >
      {toDisplayValue(value)}
    </span>
  </div>
);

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