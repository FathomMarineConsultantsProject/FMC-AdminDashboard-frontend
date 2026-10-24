import { useState } from "react";
import IncidentWizard from "@/features/incident/component/form/IncidentWizard";
import IncidentListCards from "@/features/incident/component/IncidentListCards";

export default function IncidentReporting() {
    const [showWizard, setShowWizard] = useState(false);
    const [selectedIncidentId, setSelectedIncidentId] = useState<
        string | undefined
    >(undefined);

    console.log("IncidentReporting rendered", {
        showWizard,
        selectedIncidentId,
    });

    // Create a new incident
    const handleCreateIncident = () => {
        setSelectedIncidentId(undefined);
        setShowWizard(true);
    };

    // Edit an existing incident
    const handleEditIncident = (incidentId: string) => {
        setSelectedIncidentId(incidentId);
        setShowWizard(true);
    };

    // Close the wizard
    const handleCancel = () => {
        setShowWizard(false);
        setSelectedIncidentId(undefined);
    };

    // Called after successful create or update
    const handleSuccess = () => {
        setShowWizard(false);
        setSelectedIncidentId(undefined);

        // Refresh the incident list here if your list component
        // exposes a refresh callback or uses query invalidation.
    };

    if (showWizard) {
        return (
            <IncidentWizard
                incidentId={selectedIncidentId}
                onCancel={handleCancel}
                onSuccess={handleSuccess}
            />
        );
    }

    return (
        <div className="w-full min-w-0 space-y-5 p-4">
            {/* Always show the Report Incident button above the cards */}
            <div className="flex w-full justify-end">
                <button
                    type="button"
                    onClick={handleCreateIncident}
                    className="relative z-10 inline-flex shrink-0 items-center justify-center rounded-lg bg-emerald-600 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                >
                    + Report Incident
                </button>
            </div>

            <IncidentListCards
                onEdit={handleEditIncident}
            />
        </div>
    );
}