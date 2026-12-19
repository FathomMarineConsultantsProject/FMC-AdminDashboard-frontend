import { AMBER, Bar, Card, Donut, GREEN, GREY, INK, LegendItem, PILLAR_META, PILLAR_ORDER, RED, Ring, SectionTitle, Swatch, Unavailable, chipFor, num, toneStyle } from "./ui";
import type { Attention, Certificates, CertBucket, CompanyComparison, Departments, PillarKey, RankMatrix, TopGaps } from "./types";
import {RANK_PRIORITY} from "../../pages/Crew"
/* ------------------------------------------------------------------ */
/* Company Comparison                                                  */
/* ------------------------------------------------------------------ */
const CMP_COLORS = ["#1E3A8A", "#3B82F6", "#A5C8FA"];
// const sortedRows = [...data.rows].sort((a, b) => {
//     const rankA = a.rank.trim().toUpperCase();
//     const rankB = b.rank.trim().toUpperCase();

//     const priorityA = RANK_PRIORITY[rankA] ?? 999;
//     const priorityB = RANK_PRIORITY[rankB] ?? 999;

//     return priorityA - priorityB
//         || rankA.localeCompare(rankB);
// });
export function CompanyComparisonCard({ data }: { data: CompanyComparison }) {
  const list = data.companies.slice(0, 3);
  return (
    <Card style={{ gap: 16, flex: "2 1 640px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 8 }}>
        <SectionTitle title="Company Comparison" sub="Competency index and pillar scores by management company (the three largest crews)" />
        <div style={{ display: "flex", gap: 14, fontSize: 12, color: INK, flexWrap: "wrap" }}>
          {list.map((c, i) => (
            <LegendItem key={c.companyId} color={CMP_COLORS[i]}>
              {c.name}
            </LegendItem>
          ))}
        </div>
      </div>
      {list.length === 0 ? (
        <Unavailable>No company has crew yet.</Unavailable>
      ) : (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12 }}>
            {list.map((c, i) => (
              <div key={c.companyId} style={{ display: "flex", gap: 12, alignItems: "center", padding: "10px 12px", borderRadius: 12, background: "#F6F8FD" }}>
                <Ring size={72} value={c.index} color={CMP_COLORS[i]} track="#E2E8F5" stroke={12}>
                  <span style={{ fontSize: 20, fontWeight: 800 }}>{c.index ?? "—"}</span>
                </Ring>
                <div style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
                  <b style={{ fontSize: 14 }}>{c.name}</b>
                  <span style={{ fontSize: 12, color: INK }}>{c.weakest ? `Weakest: ${c.weakest.label} ${Math.round(c.weakest.value)}` : "No pillar data yet"}</span>
                </div>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 10, height: 230, alignItems: "stretch", paddingTop: 8 }}>
            <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", fontSize: 11, color: INK, paddingBottom: 26, textAlign: "right", width: 24 }}>
              <span>100</span>
              <span>75</span>
              <span>50</span>
              <span>25</span>
              <span>0</span>
            </div>
            <div style={{ flex: 1, display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: 16 }}>
              {PILLAR_ORDER.map((k: PillarKey) => (
                <div key={k} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <div style={{ flex: 1, display: "flex", gap: 4, alignItems: "flex-end", borderBottom: "1px solid #E5E7EB" }}>
                    {list.map((c, i) => (
                      <div key={c.companyId} title={`${c.name}: ${c[k] ?? "no data"}`} style={{ flex: 1, height: `${c[k] ?? 0}%`, background: CMP_COLORS[i], borderRadius: "4px 4px 0 0" }} />
                    ))}
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 600, textAlign: "center" }}>{PILLAR_META[k].label}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Department Comparison                                               */
/* ------------------------------------------------------------------ */
const DEPT_COLORS: Record<string, string> = { Deck: "#1E3A8A", Engine: "#0E9F8E", Catering: "#E7A93B" };

export function DepartmentCard({ data }: { data: Departments }) {
  const depts = data.departments;
  return (
    <Card style={{ gap: 14, flex: "1 1 340px" }}>
      <SectionTitle title="Department Comparison" sub="Crew share and competency index" />
      {depts.length === 0 ? (
        <Unavailable>No crew with a recognisable rank yet.</Unavailable>
      ) : (
        <>
          <div style={{ display: "flex", justifyContent: "center" }}>
            <Donut size={170} label={depts.map((d) => `${d.name} ${d.crew} crew`).join(", ")} slices={depts.map((d) => ({ value: d.crew, color: DEPT_COLORS[d.name] ?? GREY }))}>
              <span style={{ fontSize: 28, fontWeight: 800, lineHeight: 1 }}>{num(data.totalCrew - data.unclassified)}</span>
              <span style={{ fontSize: 12, color: INK }}>seafarers</span>
            </Donut>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: 13 }}>
            {depts.map((d) => (
              <div key={d.name} style={{ display: "grid", gridTemplateColumns: "1fr auto auto", gap: 12, alignItems: "center" }}>
                <span style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <Swatch color={DEPT_COLORS[d.name] ?? GREY} />
                  {d.name}
                </span>
                <span style={{ color: INK }}>{num(d.crew)} crew</span>
                <span className="al-st" style={d.index != null && d.index >= 70 ? { background: "#E6EEFC", color: "#1F4FB0" } : { background: "#FDF1DC", color: "#8A5A06" }}>
                  Index {d.index ?? "—"}
                </span>
              </div>
            ))}
          </div>
          {data.unclassified > 0 ? <span style={{ fontSize: 12, color: INK }}>{num(data.unclassified)} seafarers have a rank that does not map to Deck, Engine or Catering.</span> : null}
        </>
      )}
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Competency Matrix                                                   */
/* ------------------------------------------------------------------ */
const lvClass = (l: number | null) => (l ? `al-lv al-l${l}` : "al-lv");
const fmt1 = (v: number | null) => (v == null ? "—" : v.toFixed(1));

export function RankMatrixSection({ data }: { data: RankMatrix }) {
  const sortedRows = [...data.rows].sort((a, b) => {
    const rankA = a.rank.trim().toUpperCase();
    const rankB = b.rank.trim().toUpperCase();

    const priorityA = RANK_PRIORITY[rankA] ?? 999;
    const priorityB = RANK_PRIORITY[rankB] ?? 999;

    return priorityA - priorityB
      || rankA.localeCompare(rankB);
  });
  const legend = [
    { l: 4, t: "Expert ≥3.5" },
    { l: 3, t: "Proficient 3.0–3.4" },
    { l: 2, t: "Developing 2.5–2.9" },
    { l: 1, t: "Gap <2.5" },
  ];
  return (
    <section className="al-card" style={{ padding: "22px 24px", display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: 12 }}>
        <SectionTitle title="Competency Matrix" sub="Average proficiency by rank and pillar, scored 1–4 (1 + 3 × pillar %)" />
        <div style={{ display: "flex", flexWrap: "wrap", gap: 14, fontSize: 12, color: INK, alignItems: "center" }}>
          {legend.map((x) => (
            <span key={x.l} style={{ display: "flex", gap: 6, alignItems: "center" }}>
              <span className={lvClass(x.l)} style={{ minWidth: 28, padding: "2px 0" }}>{x.l}</span>
              {x.t}
            </span>
          ))}
        </div>
      </div>
      {data.rows.length === 0 ? (
        <Unavailable>No crew ranks to show yet.</Unavailable>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table className="al-mx">
            <thead>
              <tr>
                <th scope="col" style={{ width: "17%", textAlign: "left" }}>Rank</th>
                <th scope="col" style={{ width: "7%" }}>Crew</th>
                {PILLAR_ORDER.map((k) => (
                  <th key={k} scope="col" style={{ width: "11%", color: INK }}>{PILLAR_META[k].label}</th>
                ))}
                <th scope="col" style={{ width: "10%" }}>Overall</th>
                <th scope="col" style={{ width: "11%" }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {sortedRows.map((r) => (
                <tr key={r.rank}>
                  <th scope="row" style={{ textAlign: "left", fontWeight: 600 }}>{r.rank}</th>
                  <td style={{ textAlign: "center", color: INK }}>{r.crew}</td>
                  {PILLAR_ORDER.map((k) => (
                    <td key={k} style={{ textAlign: "center" }}>
                      <span className={lvClass(r.levels[k])}>{fmt1(r.scores[k])}</span>
                    </td>
                  ))}
                  <td style={{ textAlign: "center", fontWeight: 700 }}>{fmt1(r.overall)}</td>
                  <td style={{ textAlign: "center" }}>{r.status ? <span className="al-st" style={toneStyle[r.status]}>{r.status}</span> : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Certificate Validity                                                */
/* ------------------------------------------------------------------ */
const certSlices = (b: Omit<CertBucket, "name">) => [
  { value: b.active, color: GREEN },
  { value: b.expiringSoon, color: AMBER },
  { value: b.expired + b.failed, color: RED },
  { value: b.revoked, color: GREY },
];

export function CertificatesSection({ data }: { data: Certificates }) {
  const o = data.overall;
  const ships = data.ships.slice(0, 5);
  const ranks = data.ranks.slice(0, 6);
  return (
    <section className="al-card" style={{ padding: "22px 24px", display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: 8 }}>
        <SectionTitle title="Certificate Validity" sub="Overall, ship-wise (current ship) and rank-wise" />
        <div style={{ display: "flex", gap: 14, fontSize: 12, color: INK, flexWrap: "wrap" }}>
          <LegendItem color={GREEN}>Valid</LegendItem>
          <LegendItem color={AMBER}>Expiring soon</LegendItem>
          <LegendItem color={RED}>Expired</LegendItem>
          <LegendItem color={GREY}>Revoked</LegendItem>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 20 }}>
        <div style={{ display: "flex", gap: 18, alignItems: "center", padding: 16, borderRadius: 12, background: "#F6FBF8" }}>
          <Donut size={150} track="#E5E7EB" label={`${o.total} certificates`} slices={certSlices(o)}>
            <span style={{ fontSize: 30, fontWeight: 800, lineHeight: 1 }}>{o.validityPercent == null ? "—" : `${o.validityPercent}%`}</span>
            <span style={{ fontSize: 12, color: INK }}>validity</span>
          </Donut>
          <div style={{ display: "grid", gridTemplateColumns: "auto auto", gap: "8px 16px", fontSize: 13 }}>
            <span style={{ color: INK }}>Total</span>
            <b>{num(o.total)}</b>
            <span style={{ color: INK }}>Active</span>
            <b>{num(o.active)}</b>
            <span style={{ color: INK }}>Expiring soon</span>
            <b>{num(o.expiringSoon)}</b>
            <span style={{ color: INK }}>Expired</span>
            <b>{num(o.expired + o.failed)}</b>
            <span style={{ color: INK }}>Revoked</span>
            <b>{num(o.revoked)}</b>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <span style={{ fontSize: 14, fontWeight: 700 }}>Ship-wise</span>
          {ships.length === 0 ? <Unavailable>No certificates recorded yet.</Unavailable> : null}
          {ships.map((s) => (
            <div key={s.name} style={{ display: "flex", gap: 12, alignItems: "center", padding: "10px 12px", border: "1px solid #EEF0F3", borderRadius: 12 }}>
              <Donut size={60} stroke={14} track="#E5E7EB" label={`${s.name}: ${s.total} certificates`} slices={certSlices(s)}>
                <span style={{ fontSize: 16, fontWeight: 800 }}>{s.total}</span>
              </Donut>
              <div style={{ display: "flex", flexDirection: "column", gap: 2, flex: 1, minWidth: 0 }}>
                <b style={{ fontSize: 14 }}>{s.name}</b>
                <span style={{ fontSize: 12, color: INK }}>
                  {s.active} active · {s.valid} valid · {s.expired + s.failed} expired
                </span>
              </div>
              <span className="al-st" style={chipFor(s.validityPercent)}>{s.validityPercent == null ? "—" : `${s.validityPercent}%`}</span>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <span style={{ fontSize: 14, fontWeight: 700 }}>Rank-wise</span>
          {ranks.length === 0 ? <Unavailable>No certificates recorded yet.</Unavailable> : null}
          {ranks.map((r) => (
            <div key={r.name} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
                <span>{r.name}</span>
                <span>
                  <b>{r.total}</b> · {r.validityPercent ?? 0}% valid
                </span>
              </div>
              <div style={{ display: "flex", height: 14, borderRadius: 7, overflow: "hidden", background: "#F3F4F6" }}>
                {certSlices(r).map((s, i) => (
                  <div key={i} style={{ width: `${r.total ? (s.value / r.total) * 100 : 0}%`, background: s.color }} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Seafarers needing attention (rule based) + Top Competency Gaps      */
/* ------------------------------------------------------------------ */
export function AttentionCard({ data }: { data: Attention }) {
  return (
    <Card style={{ gap: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
        <SectionTitle title="Seafarers Needing Attention" sub={`${data.rule}. Listed from real records, not a prediction.`} />
        <span style={{ fontSize: 13, fontWeight: 600, whiteSpace: "nowrap", color: INK }}>{num(data.total)} flagged</span>
      </div>
      {data.rows.length === 0 ? (
        <Unavailable>No seafarer is flagged right now.</Unavailable>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table className="al-rk">
            <thead>
              <tr>
                <th scope="col" style={{ width: "24%" }}>Seafarer</th>
                <th scope="col" style={{ width: "22%" }}>Rank · Company</th>
                <th scope="col" style={{ width: "40%" }}>Key driver</th>
                <th scope="col" style={{ width: "14%", textAlign: "right" }}>Issues</th>
              </tr>
            </thead>
            <tbody>
              {data.rows.map((r) => (
                <tr key={r.userId}>
                  <th scope="row" style={{ fontWeight: 600 }}>{r.seafarer}</th>
                  <td>{[r.rank, r.company].filter(Boolean).join(" · ")}</td>
                  <td style={{ color: INK }}>{r.keyDriver}</td>
                  <td style={{ textAlign: "right" }}>
                    <span className="al-st" style={r.issues >= 3 ? { background: "#FCE6E4", color: "#A3271C" } : { background: "#FDF1DC", color: "#8A5A06" }}>{r.issues}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

const GAP_COLORS = ["#0E9F8E", "#7C6CF0", "#2F6FE4", "#D88A1C", "#C2418F", "#1E3A8A"];

export function TopGapsCard({ data }: { data: TopGaps }) {
  const max = Math.max(1, ...data.rows.map((r) => r.seafarers));
  return (
    <Card style={{ gap: 14, flex: "1 1 340px" }}>
      <SectionTitle title="Top Competency Gaps" sub="Seafarers with unfinished training, by training category" />
      {data.rows.length === 0 ? <Unavailable>No open gaps.</Unavailable> : null}
      {data.rows.map((r, i) => (
        <div key={r.element} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, gap: 8 }}>
            <span>{r.element}</span>
            <b>{r.seafarers}</b>
          </div>
          <Bar value={r.seafarers} max={max} color={GAP_COLORS[i % GAP_COLORS.length]} />
        </div>
      ))}
    </Card>
  );
}
