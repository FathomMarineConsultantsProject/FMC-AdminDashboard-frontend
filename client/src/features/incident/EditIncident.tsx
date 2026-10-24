
import { useNavigate, useParams } from "react-router-dom";
import IncidentWizard from "@/features/incident/component/form/IncidentWizard";

export default function EditIncident() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    if (!id) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <p className="text-red-600">Incident ID is missing from the URL.</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 p-4 sm:p-6">
            <IncidentWizard
                incidentId={id}
                onSuccess={() => navigate("/incidents")}
                onCancel={() => navigate("/incidents")}
            />
        </div>
    );
}
