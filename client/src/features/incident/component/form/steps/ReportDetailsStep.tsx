
import FormField from "../components/FormField";

export interface ReportDetailsData {
    title: string;
    incident_type: string;
    severity: string;
    priority: string;
    occurred_at: string;
    description: string;
    vessel_name_snapshot: string;
    asset_identifier: string;
    flag_or_managing_company: string;
    reporter_name_snapshot: string;
    reporter_rank: string;
    department: string;
    event_utc_offset: string;
    ship_id: number | null;
}

export const initialReportDetails: ReportDetailsData = {
    title: "",
    incident_type: "",
    severity: "",
    priority: "",
    occurred_at: "",
    description: "",
    vessel_name_snapshot: "",
    asset_identifier: "",
    flag_or_managing_company: "",
    reporter_name_snapshot: "",
    reporter_rank: "",
    department: "",
    event_utc_offset: "",
    ship_id: null,
};
export interface ShipOption {
    ship_id: number;
    ship_name: string;
}

interface Props {
    value: ReportDetailsData;
    ships: ShipOption[];
    errors: Partial<Record<keyof ReportDetailsData, string>>;
    onChange: (
        field: keyof ReportDetailsData,
        value: string | number | null
    ) => void;
}


export default function ReportDetailsStep({
    value,
    ships,
    errors,
    onChange,
}: Props) {
    const change =
    (field: keyof ReportDetailsData) =>
    (_name: string, nextValue: string) => {
        if (field === "ship_id") {
            onChange(
                field,
                nextValue === "" ? null : Number(nextValue)
            );
            return;
        }

        onChange(field, nextValue);
    };

    return (
        <section className="space-y-6">
            <div>
                <h2 className="text-xl font-semibold text-slate-900">
                    Report Details
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                    Enter the basic information about the event.
                    Fields marked required must be completed.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <FormField
                    label="Event title"
                    name="title"
                    value={value.title}
                    onChange={change("title")}
                    required
                    error={errors.title}
                />

                <FormField
                    label="Event type"
                    name="incident_type"
                    type="select"
                    value={value.incident_type}
                    onChange={change("incident_type")}
                    required
                    error={errors.incident_type}
                    options={[
                        { value: "Incident", label: "Incident" },
                        { value: "Near Miss", label: "Near Miss" },
                        {
                            value: "Hazard",
                            label: "Hazard / Unsafe Condition",
                        },
                    ]}
                />

                <FormField
                    label="Significance classification"
                    name="severity"
                    type="select"
                    value={value.severity}
                    onChange={change("severity")}
                    options={[
                        { value: "Low", label: "Low" },
                        { value: "Medium", label: "Medium" },
                        { value: "High", label: "High" },
                        { value: "Critical", label: "Critical" },
                    ]}
                />

                <FormField
                    label="Priority"
                    name="priority"
                    type="select"
                    value={value.priority}
                    onChange={change("priority")}
                    options={[
                        { value: "Low", label: "Low" },
                        { value: "Medium", label: "Medium" },
                        { value: "High", label: "High" },
                        { value: "Urgent", label: "Urgent" },
                    ]}
                />

                <FormField
                    label="Vessel / ship name (optional)"
                    name="ship_id"
                    type="select"
                    value={value.ship_id == null ? "" : String(value.ship_id)}
                    onChange={change("ship_id")}
                    options={[
                        { value: "", label: "No ship selected" },
                        ...ships.map((ship) => ({
                            value: String(ship.ship_id),
                            label: ship.ship_name,
                        })),
                    ]}
                />

                <FormField
                    label="Event date and time"
                    name="occurred_at"
                    type="datetime-local"
                    value={value.occurred_at}
                    onChange={change("occurred_at")}
                    required
                    error={errors.occurred_at}
                />

                <FormField
                    label="IMO / asset identifier"
                    name="asset_identifier"
                    value={value.asset_identifier}
                    onChange={change("asset_identifier")}
                />

                <FormField
                    label="Flag / managing company"
                    name="flag_or_managing_company"
                    value={value.flag_or_managing_company}
                    onChange={change("flag_or_managing_company")}
                />

                <FormField
                    label="UTC offset"
                    name="event_utc_offset"
                    value={value.event_utc_offset}
                    onChange={change("event_utc_offset")}
                    placeholder="e.g. +05:30"
                />

                <FormField
                    label="Reporter name"
                    name="reporter_name_snapshot"
                    value={value.reporter_name_snapshot}
                    onChange={change("reporter_name_snapshot")}
                />

                <FormField
                    label="Reporter rank"
                    name="reporter_rank"
                    value={value.reporter_rank}
                    onChange={change("reporter_rank")}
                />

                <FormField
                    label="Department"
                    name="department"
                    value={value.department}
                    onChange={change("department")}
                />
            </div>

            <FormField
                label="Initial event summary"
                name="description"
                type="textarea"
                rows={5}
                value={value.description}
                onChange={change("description")}
                required
                error={errors.description}
                placeholder="Describe what happened."
            />
        </section>
    );
}
