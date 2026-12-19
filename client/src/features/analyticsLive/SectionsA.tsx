import { Bar, Card, Donut, INK, Ring, SectionTitle, Stat, Swatch, Unavailable, PILLAR_META, PILLAR_ORDER, arrow, num } from "./ui";
import type { IncidentRequests, Pillars, Snapshot, TrainingTrend } from "./types";

/* ------------------------------------------------------------------ */
/* Live Fleet Snapshot                                                 */
/* ------------------------------------------------------------------ */
export function SnapshotSection({ data }: { data: Snapshot }) {
  return (
    <section className="al-card" style={{ padding: "22px 24px", display: "flex", flexDirection: "column", gap: 16, border: "1.5px solid #BFE8D6" }}>
      <SectionTitle title="Live Fleet Snapshot" sub="From the Marine Dashboard home and Analytics Overview" live />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 12 }}>
        <RingTile value={data.certificateValidity} color="#D88A1C" track="#FBEACB" title="Certificate Compliance" sub="Valid certificates, all vessels" />
        <RingTile value={data.trainingCompletion} color="#7C6CF0" track="#E3E0FC" title="Training Completion" sub="Completed enrolments" />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12 }}>
        <Stat label="Total Ships" value={num(data.totalShips)} sub={`Across ${num(data.totalCompanies)} ${data.totalCompanies === 1 ? "company" : "companies"}`} />
        <Stat label="Seafarers" value={num(data.seafarers)} sub={`${num(data.onboard)} onboard`} />
        <Stat label="Companies" value={num(data.totalCompanies)} sub="On the platform" />
        <Stat label="Open Incidents" value={num(data.openIncidents)} sub={data.openIncidents > 0 ? "Needs review" : "None open"} />
        <Stat label="Training Pending" value={num(data.trainingPending)} sub="Assigned, not complete" />
        <Stat label="Active Modules" value={num(data.activeModules)} sub="Live in the LMS" />
      </div>
    </section>
  );
}

