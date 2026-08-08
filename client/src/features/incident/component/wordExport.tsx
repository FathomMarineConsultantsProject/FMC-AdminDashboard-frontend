import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } from "docx";
import { saveAs } from "file-saver";

export const exportIncidentToWord = async (incidentData: any) => {
    const aiData = incidentData.ai_dashboard_data || {};

    const doc = new Document({
        sections: [{
            properties: {},
            children: [
                // 1. HEADER TITLE
                new Paragraph({
                    text: `Incident Report: ${incidentData.reference_code || incidentData.incident_id.slice(0,8).toUpperCase()}`,
                    heading: HeadingLevel.HEADING_1,
                    alignment: AlignmentType.CENTER,
                    spacing: { after: 400 },
                }),

                // 2. INCIDENT METADATA
                new Paragraph({
                    children: [
                        new TextRun({ text: "Title: ", bold: true }),
                        new TextRun(incidentData.title || "N/A"),
                    ],
                }),
                new Paragraph({
                    children: [
                        new TextRun({ text: "Severity: ", bold: true }),
                        new TextRun(incidentData.severity || "N/A"),
                    ],
                }),
                new Paragraph({
                    children: [
                        new TextRun({ text: "Location: ", bold: true }),
                        new TextRun(incidentData.location_on_ship || "N/A"),
                    ],
                    spacing: { after: 400 },
                }),

                // 3. MANUAL REPORT SECTION
                new Paragraph({
                    text: "Manual Incident Report",
                    heading: HeadingLevel.HEADING_2,
                    spacing: { before: 400, after: 200 },
                }),
                createDataRow("Description", incidentData.description),
                createDataRow("Immediate Action", incidentData.immediate_action),
                createDataRow("Root Cause", incidentData.root_cause),
                createDataRow("Corrective Action", incidentData.corrective_action),
                createDataRow("Preventive Action", incidentData.preventive_action),
                createDataRow("Lessons Learned", incidentData.lesson_learned),

                // 4. AI ASSESSMENT SECTION
                new Paragraph({
                    text: "Threat Assessment",
                    heading: HeadingLevel.HEADING_2,
                    spacing: { before: 400, after: 200 },
                }),
                createDataRow("Threat Score", `${aiData.danger_gauge?.score || 0}/100 - ${aiData.danger_gauge?.label || 'N/A'}`),
                createDataRow("Smart Tags", aiData.smart_tags?.join(", ") || "N/A"),
                createDataRow("Origin", aiData.fishbone_mapping?.primary_category || "N/A"),
                createDataRow("Contributing Factor", aiData.fishbone_mapping?.factor || "N/A"),

                // 5. AI TIMELINE
                new Paragraph({
                    text: "Incident Timeline",
                    heading: HeadingLevel.HEADING_2,
                    spacing: { before: 400, after: 200 },
                }),
                ...(aiData.timeline_events || []).map((event: any) => {
                   // const eventTime = new Date(event.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                    return new Paragraph({
                        children: [
                           // new TextRun({ text: `[${eventTime}] ${event.type}: `, bold: true }),
                            new TextRun(event.description),
                        ],
                        spacing: { after: 120 },
                    });
                }),
            ],
        }],
    });

    // Generate and download the file
    const blob = await Packer.toBlob(doc);
    saveAs(blob, `Incident_Report_${incidentData.reference_code || incidentData.incident_id.slice(0,8)}.docx`);
};

// Helper function to format rows neatly
const createDataRow = (title: string, value: string) => {
    return new Paragraph({
        children: [
            new TextRun({ text: `${title}: `, bold: true }),
            new TextRun(value || "Not provided"),
        ],
        spacing: { after: 200 },
    });
};