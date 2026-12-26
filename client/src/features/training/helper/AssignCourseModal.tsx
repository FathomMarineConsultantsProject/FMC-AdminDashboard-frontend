import React, {
    useState,
    useEffect,
    useMemo
} from 'react';

import { getDecodedToken } from '@/config/auth';
import { fetchShipOptions } from '@/features/crew/api';
import { Ships } from '@/types/ship';
import { assignCourseToShips } from '../api';

// =====================================================
// TYPES
// =====================================================

type ShipWithCompany = Ships & {
    company_id?: string | null;
    company_name?: string | null;
};

interface CompanyShipGroup {
    companyId: string;
    companyName: string;
    ships: ShipWithCompany[];
}

interface AssignCourseModalProps {
    isOpen: boolean;
    onClose: () => void;
    courseId: number;
    courseTitle?: string;
}

// =====================================================
// MAIN COMPONENT
// =====================================================

const AssignCourseModal: React.FC<AssignCourseModalProps> = ({
    isOpen,
    onClose,
    courseId,
    courseTitle
}) => {

    const [availableShips, setAvailableShips] =
        useState<ShipWithCompany[]>([]);

    const [selectedShipIds, setSelectedShipIds] =
        useState<number[]>([]);

    // Loading & Feedback States
    const [isFetchingShips, setIsFetchingShips] =
        useState(false);

    const [isAssigning, setIsAssigning] =
        useState(false);

    const [error, setError] =
        useState<string | null>(null);

    const [success, setSuccess] =
        useState<string | null>(null);

    // =====================================================
    // GROUP SHIPS BY COMPANY
    // =====================================================

    const groupedCompanies = useMemo(() => {

        const groups = new Map<string, CompanyShipGroup>();

        availableShips.forEach((ship) => {

            const companyId = ship.company_id
                ? String(ship.company_id)
                : "unknown";

            const companyName =
                ship.company_name || "Company unavailable";

            if (!groups.has(companyId)) {
                groups.set(companyId, {
                    companyId,
                    companyName,
                    ships: [],
                });
            }

            groups.get(companyId)!.ships.push(ship);
        });

        return Array.from(groups.values())
            .map((company) => ({
                ...company,
                ships: [...company.ships].sort((a, b) =>
                    a.ship_name.localeCompare(b.ship_name)
                ),
            }))
            .sort((a, b) =>
                a.companyName.localeCompare(b.companyName)
            );

    }, [availableShips]);

    // =====================================================
    // FETCH AVAILABLE SHIPS
    // =====================================================

    useEffect(() => {

        let cancelled = false;

        const loadShips = async () => {

            if (!isOpen) return;

            setIsFetchingShips(true);
            setError(null);
            setSuccess(null);
            setAvailableShips([]);
            setSelectedShipIds([]);

            try {
                const user = getDecodedToken();

                const isSuperAdmin =
                    Number(user?.role_id) === 1;

                const targetCompanyId = isSuperAdmin
                    ? undefined
                    : user?.company_id;

                const shipRes = await fetchShipOptions(
                    targetCompanyId
                );

                if (!cancelled) {
                    setAvailableShips(shipRes);
                }

            } catch (err) {

                if (cancelled) return;

                console.error(
                    "Failed to load ships:",
                    err
                );

                setError("Failed to load available ships.");

            } finally {

                if (!cancelled) {
                    setIsFetchingShips(false);
                }
            }
        };

        loadShips();

        return () => {
            cancelled = true;
        };

    }, [isOpen]);

    // =====================================================
    // INDIVIDUAL SHIP SELECTION
    // =====================================================

    const handleToggleShip = (shipId: number) => {

        setSelectedShipIds((prev) =>
            prev.includes(shipId)
                ? prev.filter((id) => id !== shipId)
                : [...prev, shipId]
        );
    };

    // =====================================================
    // COMPANY-WISE SHIP SELECTION
    // =====================================================

    const handleToggleCompany = (
        ships: ShipWithCompany[]
    ) => {

        const companyShipIds = ships.map(
            (ship) => Number(ship.ship_id)
        );

        setSelectedShipIds((prev) => {

            const allSelected = companyShipIds.every(
                (id) => prev.includes(id)
            );

            // Deselect all ships belonging to this company
            if (allSelected) {

                return prev.filter(
                    (id) => !companyShipIds.includes(id)
                );
            }

            // Select all ships belonging to this company
            return [
                ...new Set([
                    ...prev,
                    ...companyShipIds,
                ]),
            ];
        });
    };

    // =====================================================
    // SELECT ALL SHIPS
    // =====================================================

    const handleSelectAll = () => {

        setSelectedShipIds([
            ...new Set(
                availableShips.map(
                    (ship) => Number(ship.ship_id)
                )
            ),
        ]);
    };

    // =====================================================
    // CLEAR ALL SELECTIONS
    // =====================================================

    const handleClearAll = () => {
        setSelectedShipIds([]);
    };

    // =====================================================
    // CLOSE MODAL
    // =====================================================

    const handleClose = () => {

        setSelectedShipIds([]);
        setError(null);
        setSuccess(null);

        onClose();
    };

    // =====================================================
    // ASSIGN COURSE TO SELECTED SHIPS
    // =====================================================

    const handleAssignToShips = async () => {

        if (selectedShipIds.length === 0) {
            setError("Please select at least one ship.");
            return;
        }

        if (isAssigning || success) return;

        setIsAssigning(true);
        setError(null);
        setSuccess(null);

        try {

            const data = await assignCourseToShips(
                courseId,
                selectedShipIds
            );

            setSuccess(
                `Success! Course assigned to ${data.ships_processed} ships.`
            );

        } catch (err) {

            if (err instanceof Error) {
                setError(err.message);
            } else {
                setError(
                    "An unexpected error occurred while assigning courses."
                );
            }

        } finally {

            setIsAssigning(false);
        }
    };

    // Automatically close after successful assignment
    useEffect(() => {

        if (!success || !isOpen) return;

        const timeout = setTimeout(() => {
            setSelectedShipIds([]);
            setError(null);
            setSuccess(null);
            onClose();
        }, 2000);

        return () => clearTimeout(timeout);

    }, [success, isOpen, onClose]);

    if (!isOpen) return null;

    // =====================================================
    // UI
    // =====================================================

    return (

        <div className="fixed inset-0 z-50 flex justify-center items-center bg-slate-900/40 backdrop-blur-sm p-4">

            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="assign-course-title"
                className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200"
            >

                {/* =========================================
                    HEADER
                ========================================= */}

                <div className="flex justify-between items-start px-6 py-5 border-b border-slate-100 shrink-0">

                    <div>

                        <h2
                            id="assign-course-title"
                            className="text-xl font-bold text-slate-900"
                        >
                            Assign Course to Ships
                        </h2>

                        {courseTitle && (

                            <p className="text-sm font-medium text-blue-600 mt-1">
                                Course: {courseTitle}
                            </p>

                        )}

                    </div>

                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={isAssigning}
                        aria-label="Close modal"
                        className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-1.5 rounded transition-colors disabled:opacity-50"
                    >

                        <svg
                            className="w-5 h-5"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >

                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M6 18L18 6M6 6l12 12"
                            />

                        </svg>

                    </button>

                </div>

                {/* =========================================
                    FEEDBACK MESSAGES
                ========================================= */}

                {(error || success) && (

                    <div className="px-6 pt-4 shrink-0">

                        {error && (

                            <div
                                role="alert"
                                className="bg-red-50 text-red-600 px-4 py-3 rounded-lg text-sm font-medium border border-red-100"
                            >
                                {error}
                            </div>

                        )}

                        {success && (

                            <div
                                role="status"
                                className="bg-green-50 text-green-600 px-4 py-3 rounded-lg text-sm font-medium border border-green-100"
                            >
                                {success}
                            </div>

                        )}

                    </div>

                )}

                {/* =========================================
                    TOP ACTION BAR
                ========================================= */}

                <div className="mx-6 mt-6 p-4 bg-slate-50/80 border border-slate-200 rounded-xl flex flex-col sm:flex-row justify-between sm:items-center gap-4 shrink-0">

                    <div className="text-sm font-medium text-slate-600">

                        Selected:

                        <span className="text-blue-600 font-bold text-base ml-1">
                            {selectedShipIds.length}
                        </span>

                        {" / "}

                        {availableShips.length} Ships

                    </div>

                    <div className="flex items-center gap-3">

                        {/* Select All */}
                        <button
                            type="button"
                            onClick={handleSelectAll}
                            disabled={
                                isAssigning ||
                                isFetchingShips ||
                                !!success ||
                                availableShips.length === 0
                            }
                            className="px-4 py-2 bg-white border border-slate-200 text-slate-700 text-sm font-semibold rounded-lg hover:bg-slate-50 transition-colors shadow-sm disabled:opacity-50"
                        >
                            Select All
                        </button>

                        {/* Clear All */}
                        <button
                            type="button"
                            onClick={handleClearAll}
                            disabled={
                                isAssigning ||
                                !!success ||
                                selectedShipIds.length === 0
                            }
                            className="px-4 py-2 bg-white border border-slate-200 text-red-600 text-sm font-semibold rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50"
                        >
                            Clear All
                        </button>

                    </div>

                </div>

                {/* =========================================
                    COMPANY WISE SHIP LIST
                ========================================= */}

                <div className="flex-1 overflow-y-auto p-6">

                    {isFetchingShips ? (

                        /* Loading State */

                        <div className="flex flex-col items-center justify-center py-12">

                            <div className="animate-spin rounded-full h-8 w-8 border-2 border-slate-200 border-t-blue-600 mb-4" />

                            <p className="text-slate-500 font-medium">
                                Loading ships...
                            </p>

                        </div>

                    ) : groupedCompanies.length === 0 ? (

                        /* Empty State */

                        <div className="text-center py-12 text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-300">

                            No ships available to assign.

                        </div>

                    ) : (

                        <div className="space-y-4">

                            {groupedCompanies.map((company) => {

                                const companyShipIds =
                                    company.ships.map(
                                        (ship) =>
                                            Number(ship.ship_id)
                                    );

                                const selectedCount =
                                    companyShipIds.filter(
                                        (id) =>
                                            selectedShipIds.includes(id)
                                    ).length;

                                const allSelected =
                                    companyShipIds.length > 0 &&
                                    selectedCount ===
                                        companyShipIds.length;

                                const partiallySelected =
                                    selectedCount > 0 &&
                                    !allSelected;

                                return (

                                    <div
                                        key={company.companyId}
                                        className={`
                                            rounded-xl border
                                            overflow-hidden
                                            transition-colors
                                            ${
                                                selectedCount > 0
                                                    ? "border-blue-200"
                                                    : "border-slate-200"
                                            }
                                        `}
                                    >

                                        {/* =================================
                                            COMPANY HEADER
                                        ================================= */}

                                        <div
                                            className={`
                                                px-5 py-4
                                                flex items-center
                                                justify-between gap-3
                                                border-b
                                                ${
                                                    selectedCount > 0
                                                        ? "bg-blue-50 border-blue-100"
                                                        : "bg-slate-50 border-slate-200"
                                                }
                                            `}
                                        >

                                            <label className="flex flex-1 items-center gap-3 cursor-pointer">

                                                {/* Company Checkbox */}
                                                <input
                                                    type="checkbox"
                                                    className="w-5 h-5 accent-blue-600 cursor-pointer"
                                                    checked={allSelected}
                                                    ref={(element) => {

                                                        if (element) {

                                                            element.indeterminate =
                                                                partiallySelected;
                                                        }
                                                    }}
                                                    onChange={() =>
                                                        handleToggleCompany(
                                                            company.ships
                                                        )
                                                    }
                                                    disabled={
                                                        isAssigning ||
                                                        !!success ||
                                                        company.companyId === "unknown"
                                                    }
                                                />

                                                <div>

                                                    {/* Company Name */}
                                                    <h3 className="text-base font-bold text-slate-900">

                                                        {company.companyName}

                                                    </h3>

                                                    {/* Total Company Ships */}
                                                    <p className="text-xs text-slate-500 mt-0.5">

                                                        {company.ships.length}{" "}
                                                        {company.ships.length === 1
                                                            ? "Ship"
                                                            : "Ships"}

                                                    </p>

                                                </div>

                                            </label>

                                            {/* Company Selection Count */}
                                            <span
                                                className={`
                                                    text-xs font-semibold
                                                    rounded-full px-3 py-1
                                                    shrink-0
                                                    ${
                                                        allSelected
                                                            ? "bg-blue-100 text-blue-700"
                                                            : "bg-white text-slate-600 border border-slate-200"
                                                    }
                                                `}
                                            >

                                                {selectedCount}
                                                {" / "}
                                                {company.ships.length}
                                                {" selected"}

                                            </span>

                                        </div>

                                        {/* =================================
                                            SHIPS BELONGING TO COMPANY
                                        ================================= */}

                                        <div className="p-5 bg-white">

                                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-y-4 gap-x-6">

                                                {company.ships.map((ship) => {

                                                    const shipId =
                                                        Number(ship.ship_id);

                                                    const isSelected =
                                                        selectedShipIds.includes(
                                                            shipId
                                                        );

                                                    return (

                                                        <label
                                                            key={shipId}
                                                            className="flex items-center gap-3 cursor-pointer group min-w-0"
                                                        >

                                                            <input
                                                                type="checkbox"
                                                                className="w-4 h-4 shrink-0 accent-blue-600 cursor-pointer rounded border-slate-300"
                                                                checked={isSelected}
                                                                onChange={() =>
                                                                    handleToggleShip(
                                                                        shipId
                                                                    )
                                                                }
                                                                disabled={
                                                                    isAssigning ||
                                                                    !!success
                                                                }
                                                            />

                                                            <span
                                                                title={ship.ship_name}
                                                                className={`
                                                                    text-sm font-medium
                                                                    transition-colors
                                                                    truncate
                                                                    ${
                                                                        isSelected
                                                                            ? "text-blue-700"
                                                                            : "text-slate-700 group-hover:text-slate-900"
                                                                    }
                                                                `}
                                                            >

                                                                {ship.ship_name}

                                                            </span>

                                                        </label>

                                                    );
                                                })}

                                            </div>

                                        </div>

                                    </div>

                                );
                            })}

                        </div>

                    )}

                </div>

                {/* =========================================
                    FOOTER
                ========================================= */}

                <div className="p-5 border-t border-slate-200 bg-white flex justify-end gap-3 shrink-0">

                    {/* Cancel Button */}
                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={isAssigning}
                        className="px-6 py-2.5 bg-white border border-slate-300 text-slate-700 text-sm font-bold rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-50"
                    >

                        Cancel

                    </button>

                    {/* Assign Course Button */}
                    <button
                        type="button"
                        onClick={handleAssignToShips}
                        disabled={
                            isAssigning ||
                            isFetchingShips ||
                            selectedShipIds.length === 0 ||
                            !!success
                        }
                        className="px-6 py-2.5 bg-blue-600 text-white text-sm font-bold rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 shadow-sm flex items-center gap-2"
                    >

                        {isAssigning && (

                            <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/30 border-t-white" />

                        )}

                        {isAssigning
                            ? "Saving..."
                            : success
                                ? "Assigned Successfully"
                                : "Save Changes"}

                    </button>

                </div>

            </div>

        </div>

    );
};

export default AssignCourseModal;