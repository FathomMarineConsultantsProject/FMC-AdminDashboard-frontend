import * as XLSX from "xlsx";
import type { LiveData } from "./types";

type Row = Record<string, string | number | boolean | null>;

// Builds an .xlsx workbook from the dashboard data currently on screen (one sheet per section).
export function exportAnalyticsReport(data: LiveData): boolean {
  const wb = XLSX.utils.book_new();
  const add = (name: string, rows: Row[]) => {
    if (rows.length) XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), name.slice(0, 31));
  };

  if (data.snapshot) {
    const s = data.snapshot;
    add("Snapshot", [
      { Metric: "Ships", Value: s.totalShips },
      { Metric: "Companies", Value: s.totalCompanies },
      { Metric: "Seafarers", Value: s.seafarers },
      { Metric: "Onboard", Value: s.onboard },
      { Metric: "Training completion %", Value: s.trainingCompletion },
      { Metric: "Training pending", Value: s.trainingPending },
      { Metric: "Certificate validity %", Value: s.certificateValidity },
      { Metric: "Open incidents", Value: s.openIncidents },
      { Metric: "Active modules", Value: s.activeModules },
    ]);
  }
  if (data.pillars) {
    add(
      "Pillars",
      data.pillars.pillars.map((p) => ({ Pillar: p.label, Achieved: p.value, Required: p.required, "Last month": p.previous, Change: p.change })),
    );
  }
  if (data.trainingTrend) {
    add(
      "Training trend",
      data.trainingTrend.points.map((p) => ({ "As of": p.asOf, "Completion %": p.completion, Completed: p.completed, Enrolled: p.enrolled })),
    );
  }
  if (data.pillarTrends) {
    add(
      "Index trends",
      data.pillarTrends.points.map((p) => ({ "As of": p.asOf, Index: p.index, Learn: p.learn, Competency: p.competency, Assurance: p.assurance, Intelligence: p.intelligence })),
    );
  }
  if (data.readiness) {
    add(
      "Ready by rank group",
      data.readiness.byRankGroup.map((r) => ({ "Rank group": r.group, "Fully ready": r.ready, Conditionally: r.conditional, Total: r.total })),
    );
    add(
      "Ready by vessel",
      data.readiness.byVessel.map((v) => ({ Vessel: v.ship_name, "Fully ready": v.ready, Conditionally: v.conditional })),
    );
  }
  if (data.companies) {
    add(
      "Companies",
      data.companies.companies.map((c) => ({ Company: c.name, Active: c.active, Ships: c.ships, "Crew accounts": c.accounts, "Ship names": c.shipNames.join(", ") })),
    );
  }
  if (data.companyFleet?.available && data.companyFleet.byVessel) {
    add(
      `${data.companyFleet.company?.name ?? "Company"} fleet`,
      data.companyFleet.byVessel.map((v) => ({ Vessel: v.name, Crew: v.crew, "Average score %": v.averageScore })),
    );
  }
  if (data.companyComparison) {
    add(
      "Company comparison",
      data.companyComparison.companies.map((c) => ({ Company: c.name, Crew: c.crew, Index: c.index, Learn: c.learn, Competency: c.competency, Assurance: c.assurance, Intelligence: c.intelligence })),
    );
  }
  if (data.departments) {
    add(
      "Departments",
      data.departments.departments.map((d) => ({ Department: d.name, Crew: d.crew, Index: d.index })),
    );
  }
  if (data.rankMatrix) {
    add(
      "Competency matrix",
      data.rankMatrix.rows.map((r) => ({
        Rank: r.rank,
        Crew: r.crew,
        Learn: r.scores.learn,
        Competency: r.scores.competency,
        Assurance: r.scores.assurance,
        Intelligence: r.scores.intelligence,
        Overall: r.overall,
        Status: r.status,
      })),
    );
  }
  if (data.certificates) {
    const cert = (b: { name: string; total: number; active: number; expiringSoon: number; expired: number; revoked: number; validityPercent: number | null }, label: string): Row => ({
      [label]: b.name,
      Total: b.total,
      Active: b.active,
      "Expiring soon": b.expiringSoon,
      Expired: b.expired,
      Revoked: b.revoked,
      "Validity %": b.validityPercent,
    });
    add("Certificates by ship", data.certificates.ships.map((s) => cert(s, "Ship")));
    add("Certificates by rank", data.certificates.ranks.map((s) => cert(s, "Rank")));
  }
  if (data.attention) {
    add(
      "Needing attention",
      data.attention.rows.map((r) => ({ Seafarer: r.seafarer, Rank: r.rank, Company: r.company, Ship: r.ship, "Key driver": r.keyDriver, Issues: r.issues })),
    );
  }
  if (data.topGaps) {
    add(
      "Top gaps",
      data.topGaps.rows.map((g) => ({ Category: g.element, Seafarers: g.seafarers })),
    );
  }

  if (wb.SheetNames.length === 0) return false;
  XLSX.writeFile(wb, `analytics-live-${new Date().toISOString().slice(0, 10)}.xlsx`);
  return true;
}
