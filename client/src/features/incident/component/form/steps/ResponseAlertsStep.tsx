import FormField from "../components/FormField";
import CheckboxGroup from "../components/CheckboxGroup";

export interface ResponseAlertsData {
    immediate_action: string;
    master_notified_at: string;
    stabilized_at: string;
    ongoing_dangers: string;
    emt_convened_status: string;
    external_statements_review_status: string;
    notifications: string[];
    notification_notes: string;
}

interface Props {
    value: ResponseAlertsData;
    onChange: <K extends keyof ResponseAlertsData>(
        field: K,
        value: ResponseAlertsData[K]
    ) => void;
}

const notificationOptions = [
    "Master",
    "Company / DPA",
    "Designated emergency team",
    "Port / terminal",
    "Coast guard / authority",
    "Flag state",
    "Other",
];

export default function ResponseAlertsStep({
    value,
    onChange,
}: Props) {
    const change =
        (field: keyof ResponseAlertsData) =>
            (_name: string, next: string) =>
                onChange(field as never, next as never);

    return (
        <section className="space-y-6">
            <div>
                <h2 className="text-xl font-semibold">
                    Response &amp; Alerts
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                    Record immediate controls, notifications and ongoing risks.
                </p>
            </div>

            <FormField
                label="Immediate actions taken"
                name="immediate_action"
                type="textarea"
                value={value.immediate_action}
                onChange={change("immediate_action")}
                required
            />

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <FormField
                    label="Master notified at"
                    name="master_notified_at"
                    type="datetime-local"
                    value={value.master_notified_at}
                    onChange={change("master_notified_at")}
                />

                <FormField
                    label="Situation stabilized at"
                    name="stabilized_at"
                    type="datetime-local"
                    value={value.stabilized_at}
                    onChange={change("stabilized_at")}
                />

                <FormField
                    label="EMT convened status"
                    name="emt_convened_status"
                    type="select"
                    value={value.emt_convened_status}
                    onChange={change("emt_convened_status")}
                    options={[
                        { value: "Not required", label: "Not required" },
                        { value: "Pending", label: "Pending" },
                        { value: "Conveyed", label: "Conveyed" },
                        { value: "Completed", label: "Completed" },
                    ]}
                />

                <FormField
                    label="External statements review status"
                    name="external_statements_review_status"
                    type="select"
                    value={value.external_statements_review_status}
                    onChange={change("external_statements_review_status")}
                    options={[
                        { value: "Not required", label: "Not required" },
                        { value: "Pending review", label: "Pending review" },
                        { value: "Approved", label: "Approved" },
                    ]}
                />
            </div>

            <FormField
                label="Ongoing dangers / residual risks"
                name="ongoing_dangers"
                type="textarea"
                value={value.ongoing_dangers}
                onChange={change("ongoing_dangers")}
            />

            <CheckboxGroup
                label="Notifications made / required"
                options={notificationOptions.map((v) => ({
                    label: v,
                    value: v,
                }))}
                value={value.notifications}
                onChange={(v) => onChange("notifications", v)}
            />

            <FormField
                label="Notification details (who, when, reference)"
                name="notification_notes"
                type="textarea"
                value={value.notification_notes}
                onChange={change("notification_notes")}
            />
        </section>
    );
}