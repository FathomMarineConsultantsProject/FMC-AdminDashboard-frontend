import FormField from "../components/FormField";
import CheckboxGroup from "../components/CheckboxGroup";
import DynamicTable, {
    type TableRow,
} from "../components/DynamicTable";

export interface EventImpactsData {
    location_on_ship: string;
    incident_categories: string[];
    event_chronology: TableRow[];
    operating_conditions: string;
    actual_impacts: string[];
    potential_impacts: string[];
    injury_classification: string;
    operational_delay_hours: string;
    actual_effects_description: string;
    credible_worst_outcome: string;
}

interface Props {
    value: EventImpactsData;
    onChange: <K extends keyof EventImpactsData>(
        field: K,
        value: EventImpactsData[K]
    ) => void;
}

const categories = [
    "Navigation",
    "Machinery",
    "Cargo",
    "Environmental",
    "Personnel",
    "Security",
    "Procedural",
    "Other",
];

const impactOptions = [
    "Personnel injury",
    "Vessel / asset damage",
    "Environmental impact",
    "Operational delay",
    "Cargo damage",
    "Near miss only",
    "No actual impact",
];

export default function EventImpactsStep({
    value,
    onChange,
}: Props) {
    const change =
        (field: keyof EventImpactsData) =>
            (_name: string, next: string) => {
                if (field === "operational_delay_hours") {
                    onChange(field, next as never);
                } else {
                    onChange(field, next as never);
                }
            };

    return (
        <section className="space-y-6">
            <div>
                <h2 className="text-xl font-semibold">Event &amp; Impacts</h2>
                <p className="mt-1 text-sm text-slate-500">
                    Capture event circumstances, chronology and consequences.
                </p>
            </div>

            <FormField
                label="Location on ship / site"
                name="location_on_ship"
                value={value.location_on_ship}
                onChange={change("location_on_ship")}
                placeholder="e.g. Engine room, Deck 3, Port side"
            />

            <CheckboxGroup
                label="Incident categories"
                options={categories.map((v) => ({ label: v, value: v }))}
                value={value.incident_categories}
                onChange={(v) => onChange("incident_categories", v)}
            />

            <FormField
                label="Operating conditions"
                name="operating_conditions"
                type="textarea"
                value={value.operating_conditions}
                onChange={change("operating_conditions")}
                placeholder="Weather, vessel status, equipment condition..."
            />

            <DynamicTable
                title="Event chronology"
                columns={[
                    { key: "time", label: "Time / sequence" },
                    { key: "event", label: "Event / observation" },
                    { key: "person", label: "Person / source" },
                ]}
                rows={value.event_chronology}
                onChange={(rows) => onChange("event_chronology", rows)}
            />

            <CheckboxGroup
                label="Actual impacts"
                options={impactOptions.map((v) => ({ label: v, value: v }))}
                value={value.actual_impacts}
                onChange={(v) => onChange("actual_impacts", v)}
            />

            <CheckboxGroup
                label="Potential impacts"
                options={impactOptions.map((v) => ({ label: v, value: v }))}
                value={value.potential_impacts}
                onChange={(v) => onChange("potential_impacts", v)}
            />

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <FormField
                    label="Injury classification"
                    name="injury_classification"
                    type="select"
                    value={value.injury_classification}
                    onChange={change("injury_classification")}
                    options={[
                        { value: "None", label: "None" },
                        { value: "First aid", label: "First aid" },
                        { value: "Medical treatment", label: "Medical treatment" },
                        { value: "Lost time injury", label: "Lost time injury" },
                        { value: "Fatality", label: "Fatality" },
                    ]}
                />

                <FormField
                    label="Operational delay (hours)"
                    name="operational_delay_hours"
                    type="number"
                    value={value.operational_delay_hours}
                    onChange={change("operational_delay_hours")}
                />
            </div>

            <FormField
                label="Description of actual effects"
                name="actual_effects_description"
                type="textarea"
                value={value.actual_effects_description}
                onChange={change("actual_effects_description")}
            />

            <FormField
                label="Credible worst outcome"
                name="credible_worst_outcome"
                type="textarea"
                value={value.credible_worst_outcome}
                onChange={change("credible_worst_outcome")}
            />
        </section>
    );
}