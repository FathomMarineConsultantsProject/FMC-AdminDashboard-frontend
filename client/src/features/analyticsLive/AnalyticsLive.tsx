import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";
import "./analyticsLive.css";
import { fetchAnalyticsLive, fetchCompanyOptions, fetchShipOptions } from "./api";
import type { Option } from "./api";
import { exportAnalyticsReport } from "./exportReport";
import { CompetencyMap, IncidentRequestsCard, IndexCard, PillarScoresCard, SnapshotSection, TrainingTrendCard } from "./SectionsA";
import { CompaniesSection, CompanyFleetSection, CrewReadinessCard, IndexTrendsCard, MonthCompareCard, PillarBalanceCard, ReadyByVesselCard, WhoIsReadyCard } from "./SectionsB";
import { AttentionCard, CertificatesSection, CompanyComparisonCard, DepartmentCard, RankMatrixSection, TopGapsCard } from "./SectionsC";
import type { Filters, LiveData } from "./types";
import { INK, LiveBadge } from "./ui";
import CompanyOverview from "./CompanyOverview";
//import SeaMilesEngagement from "./SeaMilesEngagement";
//import { getDecodedToken } from "@/config/auth";
const PERIODS = [
  { label: "Last 3 months", months: 3 },
  { label: "Last 6 months", months: 6 },
  { label: "Last 12 months", months: 12 },
];

const selectStyle = {
  height: 40,
  minWidth: 190,
  border: "1px solid #D1D5DB",
  borderRadius: 8,
  padding: "0 12px",
  font: "inherit",
  fontSize: 14,
  color: INK,
  background: "#FFFFFF",
} as const;

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 12, fontWeight: 500, color: INK }}>
      {label}
      {children}
    </label>
  );
}

function SectionError({ name, message }: { name: string; message: string }) {
  return (
    <div className="al-card" role="alert" style={{ padding: "14px 18px", fontSize: 13, color: "#A3271C", background: "#FEF3F2" }}>
      <b>{name}</b> could not be loaded: {message}
    </div>
  );
}

const row = { display: "flex", flexWrap: "wrap", gap: 20, alignItems: "stretch" } as const;

