import { useEffect, useState } from "react";

import {
    AlertCircle,
    Loader2,
    Link2,
} from "lucide-react";

import CreateCourseStep1 from "../helper/CreateCourseStep1";
import CreateCourseStep2 from "../helper/CreateCourseStep2";

import type { IncidentCoursePrefill } from "../helper/CreateCourseStep1";
import type { CreatedContent } from "../types";

import {
    createTrainingByIncident,
} from "@/features/incident/api";

// ============================================================
// Types
// ============================================================

interface Props {
    incidentId?: string | null;
}

// ============================================================
// Component
// ============================================================

const CreateCourseForm = ({
    incidentId = null,
}: Props) => {

    // ========================================================
    // Wizard states
    // ========================================================

    const [step, setStep] = useState<1 | 2>(1);

    const [createdContents, setCreatedContents] =
        useState<CreatedContent[]>([]);

    // ========================================================
    // Incident prefill states
    // ========================================================

    const [incidentPrefill, setIncidentPrefill] =
        useState<IncidentCoursePrefill | null>(null);

    const [prefillLoading, setPrefillLoading] =
        useState(incidentId !== null);

    const [prefillError, setPrefillError] =
        useState("");

    const [requiresSanitization, setRequiresSanitization] =
        useState(false);

    // ========================================================
    // Fetch incident prefill information
    // ========================================================

    useEffect(() => {
        if (incidentId === null) {
            return;
        }

        let cancelled = false;

        const fetchIncidentPrefill = async () => {

            try {
                setPrefillLoading(true);
                setPrefillError("");

                const data =
                    await createTrainingByIncident(
                        incidentId
                    );

                if (cancelled) return;

                if (
                    !data?.prefill ||
                    data.prefill.incident_id !== incidentId
                ) {
                    throw new Error(
                        "Invalid incident prefill response"
                    );
                }

                setIncidentPrefill({
                    incident_id: incidentId,
                    title: data.prefill.title || "",
                    description: data.prefill.description || "",
                });

                setRequiresSanitization(
                    Boolean(data.requires_sanitization)
                );

            } catch (error) {
                console.error(
                    "Failed to fetch incident prefill:",
                    error
                );

                if (cancelled) return;

                const apiError = error as {
                    response?: {
                        data?: {
                            error?: string;
                            message?: string;
                        };
                    };
                };

                setPrefillError(
                    apiError.response?.data?.error ||
                    apiError.response?.data?.message ||
                    "Unable to retrieve incident training information."
                );

            } finally {
                if (!cancelled) {
                    setPrefillLoading(false);
                }
            }
        };

        void fetchIncidentPrefill();

        return () => {
            cancelled = true;
        };

    }, [incidentId]);

    // ========================================================
    // Step 1 success handler
    // ========================================================

    const handleStep1Success = (
        contentsFromBackend: CreatedContent[]
    ) => {
        setCreatedContents(contentsFromBackend);
        setStep(2);
    };

    // ========================================================
    // Incident loading state
    // ========================================================

    if (incidentId !== null && prefillLoading) {
        return (
            <div className="flex min-h-56 flex-col items-center justify-center">

                <Loader2
                    size={32}
                    className="animate-spin text-blue-600"
                />

                <p className="mt-3 text-sm font-medium text-slate-600">
                    Loading incident information...
                </p>

            </div>
        );
    }

    // ========================================================
    // Incident prefill error
    // ========================================================

    if (
        incidentId !== null &&
        (prefillError || !incidentPrefill)
    ) {
        return (
            <div className="rounded-xl border border-red-200 bg-red-50 p-5">

                <div className="flex items-start gap-3">

                    <AlertCircle
                        size={22}
                        className="shrink-0 text-red-600"
                    />

                    <div>

                        <h3 className="font-semibold text-red-800">
                            Unable to create incident training
                        </h3>

                        <p className="mt-1 text-sm text-red-700">
                            {prefillError ||
                                "Incident information is unavailable."}
                        </p>

                    </div>

                </div>

            </div>
        );
    }

    // ========================================================
    // Main component
    // ========================================================

    return (
        <div className="space-y-6">

            {/* Incident-linked training information */}

            {incidentId && incidentPrefill && (

                <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">

                    <div className="flex items-start gap-3">

                        <Link2
                            size={20}
                            className="mt-0.5 shrink-0 text-blue-600"
                        />

                        <div>

                            <h3 className="text-sm font-semibold text-blue-900">
                                Incident-Based Training
                            </h3>

                            <p className="mt-1 text-sm text-blue-800">
                                {incidentPrefill.title}
                            </p>

                            <p className="mt-1 text-xs text-blue-600">
                                Incident ID: {incidentId}
                            </p>

                            <p className="mt-2 text-xs text-blue-700">
                                This course will be automatically linked
                                to the incident when the framework is created.
                            </p>

                            {requiresSanitization && (

                                <p className="mt-2 text-xs font-medium text-amber-700">
                                    Review the training information and remove
                                    any confidential incident details before
                                    publishing.
                                </p>

                            )}

                        </div>

                    </div>

                </div>
            )}

            {/* Progress Bar */}

            <div className="flex border-b border-slate-200 pb-4">

                <div
                    className={`font-bold mr-6 flex items-center gap-2 ${
                        step === 1
                            ? "text-blue-600"
                            : "text-green-600"
                    }`}
                >

                    <span
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs text-white ${
                            step === 1
                                ? "bg-blue-600"
                                : "bg-green-500"
                        }`}
                    >
                        {step === 1 ? "1" : "✓"}
                    </span>

                    Course Framework

                </div>

                <div
                    className={`font-bold flex items-center gap-2 ${
                        step === 2
                            ? "text-blue-600"
                            : "text-slate-400"
                    }`}
                >

                    <span
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs text-white ${
                            step === 2
                                ? "bg-blue-600"
                                : "bg-slate-300"
                        }`}
                    >
                        2
                    </span>

                    Upload & Attach Media

                </div>

            </div>

            {/* Step 1 */}

            {step === 1 && (

                <CreateCourseStep1
                    onSuccess={handleStep1Success}
                    incidentId={incidentId}
                    initialData={incidentPrefill}
                />

            )}

            {/* Step 2 */}

            {step === 2 && (

                <CreateCourseStep2
                    contents={createdContents}
                />

            )}

        </div>
    );
};

export default CreateCourseForm;