function RingTile({ value, color, track, title, sub }: { value: number | null; color: string; track: string; title: string; sub: string }) {
  return (
    <div style={{ display: "flex", gap: 14, alignItems: "center", padding: "12px 16px", borderRadius: 12, background: "#F7F9FB" }}>
      <Ring size={84} value={value} color={color} track={track} stroke={12}>
        <span style={{ fontSize: 20, fontWeight: 800, color: INK }}>{value == null ? "—" : `${Math.round(value)}%`}</span>
      </Ring>
      <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <span style={{ fontSize: 14, fontWeight: 700, color: INK }}>{title}</span>
        <span style={{ fontSize: 12, color: INK }}>{sub}</span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Training Completion Trend                                           */
/* ------------------------------------------------------------------ */
export function TrainingTrendCard({ data }: { data: TrainingTrend }) {
  const pts = data.points.filter((p) => p.completion != null);
  const first = data.points[0]?.month;
  const last = data.points[data.points.length - 1]?.month;
  const values = pts.map((p) => p.completion as number);
  const lo = values.length ? Math.min(50, Math.floor(Math.min(...values) / 25) * 25) : 50;
  const y = (v: number) => 200 - ((v - lo) / (100 - lo)) * 160;
  const n = data.points.length;
  const x = (i: number) => (n > 1 ? 40 + (i * 480) / (n - 1) : 280);
  const idx = (p: (typeof data.points)[number]) => data.points.indexOf(p);
  const line = pts.map((p) => `${x(idx(p))},${y(p.completion as number)}`).join(" ");
  const hasTarget = data.target != null;
  const ticks = [100, (100 + lo) / 2, lo];

  return (
    <Card style={{ gap: 10, flex: "2 1 560px" }}>
      <SectionTitle title="Training Completion Trend" sub={`Completed vs enrolled courses, ${first ?? ""}–${last ?? ""} · cumulative at each month end`} live />
      {pts.length < 2 ? (
        <Unavailable>Not enough completion history to draw a trend yet.</Unavailable>
      ) : (
        <svg viewBox="0 0 540 240" style={{ width: "100%" }} role="img" aria-label={`Training completion from ${Math.round(values[0])} percent to ${Math.round(values[values.length - 1])} percent`}>
          <g stroke="#EEF0F3" strokeWidth="1">
            {ticks.map((t) => (
              <line key={t} x1="40" y1={y(t)} x2="520" y2={y(t)} />
            ))}
          </g>
          <g fontFamily="Inter, sans-serif" fontSize="12" fill={INK} textAnchor="end">
            {ticks.map((t) => (
              <text key={t} x="32" y={y(t) + 4}>
                {Math.round(t)}
              </text>
            ))}
          </g>
          {hasTarget ? <polyline points={`40,${y(data.target as number)} 520,${y(data.target as number)}`} fill="none" stroke="#6B7280" strokeWidth="2" strokeDasharray="6 5" /> : null}
          <polygon points={`${line} ${x(idx(pts[pts.length - 1]))},200 ${x(idx(pts[0]))},200`} fill="rgba(124,108,240,0.12)" />
          <polyline points={line} fill="none" stroke="#7C6CF0" strokeWidth="3" strokeLinejoin="round" />
          <g fill="#FFFFFF" stroke="#7C6CF0" strokeWidth="2.5">
            {pts.map((p) => (
              <circle key={p.asOf} cx={x(idx(p))} cy={y(p.completion as number)} r="5" />
            ))}
          </g>
          <g fontFamily="Inter, sans-serif" fontSize="12" fontWeight="700" fill={INK} textAnchor="middle" stroke="#FFFFFF" strokeWidth="4" paintOrder="stroke">
            {pts.map((p) => (
              <text key={p.asOf} x={Math.min(idx(p) === n - 1 ? x(idx(p)) - 12 : x(idx(p)), 508)} y={y(p.completion as number) - 12}>
                {Math.round(p.completion as number)}
              </text>
            ))}
          </g>
          <g fontFamily="Inter, sans-serif" fontSize="12" fill={INK} textAnchor="middle">
            {data.points.map((p, i) => (
              <text key={p.asOf} x={x(i)} y="226">
                {p.month}
              </text>
            ))}
          </g>
        </svg>
      )}
      <div style={{ display: "flex", gap: 18, fontSize: 13, color: INK }}>
        <span style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <span style={{ width: 18, height: 3, background: "#7C6CF0" }} />
          Actual
        </span>
        {hasTarget ? (
          <span style={{ display: "flex", gap: 6, alignItems: "center" }}>
            <span style={{ width: 18, borderTop: "2px dashed #6B7280" }} />
            Target
          </span>
        ) : null}
      </div>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Incident Training Requests                                          */
/* ------------------------------------------------------------------ */
const INCIDENT_COLORS = ["#0E9F8E", "#D88A1C", "#7C6CF0", "#C2418F", "#2F6FE4"];

export function IncidentRequestsCard({ data }: { data: IncidentRequests }) {
  const top = data.byIncident.slice(0, 4);
  const rest = data.byIncident.slice(4).reduce((a, b) => a + b.count, 0);
  const groups = rest > 0 ? [...top, { title: "Other incidents", count: rest }] : top;
  const latest = data.latestRequestAt ? new Date(data.latestRequestAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : null;
  return (
    <Card style={{ gap: 14, flex: "1 1 340px" }}>
      <SectionTitle title="Incident Training Requests" sub="Training requested in response to incidents" live />
      <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
        <Donut size={110} label={`${data.totalRequests} requests`} slices={groups.map((g, i) => ({ value: g.count, color: INCIDENT_COLORS[i % INCIDENT_COLORS.length] }))}>
          <span style={{ fontSize: 26, fontWeight: 800, lineHeight: 1, color: INK }}>{data.totalRequests}</span>
          <span style={{ fontSize: 11, color: INK }}>requests</span>
        </Donut>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 13, color: INK, minWidth: 0 }}>
          {groups.length === 0 ? <span>No requests yet</span> : null}
          {groups.map((g, i) => (
            <span key={g.title} style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <Swatch color={INCIDENT_COLORS[i % INCIDENT_COLORS.length]} />
              <span>
                <b>{g.count}</b> {g.title}
              </span>
            </span>
          ))}
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8, borderTop: "1px solid #EEF0F3", paddingTop: 12 }}>
        <span style={{ fontSize: 13, fontWeight: 700, color: INK }}>Formats requested</span>
        {data.formats.length === 0 ? <span style={{ fontSize: 12, color: INK }}>No formats requested yet</span> : null}
        {data.formats.map((f) => (
          <div key={f.format} style={{ display: "grid", gridTemplateColumns: "80px 1fr 20px", gap: 8, alignItems: "center", fontSize: 13, color: INK }}>
            <span>{f.format}</span>
            <Bar value={f.count} max={Math.max(data.totalRequests, 1)} color="#0E9F8E" />
            <b>{f.count}</b>
          </div>
        ))}
        {latest ? <span style={{ fontSize: 12, color: INK }}>Latest request {latest} · one request can ask for several formats</span> : null}
      </div>
      <div style={{ display: "flex", gap: 12, borderTop: "1px solid #EEF0F3", paddingTop: 12 }}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
          <span style={{ fontSize: 22, fontWeight: 800, color: INK }}>{data.newUsersLast7Days}</span>
          <span style={{ fontSize: 12, color: INK }}>new {data.newUsersLast7Days === 1 ? "user" : "users"}, last 7 days</span>
        </div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
          <span style={{ fontSize: 22, fontWeight: 800, color: INK }}>{data.activeUsersLast15Days}</span>
          <span style={{ fontSize: 12, color: INK }}>{data.activeUsersLast15Days === 1 ? "user" : "users"} active, last 15 days</span>
        </div>
      </div>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Fleet Competency Index + Pillar Scores                              */
/* ------------------------------------------------------------------ */
export function IndexCard({ data }: { data: Pillars }) {
  const { index } = data;
  const v = index.value ?? 0;
  const prev = index.previous;
  return (
    <Card style={{ flexDirection: "row", flexWrap: "wrap", gap: 24, alignItems: "center", flex: "1 1 380px" }}>
      <div style={{ position: "relative", width: 200, height: 200, flex: "none" }}>
        <svg viewBox="0 0 200 200" width="200" height="200" role="img" aria-label={`Competency index ${index.value ?? "not available"} out of 100`}>
          <circle cx="100" cy="100" r="80" fill="none" stroke="#EDEBFD" strokeWidth="18" />
          {v > 0 ? <circle cx="100" cy="100" r="80" fill="none" stroke="#7C6CF0" strokeWidth="18" strokeLinecap="round" strokeDasharray={`${((v / 100) * 502.7).toFixed(1)} 502.7`} transform="rotate(-90 100 100)" /> : null}
          <circle cx="100" cy="100" r="62" fill="none" stroke="#F3F4F6" strokeWidth="7" />
          {prev ? <circle cx="100" cy="100" r="62" fill="none" stroke="#C4BCF8" strokeWidth="7" strokeLinecap="round" strokeDasharray={`${((prev / 100) * 389.6).toFixed(1)} 389.6`} transform="rotate(-90 100 100)" /> : null}
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <span style={{ fontSize: 52, fontWeight: 800, lineHeight: 1 }}>{index.value ?? "—"}</span>
          <span style={{ fontSize: 13, color: INK, marginTop: 4 }}>of 100</span>
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10, flex: 1, minWidth: 150 }}>
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Fleet Competency Index</h2>
        <span style={{ fontSize: 14, fontWeight: 600, color: INK }}>{index.change != null ? `${arrow(index.change)} ${index.change === 0 ? "" : "from last month"}` : "No last-month comparison yet"}</span>
        <div style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 13, color: INK }}>
          <span style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <Swatch color="#7C6CF0" />
            This month · {index.value ?? "—"}
          </span>
          <span style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <Swatch color="#C4BCF8" />
            Last month · {prev ?? "—"}
          </span>
        </div>
        <div style={{ display: "flex", gap: 18, paddingTop: 8, borderTop: "1px solid #EEF0F3" }}>
          <Metric value={num(index.assessed)} label={`of ${num(index.totalCrew)} assessed`} />
          <Metric value={num(index.openGaps)} label="open gaps" />
          <Metric value={num(index.atRisk)} label="at-risk" />
        </div>
        <span style={{ fontSize: 12, color: INK }}>Average of: {index.pillarsCounted.map((k) => PILLAR_META[k].label).join(", ") || "no pillar has data yet"}</span>
      </div>
    </Card>
  );
}