export default function AnalyticsLive() {
  //const currentUser = getDecodedToken();
  const [filters, setFilters] = useState<Filters>({ companyId: "", shipId: "", months: 6 });
  const [fleetCompanyId, setFleetCompanyId] = useState("");
  const [companies, setCompanies] = useState<Option[]>([]);
  const [ships, setShips] = useState<Option[]>([]);
  const [data, setData] = useState<LiveData>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [fatal, setFatal] = useState<string | null>(null);
  const [exportMsg, setExportMsg] = useState<string | null>(null);
  
  
  useEffect(() => {
    fetchCompanyOptions().then(setCompanies).catch(() => setCompanies([]));
  }, []);

  useEffect(() => {
    fetchShipOptions(filters.companyId).then(setShips).catch(() => setShips([]));
  }, [filters.companyId]);

  const handleCompanySelect = (companyId: string) => {
    setFilters((prev) => ({
      ...prev,
      companyId,
      shipId: "",
    }));

    setFleetCompanyId("");
  };

  const load = useCallback(async () => {
    setLoading(true);
    setFatal(null);
    try {
      const res = await fetchAnalyticsLive(filters, fleetCompanyId);
      setData(res.data);
      setErrors(res.errors ?? {});
    } catch (e) {
      const err = e as { response?: { data?: { message?: string } }; message?: string };
      setFatal(err.response?.data?.message ?? err.message ?? "Request failed");
    } finally {
      setLoading(false);
    }
  }, [filters, fleetCompanyId]);

  useEffect(() => {
    void load();
  }, [load]);

  const today = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  const err = (key: string, name: string) => (errors[key] ? <SectionError name={name} message={errors[key]} /> : null);

  const onExport = () => {
    const ok = exportAnalyticsReport(data);
    setExportMsg(ok ? null : "There is no data to export yet.");
  };

  const fleetOptions = companies;

  return (
    <div className="al-root">
      <div style={{ maxWidth: 1392, margin: "0 auto", display: "flex", flexDirection: "column", gap: 20 }}>
        <header style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: 16 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <h1 style={{ margin: 0, fontSize: 28, fontWeight: 800, color: INK }}>Analytics Live Marine Dashboard</h1>
              <LiveBadge />
            </div>
            <span style={{ fontSize: 13, color: INK }}>{today}</span>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "flex-end" }}>
            <Field label="Company">
              <select
                style={selectStyle}
                value={filters.companyId}
                onChange={(e) => setFilters({ ...filters, companyId: e.target.value, shipId: "" })}
              >
                <option value="">All companies</option>
                {companies.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </Field>
            <Field label="Vessel">
              <select style={selectStyle} value={filters.shipId} onChange={(e) => setFilters({ ...filters, shipId: e.target.value })}>
                <option value="">All vessels</option>
                {ships.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </Field>
            <Field label="Period">
              <select style={{ ...selectStyle, minWidth: 160 }} value={filters.months} onChange={(e) => setFilters({ ...filters, months: Number(e.target.value) })}>
                {PERIODS.map((p) => (
                  <option key={p.months} value={p.months}>{p.label}</option>
                ))}
              </select>
            </Field>
            <button
              type="button"
              onClick={onExport}
              disabled={loading}
              style={{ height: 40, padding: "0 18px", border: 0, borderRadius: 8, background: "#112726", color: "#FFFFFF", font: "inherit", fontSize: 14, fontWeight: 600, cursor: loading ? "default" : "pointer", opacity: loading ? 0.6 : 1 }}
            >
              Export report
            </button>
          </div>
        </header>
        <CompanyOverview
          companyId={filters.companyId}
          onSelectCompany={handleCompanySelect}
        />
        {exportMsg ? <div role="status" style={{ fontSize: 13, color: INK }}>{exportMsg}</div> : null}
        {fatal ? (
          <div className="al-card" role="alert" style={{ padding: 20, display: "flex", gap: 12, alignItems: "center", justifyContent: "space-between", color: "#A3271C", background: "#FEF3F2" }}>
            <span>The dashboard could not be loaded: {fatal}</span>
            <button type="button" onClick={() => void load()} style={{ height: 36, padding: "0 14px", borderRadius: 8, border: "1px solid #A3271C", background: "#FFFFFF", color: "#A3271C", font: "inherit", cursor: "pointer" }}>
              Try again
            </button>
          </div>
        ) : null}
        {loading && !data.snapshot ? <div role="status" style={{ padding: 40, textAlign: "center", color: INK }}>Loading live data…</div> : null}

        <div style={{ display: "flex", flexDirection: "column", gap: 20, opacity: loading && data.snapshot ? 0.55 : 1, transition: "opacity .15s" }}>
          {err("snapshot", "Live Fleet Snapshot")}
          {data.snapshot ? <SnapshotSection data={data.snapshot} /> : null}

          <div style={row}>
            {err("trainingTrend", "Training Completion Trend")}
            {data.trainingTrend ? <TrainingTrendCard data={data.trainingTrend} /> : null}
            {err("incidentRequests", "Incident Training Requests")}
            {data.incidentRequests ? <IncidentRequestsCard data={data.incidentRequests} /> : null}
          </div>
          {/* =====================================================
    SEAMILES & TRAINING ENGAGEMENT
===================================================== */}

{/* {currentUser?.user_id != null && (
    <SeaMilesEngagement
        key={String(currentUser.user_id)}
        userId={currentUser.user_id}
        roleId={Number(currentUser.role_id)}
        fleetData={data.seamiles ?? null}
        fleetLoading={loading}
        fleetError={errors.seamiles || fatal || null}

        onRefreshFleet={load}
    />
)} */}

          <div style={row}>
            {err("pillars", "Competency Index")}
            {data.pillars ? (
              <>
                <IndexCard data={data.pillars} />
                <PillarScoresCard data={data.pillars} />
              </>
            ) : null}
          </div>

          {data.pillars ? <CompetencyMap data={data.pillars} /> : null}

          <div style={row}>
            {err("pillarTrends", "Competency Index Trends")}
            {data.pillarTrends ? <IndexTrendsCard data={data.pillarTrends} /> : null}
            {data.pillars ? <MonthCompareCard data={data.pillars} /> : null}
          </div>

          <div style={row}>
            {data.pillars ? <PillarBalanceCard data={data.pillars} /> : null}
            {err("readiness", "Crew Readiness")}
            {data.readiness ? <CrewReadinessCard data={data.readiness} /> : null}
          </div>

          {data.readiness ? (
            <div style={row}>
              <WhoIsReadyCard data={data.readiness} />
              <ReadyByVesselCard data={data.readiness} />
            </div>
          ) : null}

          {err("companies", "Companies, Ships & Crew")}
          {data.companies ? <CompaniesSection data={data.companies} /> : null}

          {err("companyFleet", "Company Fleet")}
          {data.companyFleet ? (
            <CompanyFleetSection data={data.companyFleet} companies={fleetOptions} selected={fleetCompanyId} onSelect={setFleetCompanyId} />
          ) : null}

          <div style={row}>
            {err("companyComparison", "Company Comparison")}
            {data.companyComparison ? <CompanyComparisonCard data={data.companyComparison} /> : null}
            {err("departments", "Department Comparison")}
            {data.departments ? <DepartmentCard data={data.departments} /> : null}
          </div>

          {err("rankMatrix", "Competency Matrix")}
          {data.rankMatrix ? <RankMatrixSection data={data.rankMatrix} /> : null}

          {err("certificates", "Certificate Validity")}
          {data.certificates ? <CertificatesSection data={data.certificates} /> : null}

          <div style={row}>
            <div style={{ flex: "2 1 640px", display: "flex", flexDirection: "column" }}>
              {err("attention", "Seafarers Needing Attention")}
              {data.attention ? <AttentionCard data={data.attention} /> : null}
            </div>
            {err("topGaps", "Top Competency Gaps")}
            {data.topGaps ? <TopGapsCard data={data.topGaps} /> : null}
          </div>
        </div>
      </div>
    </div>
  );
}
