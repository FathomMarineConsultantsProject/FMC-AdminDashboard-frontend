import FormField from "../components/FormField";
import DynamicTable, {
    type TableRow,
} from "../components/DynamicTable";

export interface EvidenceRcaData {
    evidence_items: TableRow[];
    vdr_cctv_recording_window: string;
    investigation_leads: string;
    rca_method: string;
    direct_cause: string;
    contributing_conditions: string;
    root_cause: string;
    lesson_learned: string;
}

interface Props {
    value: EvidenceRcaData;
    onChange: <K extends keyof EvidenceRcaData>(
        field: K,
        value: EvidenceRcaData[K]
    ) => void;
}

export default function EvidenceRcaStep({
    value,
    onChange,
}: Props) {
    const change =
        (field: keyof EvidenceRcaData) =>
            (_name: string, next: string) =>
                onChange(field as never, next as never);

    return (
        <section className="space-y-6">
            <div>
                <h2 className="text-xl font-semibold">
                    Evidence &amp; RCA
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                    Identify preserved evidence and document the root-cause
                    analysis.
                </p>
            </div>

            <DynamicTable
                title="Evidence register"
                columns={[
                    {
                        key: "evidence_type",
                        label: "Evidence type",
                        placeholder: "Photo, log, statement...",
                    },
                    { key: "description", label: "Description" },
                    { key: "reference", label: "File / reference" },
                    { key: "collected_by", label: "Collected by" },
                ]}
                rows={value.evidence_items}
                onChange={(rows) =>
                    onChange("evidence_items", rows)
                }
            />

            <FormField
                label="VDR / CCTV recording window and preservation details"
                name="vdr_cctv_recording_window"
                type="textarea"
                value={value.vdr_cctv_recording_window}
                onChange={change("vdr_cctv_recording_window")}
            />

            <FormField
                label="Investigation leads / participants"
                name="investigation_leads"
                type="textarea"
                value={value.investigation_leads}
                onChange={change("investigation_leads")}
            />

            <FormField
                label="RCA method"
                name="rca_method"
                type="select"
                value={value.rca_method}
                onChange={change("rca_method")}
                options={[
                    { value: "5 Whys", label: "5 Whys" },
                    { value: "Fishbone", label: "Fishbone / Ishikawa" },
                    { value: "Barrier analysis", label: "Barrier analysis" },
                    { value: "Fault tree", label: "Fault tree analysis" },
                    { value: "Other", label: "Other" },
                ]}
            />

            <FormField
                label="Direct cause"
                name="direct_cause"
                type="textarea"
                value={value.direct_cause}
                onChange={change("direct_cause")}
            />

            <FormField
                label="Contributing conditions"
                name="contributing_conditions"
                type="textarea"
                value={value.contributing_conditions}
                onChange={change("contributing_conditions")}
            />

            <FormField
                label="Root cause"
                name="root_cause"
                type="textarea"
                value={value.root_cause}
                onChange={change("root_cause")}
            />

            <FormField
                label="Lessons learned"
                name="lesson_learned"
                type="textarea"
                value={value.lesson_learned}
                onChange={change("lesson_learned")}
            />
        </section>
    );
}