function Metric({ value, label }: { value: string; label: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      <span style={{ fontSize: 22, fontWeight: 700 }}>{value}</span>
      <span style={{ fontSize: 12, color: INK }}>{label}</span>
    </div>
  );
}

export function PillarScoresCard({ data }: { data: Pillars }) {
  return (
    <Card style={{ gap: 14, flex: "2 1 640px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: 8 }}>
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Pillar Scores</h2>
        <span style={{ fontSize: 13, color: INK }}>Achieved vs required · change from last month</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 12 }}>
        {data.pillars.map((p) => {
          const m = PILLAR_META[p.key];
          return (
            <div key={p.key} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, padding: "12px 6px", borderRadius: 12, background: m.tint }}>
              <Ring size={112} value={p.value} color={m.color} track={m.track} stroke={11}>
                <span style={{ fontSize: p.value == null ? 22 : 26, fontWeight: 800, color: INK }}>{p.value == null ? "—" : `${p.value}%`}</span>
              </Ring>
              <span style={{ fontSize: 15, fontWeight: 700 }}>{p.label}</span>
              <span style={{ fontSize: 12, color: INK, textAlign: "center", padding: "0 6px" }}>
                {p.available ? (
                  <>
                    Required {p.required}
                    {p.change != null ? (
                      <>
                        {" "}
                        · <b style={{ color: INK }}>{arrow(p.change)}</b>
                      </>
                    ) : null}
                  </>
                ) : (
                  "Awaiting Unity data"
                )}
              </span>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Competency Map                                                      */
/* ------------------------------------------------------------------ */
export function CompetencyMap({ data }: { data: Pillars }) {
  const items = PILLAR_ORDER.map((k) => data.pillars.find((p) => p.key === k)).filter((p): p is NonNullable<typeof p> => !!p);
  return (
    <section className="al-card" style={{ padding: "22px 24px", display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: 8 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Competency Map</h2>
          <span style={{ fontSize: 13, color: INK }}>How each pillar feeds the fleet index, with its live measures</span>
        </div>
      </div>
      <div style={{ overflowX: "auto" }}>
        <div style={{ display: "flex", alignItems: "center", minWidth: 1040, padding: "4px 0" }}>
          <div style={{ flex: "none", width: 190, padding: "18px 20px", borderRadius: 14, background: "#D5D6FB", display: "flex", flexDirection: "column", gap: 4 }}>
            <span style={{ fontSize: 18, fontWeight: 800, color: INK, lineHeight: 1.2 }}>Competency 360</span>
            <span style={{ fontSize: 13, color: INK }}>
              Fleet index <b>{data.index.value ?? "—"}</b> / 100
            </span>
          </div>
          <div style={{ flex: "none", width: 28, height: 2, background: "#6A9ACF" }} />
          <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
            {items.map((p, i) => {
              const m = PILLAR_META[p.key];
              const first = i === 0;
              const last = i === items.length - 1;
              const measures = data.measures[p.key] ?? [];
              return (
                <div key={p.key} style={{ position: "relative", display: "flex", alignItems: "center", padding: "8px 0 8px 28px" }}>
                  <div style={{ position: "absolute", left: 0, top: first ? "50%" : 0, ...(last ? { height: first ? 0 : "50%" } : { bottom: 0 }), width: 2, background: "#6A9ACF" }} />
                  <div style={{ position: "absolute", left: 0, top: "50%", width: 28, height: 2, background: "#6A9ACF" }} />
                  <div style={{ flex: "none", width: 170, padding: "12px 14px", borderRadius: 12, background: m.node, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 15, fontWeight: 700, color: INK }}>{p.label}</span>
                    <span style={{ fontSize: 15, fontWeight: 800, color: INK }}>{p.value == null ? "—" : `${p.value}%`}</span>
                  </div>
                  <div style={{ flex: "none", width: 24, height: 2, background: m.line }} />
                  <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                    {measures.length === 0 ? (
                      <span style={{ padding: "8px 12px", borderRadius: 10, border: `1.5px solid ${m.chip}`, fontSize: 13, background: "#FFFFFF" }}>{p.note ? "Awaiting Unity completion data" : "No measures yet"}</span>
                    ) : (
                      measures.map((x) => (
                        <span key={x.key} style={{ padding: "8px 12px", borderRadius: 10, border: `1.5px solid ${m.chip}`, fontSize: 13, background: "#FFFFFF" }}>
                          {x.label}{" "}
                          <b>
                            {num(x.value)}
                            {x.unit}
                          </b>
                        </span>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

