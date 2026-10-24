import { useState } from "react";
import IncidentWizard from "@/features/incident/component/form/IncidentWizard";
import IncidentListCards from "@/features/incident/component/IncidentListCards";

export default function IncidentReporting() {
    const [showWizard, setShowWizard] = useState(false);

    // Create a new incident
    const handleCreateIncident = () => {
        setShowWizard(true);
    };

    // Close the wizard
    const handleCancel = () => {
        setShowWizard(false);
    };

    // Called after successful creation
    const handleSuccess = () => {
        setShowWizard(false);
    };

    if (showWizard) {
        return (
            <IncidentWizard
                onCancel={handleCancel}
                onSuccess={handleSuccess}
            />
        );
    }

    return (
        <div className="w-full min-w-0 space-y-5 p-4">
            <div className="flex w-full justify-end">
                <button
                    type="button"
                    onClick={handleCreateIncident}
                    className="relative z-10 inline-flex shrink-0 items-center justify-center rounded-lg bg-emerald-600 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                >
                    + Report Incident
                </button>
            </div>

            <IncidentListCards />
        </div>
    );
}