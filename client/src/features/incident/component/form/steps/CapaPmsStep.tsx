import FormField from "../components/FormField";
import DynamicTable, {
    type TableRow,
} from "../components/DynamicTable";

export interface CapaPmsData {
    immediate_correction: string;
    capa_actions: TableRow[];
    corrective_action: string;
    preventive_action: string;
    pms_work_order_references: string;
    purchase_requisition_references: string;
    car_reference: string;
    safety_meeting_at: string;
    safety_meeting_minutes_reference: string;
    fleet_bulletin_lms_training_reference: string;
}

interface Props {
    value: CapaPmsData;
    onChange: <K extends keyof CapaPmsData>(
        field: K,
        value: CapaPmsData[K]
    ) => void;
}

export default function CapaPmsStep({
    value,
    onChange,
}: Props) {
    const change =
        (field: keyof CapaPmsData) =>
            (_name: string, next: string) =>
                onChange(field as never, next as never);

    return (
        <section className="space-y-6">
            <div>
                <h2 className="text-xl font-semibold">
                    CAPA &amp; PMS Links
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                    Define corrective and preventive actions and link them to
                    maintenance or learning records.
                </p>
            </div>

            <FormField
                label="Immediate correction / containment"
                name="immediate_correction"
                type="textarea"
                value={value.immediate_correction}
                onChange={change("immediate_correction")}
            />

            <DynamicTable
                title="Corrective and preventive action plan"
                columns={[
                    { key: "action", label: "Action" },
                    { key: "owner", label: "Responsible owner" },
                    {
                        key: "due_date",
                        label: "Due date",
                        placeholder: "YYYY-MM-DD",
                    },
                    { key: "status", label: "Status" },
                    { key: "effectiveness", label: "Effectiveness check" },
                ]}
                rows={value.capa_actions}
                onChange={(rows) =>
                    onChange("capa_actions", rows)
                }
            />

            <FormField
                label="Corrective action summary"
                name="corrective_action"
                type="textarea"
                value={value.corrective_action}
                onChange={change("corrective_action")}
            />

            <FormField
                label="Preventive action summary"
                name="preventive_action"
                type="textarea"
                value={value.preventive_action}
                onChange={change("preventive_action")}
            />

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <FormField
                    label="PMS work order references"
                    name="pms_work_order_references"
                    value={value.pms_work_order_references}
                    onChange={change("pms_work_order_references")}
                />

                <FormField
                    label="Purchase requisition references"
                    name="purchase_requisition_references"
                    value={value.purchase_requisition_references}
                    onChange={change("purchase_requisition_references")}
                />

                <FormField
                    label="Corrective action request (CAR) reference"
                    name="car_reference"
                    value={value.car_reference}
                    onChange={change("car_reference")}
                />

                <FormField
                    label="Safety meeting date/time"
                    name="safety_meeting_at"
                    type="datetime-local"
                    value={value.safety_meeting_at}
                    onChange={change("safety_meeting_at")}
                />

                <FormField
                    label="Safety meeting minutes reference"
                    name="safety_meeting_minutes_reference"
                    value={value.safety_meeting_minutes_reference}
                    onChange={change("safety_meeting_minutes_reference")}
                />

                <FormField
                    label="Fleet bulletin / LMS training reference"
                    name="fleet_bulletin_lms_training_reference"
                    value={value.fleet_bulletin_lms_training_reference}
                    onChange={change("fleet_bulletin_lms_training_reference")}
                />
            </div>
        </section>
    );
}