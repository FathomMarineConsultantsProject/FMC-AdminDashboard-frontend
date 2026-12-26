import React, {
    useState,
    useEffect,
    useMemo,
} from 'react';

import { X } from 'lucide-react';
import api from '@/config/axios';

import { fetchShipOptions } from '../incident/api';

// =====================================================
// TYPES
// =====================================================

interface AssignAssessmentModalProps {
    assessmentId: string;
    onClose: () => void;
}

interface Ship {
    ship_id: number;
    ship_name: string;
    company_id?: string | null;
    company_name?: string | null;
}

interface CompanyShipGroup {
    companyId: string;
    companyName: string;
    ships: Ship[];
}

interface FeedbackMessage {
    text: string;
    type: 'success' | 'error';
}

// =====================================================
// MAIN COMPONENT
// =====================================================

const AssignAssessmentModal: React.FC<
    AssignAssessmentModalProps
> = ({
    assessmentId,
    onClose
}) => {

    const [ships, setShips] =
        useState<Ship[]>([]);

    const [selectedShipIds, setSelectedShipIds] =
        useState<number[]>([]);

    const [isLoadingShips, setIsLoadingShips] =
        useState(false);

    const [isSubmitting, setIsSubmitting] =
        useState(false);

    const [message, setMessage] =
        useState<FeedbackMessage | null>(null);

    const isSuccess = message?.type === 'success';

    // =====================================================
    // GROUP SHIPS BY COMPANY
    // =====================================================

    const groupedCompanies = useMemo(() => {

        const groups =
            new Map<string, CompanyShipGroup>();

        ships.forEach((ship) => {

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

    }, [ships]);

    // =====================================================
    // FETCH AVAILABLE SHIPS
    // =====================================================

    useEffect(() => {

        let cancelled = false;

        const loadShips = async () => {

            setIsLoadingShips(true);
            setMessage(null);

            try {

                const shipData = await fetchShipOptions();

                if (!cancelled) {
                    setShips(shipData || []);
                }

            } catch (error) {

                if (cancelled) return;

                console.error(
                    "Failed to load ships:",
                    error
                );

                setMessage({
                    text: "Failed to load available ships.",
                    type: "error",
                });

            } finally {

                if (!cancelled) {
                    setIsLoadingShips(false);
                }
            }
        };

        loadShips();

        return () => {
            cancelled = true;
        };

    }, []);

    // =====================================================
    // SELECT OR DESELECT INDIVIDUAL SHIP
    // =====================================================

    const toggleShipSelection = (
        shipId: number
    ) => {

        setSelectedShipIds((prev) =>
            prev.includes(shipId)
                ? prev.filter((id) => id !== shipId)
                : [...prev, shipId]
        );
    };

    // =====================================================
    // SELECT OR DESELECT ALL SHIPS OF COMPANY
    // =====================================================

    const toggleCompanySelection = (
        companyShips: Ship[]
    ) => {

        const companyShipIds = companyShips.map(
            (ship) => Number(ship.ship_id)
        );

        setSelectedShipIds((prev) => {

            const allSelected =
                companyShipIds.every(
                    (id) => prev.includes(id)
                );

            // Deselect all company ships
            if (allSelected) {

                return prev.filter(
                    (id) => !companyShipIds.includes(id)
                );
            }

            // Select all company ships
            return [
                ...new Set([
                    ...prev,
                    ...companyShipIds,
                ]),
            ];
        });
    };

    // =====================================================
    // SELECT ALL
    // =====================================================

    const handleSelectAll = () => {

        setSelectedShipIds([
            ...new Set(
                ships.map(
                    (ship) => Number(ship.ship_id)
                )
            ),
        ]);
    };

    // =====================================================
    // CLEAR ALL
    // =====================================================

    const handleClearAll = () => {

        setSelectedShipIds([]);
    };

    // =====================================================
    // SUBMIT ASSESSMENT ASSIGNMENT
    // =====================================================

    const handleAssign = async (
        e: React.FormEvent
    ) => {

        e.preventDefault();

        if (selectedShipIds.length === 0) {

            setMessage({
                text: "Please select at least one ship.",
                type: "error",
            });

            return;
        }

        if (isSubmitting || isSuccess) return;

        setIsSubmitting(true);
        setMessage(null);

        try {

            const payload = {
                ship_ids: selectedShipIds,
            };

            const response = await api.post(
                `/assessments/${assessmentId}/assign-bulk`,
                payload
            );

            setMessage({
                text:
                    response.data.message ||
                    "Assessment assigned successfully!",
                type: "success",
            });

        } catch (error: any) {

            console.error(
                "Assignment error:",
                error
            );

            setMessage({
                text:
                    error.response?.data?.message ||
                    "Failed to assign assessment.",
                type: "error",
            });

        } finally {

            setIsSubmitting(false);
        }
    };

    // =====================================================
    // AUTO CLOSE AFTER SUCCESS
    // =====================================================

    useEffect(() => {

        if (!isSuccess) return;

        const timeout = setTimeout(() => {

            onClose();

        }, 2000);

        return () => clearTimeout(timeout);

    }, [isSuccess, onClose]);

    // =====================================================
    // UI
    // =====================================================

    return (

        <div className="fixed inset-0 z-50 flex justify-center items-center bg-slate-900/40 backdrop-blur-sm p-4">

            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="assign-assessment-title"
                className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200"
            >

                {/* =========================================
                    HEADER
                ========================================= */}

                <div className="flex justify-between items-center px-6 py-5 border-b border-slate-100 shrink-0">

                    <h2
                        id="assign-assessment-title"
                        className="text-xl font-bold text-slate-900"
                    >
                        Assign Assessment to Ships
                    </h2>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isSubmitting}
                        aria-label="Close modal"
                        className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-1.5 rounded transition-colors disabled:opacity-50"
                    >

                        <X className="w-5 h-5" />

                    </button>

                </div>

                {/* =========================================
                    MAIN FORM
                ========================================= */}

                <form
                    onSubmit={handleAssign}
                    className="flex flex-col flex-1 min-h-0"
                >

                    {/* =====================================
                        FEEDBACK MESSAGES
                    ===================================== */}

                    {message && (

                        <div className="px-6 pt-4 shrink-0">

                            <div
                                role={
                                    message.type === "error"
                                        ? "alert"
                                        : "status"
                                }
                                className={`
                                    px-4 py-3 rounded-lg
                                    text-sm font-medium border
                                    ${
                                        message.type === "success"
                                            ? "bg-green-50 text-green-600 border-green-100"
                                            : "bg-red-50 text-red-600 border-red-100"
                                    }
                                `}
                            >

                                {message.text}

                            </div>

                        </div>

                    )}

                    {/* =====================================
                        TOP ACTION BAR
                    ===================================== */}

                    <div className="mx-6 mt-6 p-4 bg-slate-50/80 border border-slate-200 rounded-xl flex flex-col sm:flex-row justify-between sm:items-center gap-4 shrink-0">

                        <div className="text-sm font-medium text-slate-600">

                            Selected:

                            <span className="text-blue-600 font-bold text-base ml-1">

                                {selectedShipIds.length}

                            </span>

                            {" / "}

                            {ships.length} Ships

                        </div>

                        <div className="flex items-center gap-3">

                            {/* Select All */}
                            <button
                                type="button"
                                onClick={handleSelectAll}
                                disabled={
                                    isSubmitting ||
                                    isLoadingShips ||
                                    isSuccess ||
                                    ships.length === 0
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
                                    isSubmitting ||
                                    isSuccess ||
                                    selectedShipIds.length === 0
                                }
                                className="px-4 py-2 bg-white border border-slate-200 text-red-600 text-sm font-semibold rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50"
                            >

                                Clear All

                            </button>

                        </div>

                    </div>

                    {/* =====================================
                        COMPANY WISE SHIP LIST
                    ===================================== */}

                    <div className="flex-1 min-h-0 overflow-y-auto p-6">

                        {isLoadingShips ? (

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

                                            {/* =========================
                                                COMPANY HEADER
                                            ========================= */}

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
                                                            toggleCompanySelection(
                                                                company.ships
                                                            )
                                                        }
                                                        disabled={
                                                            isSubmitting ||
                                                            isSuccess ||
                                                            company.companyId === "unknown"
                                                        }
                                                    />

                                                    <div>

                                                        <h3 className="text-base font-bold text-slate-900">

                                                            {company.companyName}

                                                        </h3>

                                                        <p className="text-xs text-slate-500 mt-0.5">

                                                            {company.ships.length}{" "}

                                                            {company.ships.length === 1
                                                                ? "Ship"
                                                                : "Ships"}

                                                        </p>

                                                    </div>

                                                </label>

                                                {/* Selected Count */}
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

                                            {/* =========================
                                                SHIP LIST
                                            ========================= */}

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
                                                                        toggleShipSelection(
                                                                            shipId
                                                                        )
                                                                    }
                                                                    disabled={
                                                                        isSubmitting ||
                                                                        isSuccess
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

                    {/* =====================================
                        FOOTER
                    ===================================== */}

                    <div className="p-5 border-t border-slate-200 bg-white flex justify-end gap-3 shrink-0">

                        {/* Cancel Button */}
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isSubmitting}
                            className="px-6 py-2.5 bg-white border border-slate-300 text-slate-700 text-sm font-bold rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-50"
                        >

                            Cancel

                        </button>

                        {/* Confirm Assignment */}
                        <button
                            type="submit"
                            disabled={
                                isSubmitting ||
                                isLoadingShips ||
                                isSuccess ||
                                selectedShipIds.length === 0
                            }
                            className="px-6 py-2.5 bg-blue-600 text-white text-sm font-bold rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 shadow-sm flex items-center gap-2"
                        >

                            {isSubmitting && (

                                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/30 border-t-white" />

                            )}

                            {isSubmitting
                                ? "Assigning..."
                                : isSuccess
                                    ? "Assigned Successfully"
                                    : "Confirm Assign"}

                        </button>

                    </div>

                </form>

            </div>

        </div>

    );
};

export default AssignAssessmentModal;