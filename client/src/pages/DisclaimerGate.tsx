
import React from "react";
import { Navigate, Outlet } from "react-router-dom";

// ==========================================
// DISCLAIMER GATE
// ==========================================

const DisclaimerGate: React.FC = () => {
    const token = localStorage.getItem("token");
    const companyId = localStorage.getItem("company_id");

    const disclaimerAccepted =
        sessionStorage.getItem("disclaimerAccepted") === "true";

    // User must be logged in.
    if (!token) {
        return <Navigate to="/login" replace />;
    }

    // No company ID: bypass disclaimer (e.g. superadmin).
    if (!companyId?.trim()) {
        return <Outlet />;
    }

    // Every company-associated user must accept.
    if (!disclaimerAccepted) {
        return <Navigate to="/disclaimer" replace />;
    }

    return <Outlet />;
};

export default DisclaimerGate;
