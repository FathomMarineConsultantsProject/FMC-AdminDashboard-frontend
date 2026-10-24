import FormField from "../components/FormField";

export interface ReviewClosureData {
    master_approval: string;
    safety_officer_approval: string;
    vessel_manager_approval: string;
    marine_manager_approval: string;
    marine_standards_approval: string;
    action_effectiveness_status: string;
    fleet_learning_status: string;
    closure_justification: string;
    status: string;
    closed_at: string;
}

interface Props {
    value: ReviewClosureData;
    summary: {
        title: string;
        incident_type: string;
        severity: string;
        ship_name?: string;
        occurred_at: string;
        description: string;
    };
    onChange: <K extends keyof ReviewClosureData>(
        field: K,
        value: ReviewClosureData[K]
    ) => void;
}

const approvalOptions = [
    { value: "Pending", label: "Pending" },
    { value: "Approved", label: "Approved" },
    { value: "Rejected", label: "Rejected" },
    { value: "Not required", label: "Not required" },
];

export default function ReviewClosureStep({
    value,
    summary,
    onChange,
}: Props) {
    const change =
        (field: keyof ReviewClosureData) =>
            (_name: string, next: string) =>
                onChange(field as never, next as never);

    return (
        <section className="space-y-6">
            <div>
                <h2 className="text-xl font-semibold">Review &amp; Closure</h2>
                <p className="mt-1 text-sm text-slate-500">
                    Review the report, approvals and closure information before
                    submitting.
                </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <h3 className="mb-3 font-semibold">Report summary</h3>

                <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                    <div>
                        <dt className="text-slate-500">Title</dt>
                        <dd className="font-medium">{summary.title || "—"}</dd>
                    </div>

                    <div>
                        <dt className="text-slate-500">Type</dt>
                        <dd>{summary.incident_type || "—"}</dd>
                    </div>

                    <div>
                        <dt className="text-slate-500">Severity</dt>
                        <dd>{summary.severity || "—"}</dd>
                    </div>

                    <div>
                        <dt className="text-slate-500">Ship</dt>
                        <dd>{summary.ship_name || "Not selected"}</dd>
                    </div>

                    <div>
                        <dt className="text-slate-500">Occurred at</dt>
                        <dd>{summary.occurred_at || "—"}</dd>
                    </div>

                    <div className="sm:col-span-2">
                        <dt className="text-slate-500">Description</dt>
                        <dd className="whitespace-pre-wrap">
                            {summary.description || "—"}
                        </dd>
                    </div>
                </dl>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <FormField
                    label="Master approval"
                    name="master_approval"
                    type="select"
                    value={value.master_approval}
                    onChange={change("master_approval")}
                    options={approvalOptions}
                />

                <FormField
                    label="Safety officer approval"
                    name="safety_officer_approval"
                    type="select"
                    value={value.safety_officer_approval}
                    onChange={change("safety_officer_approval")}
                    options={approvalOptions}
                />

                <FormField
                    label="Vessel manager approval"
                    name="vessel_manager_approval"
                    type="select"
                    value={value.vessel_manager_approval}
                    onChange={change("vessel_manager_approval")}
                    options={approvalOptions}
                />

                <FormField
                    label="Marine manager approval"
                    name="marine_manager_approval"
                    type="select"
                    value={value.marine_manager_approval}
                    onChange={change("marine_manager_approval")}
                    options={approvalOptions}
                />

                <FormField
                    label="Marine standards approval"
                    name="marine_standards_approval"
                    type="select"
                    value={value.marine_standards_approval}
                    onChange={change("marine_standards_approval")}
                    options={approvalOptions}
                />

                <FormField
                    label="Action effectiveness status"
                    name="action_effectiveness_status"
                    type="select"
                    value={value.action_effectiveness_status}
                    onChange={change("action_effectiveness_status")}
                    options={[
                        { value: "Pending", label: "Pending" },
                        { value: "Effective", label: "Effective" },
                        { value: "Ineffective", label: "Ineffective" },
                        { value: "Not verified", label: "Not verified" },
                    ]}
                />

                <FormField
                    label="Fleet learning status"
                    name="fleet_learning_status"
                    type="select"
                    value={value.fleet_learning_status}
                    onChange={change("fleet_learning_status")}
                    options={[
                        { value: "Pending", label: "Pending" },
                        { value: "Shared", label: "Shared" },
                        { value: "Training assigned", label: "Training assigned" },
                        { value: "Not required", label: "Not required" },
                    ]}
                />

                <FormField
                    label="Report status"
                    name="status"
                    type="select"
                    value={value.status}
                    onChange={change("status")}
                    options={[
                        { value: "Open", label: "Open" },
                        {
                            value: "Under Investigation",
                            label: "Under Investigation",
                        },
                        { value: "Pending Closure", label: "Pending Closure" },
                        { value: "Closed", label: "Closed" },
                    ]}
                />

                <FormField
                    label="Closed at"
                    name="closed_at"
                    type="datetime-local"
                    value={value.closed_at}
                    onChange={change("closed_at")}
                />
            </div>

            <FormField
                label="Closure justification"
                name="closure_justification"
                type="textarea"
                value={value.closure_justification}
                onChange={change("closure_justification")}
            />
        </section>
    );
}