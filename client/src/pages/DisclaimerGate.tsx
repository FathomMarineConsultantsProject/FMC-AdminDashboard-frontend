import React from "react";
import { Navigate, Outlet } from "react-router-dom";

// ==========================================
// RESTRICTED COMPANY
// ==========================================

const RESTRICTED_COMPANY_ID =
    "0f1f99ce-3b0e-4d22-b5a2-b9f72dba023e";

// ==========================================
// DISCLAIMER GATE
// ==========================================

const DisclaimerGate: React.FC = () => {
    const companyId = localStorage.getItem("company_id");

    const disclaimerAccepted =
        sessionStorage.getItem("disclaimerAccepted") === "true";

    // ==========================================
    // ONLY RESTRICTED COMPANY IS CHECKED
    // ==========================================

    if (
        companyId === RESTRICTED_COMPANY_ID &&
        !disclaimerAccepted
    ) {
        return (
            <Navigate
                to="/disclaimer"
                replace
            />
        );
    }

    // User is allowed to continue
    return <Outlet />;
};

export default DisclaimerGate;
