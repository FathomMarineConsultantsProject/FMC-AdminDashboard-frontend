import { AMBER, Bar, BLUE, Card, Donut, GREEN, INK, LegendItem, PILLAR_META, PILLAR_ORDER, RED, SectionTitle, Stat, Swatch, Unavailable, num, signed } from "./ui";
import type { Companies, CompanyFleet, PillarKey, PillarTrends, Pillars, Readiness } from "./types";

/* ------------------------------------------------------------------ */
/* Competency Index Trends                                             */
/* ------------------------------------------------------------------ */
type SeriesKey = PillarKey | "index";

export function IndexTrendsCard({ data }: { data: PillarTrends }) {
  const pts = data.points;
  const n = pts.length;
  const series: { key: SeriesKey; color: string; width: number; label: string }[] = [
    { key: "learn", color: PILLAR_META.learn.color, width: 2.5, label: "Learn" },
    { key: "competency", color: PILLAR_META.competency.color, width: 2.5, label: "Competency" },
    { key: "immersive", color: PILLAR_META.immersive.color, width: 2.5, label: "Immersive" },
    { key: "assurance", color: PILLAR_META.assurance.color, width: 2.5, label: "Assurance" },
    { key: "intelligence", color: PILLAR_META.intelligence.color, width: 2.5, label: "Intelligence" },
    { key: "index", color: "#111827", width: 4, label: "Index" },
  ];
  const allValues = pts.flatMap((p) => [p.index, p.learn, p.competency, p.immersive, p.assurance, p.intelligence]).filter((v): v is number => v != null);
  const lo = allValues.length ? Math.min(40, Math.floor(Math.min(...allValues) / 20) * 20) : 40;
  const ticks: number[] = [];
  for (let t = lo; t <= 100; t += 20) ticks.push(t);
  const y = (v: number) => 260 - ((v - lo) / (100 - lo)) * 220;
  const x = (i: number) => (n > 1 ? 50 + (i * 680) / (n - 1) : 390);
  const segments = (k: SeriesKey) => {
    const out: { i: number; v: number }[][] = [];
    let cur: { i: number; v: number }[] = [];
    pts.forEach((p, i) => {
      const v = p[k];
      if (v == null) {
        if (cur.length) out.push(cur);
        cur = [];
      } else cur.push({ i, v });
    });
    if (cur.length) out.push(cur);
    return out;
  };
  const indexPts = pts.map((p, i) => ({ i, v: p.index })).filter((d): d is { i: number; v: number } => d.v != null);
  const hasChart = series.some((s) => segments(s.key).some((g) => g.length >= 2));
  const legend = series.map((s) => {
    const seq = pts.map((p) => p[s.key]).filter((v): v is number => v != null);
    return { ...s, last: seq.length ? seq[seq.length - 1] : null, delta: seq.length >= 2 ? seq[seq.length - 1] - seq[0] : null };
  });
  const ordered = [...legend.filter((l) => l.key === "index"), ...legend.filter((l) => l.key !== "index")];

  return (
    <Card style={{ gap: 10, flex: "2 1 640px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: 8 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Competency Index Trends</h2>
          <span style={{ fontSize: 13, color: INK }}>
            Fleet index and each pillar, {pts[0]?.month}–{pts[n - 1]?.month} · trend index uses Learn, Competency and Assurance
          </span>
        </div>
        {data.target != null ? <span style={{ fontSize: 13, color: INK }}>Target index {data.target}</span> : null}
      </div>
      {!hasChart ? (
        <Unavailable>Trend lines appear once there is history to plot.</Unavailable>
      ) : (
        <svg viewBox="0 0 760 290" style={{ width: "100%" }} role="img" aria-label="Line chart of the fleet index and each pillar by month">
          <g stroke="#EEF0F3" strokeWidth="1">
            {ticks.map((t) => (
              <line key={t} x1="50" y1={y(t)} x2="730" y2={y(t)} />
            ))}
          </g>
          <g fontFamily="Inter, sans-serif" fontSize="12" fill={INK} textAnchor="end">
            {ticks.map((t) => (
              <text key={t} x="40" y={y(t) + 4}>
                {t}
              </text>
            ))}
          </g>
          {data.target != null && data.target >= lo ? <line x1="50" y1={y(data.target)} x2="730" y2={y(data.target)} stroke="#6B7280" strokeWidth="1.5" strokeDasharray="6 5" /> : null}
          {indexPts.length >= 2 ? <polygon points={`${indexPts.map((d) => `${x(d.i)},${y(d.v)}`).join(" ")} ${x(indexPts[indexPts.length - 1].i)},260 ${x(indexPts[0].i)},260`} fill="rgba(17,24,39,0.05)" /> : null}
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            {series.map((s) =>
              segments(s.key).map((g, gi) => (g.length >= 2 ? <polyline key={`${s.key}${gi}`} points={g.map((d) => `${x(d.i)},${y(d.v)}`).join(" ")} stroke={s.color} strokeWidth={s.width} /> : null)),
            )}
          </g>
          {series
            .filter((s) => s.key !== "index")
            .flatMap((s) => segments(s.key).filter((g) => g.length === 1).map((g) => <circle key={`${s.key}${g[0].i}`} cx={x(g[0].i)} cy={y(g[0].v)} r="4" fill={s.color} />))}
          <g fill="#FFFFFF" stroke="#111827" strokeWidth="2.5">
            {indexPts.map((d) => (
              <circle key={d.i} cx={x(d.i)} cy={y(d.v)} r="5" />
            ))}
          </g>
          <g fontFamily="Inter, sans-serif" fontSize="12" fontWeight="700" fill={INK} textAnchor="middle" stroke="#FFFFFF" strokeWidth="4" paintOrder="stroke">
            {indexPts.map((d) => (
              <text key={d.i} x={d.i === n - 1 ? x(d.i) - 14 : x(d.i)} y={y(d.v) - 11}>
                {d.v}
              </text>
            ))}
          </g>
          <g fontFamily="Inter, sans-serif" fontSize="12" fill={INK} textAnchor="middle">
            {pts.map((p, i) => (
              <text key={p.asOf} x={x(i)} y="282">
                {p.month}
              </text>
            ))}
          </g>
        </svg>
      )}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 18px", fontSize: 13, color: INK }}>
        {ordered.map((l) => (
          <span key={l.key} style={{ display: "flex", gap: 6, alignItems: "center" }}>
            <span style={{ width: 18, height: l.width === 4 ? 4 : 3, borderRadius: 2, background: l.color }} />
            {l.key === "index" ? <b>Index {l.last ?? "—"}</b> : <>{l.label} {l.last ?? "—"}</>}
            {l.delta != null ? <span>{signed(l.delta)}</span> : null}
          </span>
        ))}
        {data.target != null ? (
          <span style={{ display: "flex", gap: 6, alignItems: "center" }}>
            <span style={{ width: 18, borderTop: "2px dashed #6B7280" }} />
            Target {data.target}
          </span>
        ) : null}
      </div>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* This Month vs Last Month                                            */
/* ------------------------------------------------------------------ */
export function MonthCompareCard({ data }: { data: Pillars }) {
  const prevName = new Date(`${data.lastMonthEnd}T00:00:00Z`).toLocaleDateString("en-GB", { month: "long", timeZone: "UTC" });
  const curName = new Date().toLocaleDateString("en-GB", { month: "long" });
  const movers = data.pillars.filter((p) => p.change != null);
  const abs = (p: (typeof movers)[number]) => Math.abs(p.change as number);
  const biggest = movers.length ? movers.reduce((m, p) => (abs(p) > abs(m) ? p : m)) : null;
  const smallest = movers.length > 1 ? movers.reduce((m, p) => (abs(p) < abs(m) ? p : m)) : null;
  return (
    <Card style={{ gap: 14, flex: "1 1 340px" }}>
      <SectionTitle title="This Month vs Last Month" sub={`Hollow dot: ${prevName} · filled dot: ${curName}`} />
      {PILLAR_ORDER.map((k) => {
        const p = data.pillars.find((x) => x.key === k);
        if (!p) return null;
        const m = PILLAR_META[k];
        const cur = p.value;
        const prev = p.previous;
        return (
          <div key={k} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
              <b>{p.label}</b>
              <span>
                {cur == null ? (
                  "Awaiting data"
                ) : prev == null ? (
                  <>
                    <b>{cur}</b> · no last-month figure
                  </>
                ) : (
                  <>
                    {prev} → <b>{cur}</b> <span style={{ color: INK, fontWeight: 600 }}>{signed(cur - prev)}</span>
                  </>
                )}
              </span>
            </div>
            <div style={{ position: "relative", height: 16 }}>
              <div style={{ position: "absolute", left: 0, right: 0, top: 7, height: 2, background: "#EEF0F3" }} />
              {cur != null && prev != null ? <div style={{ position: "absolute", left: `${Math.min(prev, cur)}%`, width: `${Math.max(Math.abs(cur - prev), 1)}%`, top: 6, height: 4, background: m.color }} /> : null}
              {prev != null ? <div style={{ position: "absolute", left: `calc(${prev}% - 6px)`, top: 2, width: 8, height: 8, border: `2px solid ${m.color}`, borderRadius: "50%", background: "#FFFFFF" }} /> : null}
              {cur != null ? <div style={{ position: "absolute", left: `calc(${cur}% - 6px)`, top: 2, width: 12, height: 12, borderRadius: "50%", background: m.color }} /> : null}
            </div>
          </div>
        );
      })}
      <div style={{ marginTop: "auto", padding: "12px 14px", borderRadius: 10, background: "#F9FAFB", fontSize: 13, color: INK }}>
        {biggest && smallest && movers.some((p) => p.change !== 0) ? (
          <>
            Biggest mover: <b>{biggest.label} {signed(biggest.change as number)}</b>. Smallest: <b>{smallest.label} {signed(smallest.change as number)}</b>.
          </>
        ) : (
          movers.length >= 2 ? "No pillar moved since last month." : "The comparison needs at least two pillars with last-month history."
        )}
      </div>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Pillar Balance (radar)                                              */
/* ------------------------------------------------------------------ */
const RADAR_LABELS: Record<PillarKey, { x: number; y: number; anchor: "middle" | "start" | "end" }> = {
  learn: { x: 150, y: 26, anchor: "middle" },
  competency: { x: 264, y: 112, anchor: "start" },
  immersive: { x: 222, y: 262, anchor: "middle" },
  assurance: { x: 78, y: 262, anchor: "middle" },
  intelligence: { x: 36, y: 112, anchor: "end" },
};

export function PillarBalanceCard({ data }: { data: Pillars }) {
  const items = PILLAR_ORDER.map((k) => data.pillars.find((p) => p.key === k)).filter((p): p is NonNullable<typeof p> => !!p);
  const pt = (i: number, v: number): [number, number] => {
    const a = ((-90 + 72 * i) * Math.PI) / 180;
    const r = (110 * v) / 100;
    return [150 + r * Math.cos(a), 150 + r * Math.sin(a)];
  };
  const poly = (vals: number[]) => vals.map((v, i) => pt(i, v).map((c) => c.toFixed(1)).join(",")).join(" ");
  return (
    <Card style={{ gap: 10, flex: "2 1 640px" }}>
      <SectionTitle title="Pillar Balance" sub="Required vs achieved proficiency, and the gap to close" />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 24, alignItems: "center" }}>
        <svg viewBox="-50 0 400 290" style={{ flex: "1 1 340px", maxWidth: 420 }} role="img" aria-label="Radar chart of required and achieved pillar scores">
          <g fill="none" stroke="#E5E7EB" strokeWidth="1">
            {[100, 75, 50, 25].map((r) => (
              <polygon key={r} points={poly(items.map(() => r))} />
            ))}
            {items.map((p, i) => (
              <line key={p.key} x1="150" y1="150" x2={pt(i, 100)[0]} y2={pt(i, 100)[1]} />
            ))}
          </g>
          <polygon points={poly(items.map((p) => p.required))} fill="none" stroke="#6B7280" strokeWidth="2" strokeDasharray="5 4" />
          <polygon points={poly(items.map((p) => p.value ?? 0))} fill="rgba(124,108,240,0.18)" stroke="#7C6CF0" strokeWidth="2.5" />
          {items.map((p, i) => (p.value == null ? null : <circle key={p.key} cx={pt(i, p.value)[0]} cy={pt(i, p.value)[1]} r="5" fill={PILLAR_META[p.key].color} />))}
          <g fontFamily="Inter, sans-serif" fontSize="13" fontWeight="700" fill={INK}>
            {items.map((p) => (
              <text key={p.key} x={RADAR_LABELS[p.key].x} y={RADAR_LABELS[p.key].y} textAnchor={RADAR_LABELS[p.key].anchor}>
                {p.label}
              </text>
            ))}
          </g>
        </svg>
        <div style={{ flex: "1 1 300px", display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ display: "flex", gap: 16, fontSize: 12, color: INK }}>
            <LegendItem color="#7C6CF0">Achieved</LegendItem>
            <LegendItem color="#D1D5DB">Required</LegendItem>
          </div>
          {items.map((p) => {
            const m = PILLAR_META[p.key];
            const gap = p.value == null ? null : p.required - p.value;
            return (
              <div key={p.key} style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
                  <b>{p.label}</b>
                  <span>
                    {p.value == null || gap == null ? (
                      "No data yet"
                    ) : (
                      <>
                        {p.value} / {p.required} · <b style={{ color: INK }}>{gap > 0 ? `gap ${gap}` : "target met"}</b>
                      </>
                    )}
                  </span>
                </div>
                <div style={{ position: "relative", height: 10, background: "#F3F4F6", borderRadius: 5 }}>
                  <div style={{ position: "absolute", left: 0, top: 0, width: `${p.required}%`, height: 10, background: "#D1D5DB", borderRadius: 5 }} />
                  <div style={{ position: "absolute", left: 0, top: 0, width: `${p.value ?? 0}%`, height: 10, background: m.color, borderRadius: 5 }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Crew Readiness                                                      */
/* ------------------------------------------------------------------ */
export function CrewReadinessCard({ data }: { data: Readiness }) {
  return (
    <Card style={{ gap: 14, flex: "1 1 340px" }}>
      <SectionTitle title="Crew Readiness" sub={`${num(data.total)} seafarers by readiness status`} live />
      <div style={{ display: "flex", gap: 18, alignItems: "center", flexWrap: "wrap" }}>
        <Donut
          size={160}
          label={`Fully ready ${data.ready}, conditionally ready ${data.conditionallyReady}, not ready ${data.notReadyIncludingUnassessed}`}
          slices={[
            { value: data.ready, color: GREEN },
            { value: data.conditionallyReady, color: AMBER },
            { value: data.notReadyIncludingUnassessed, color: RED },
          ]}
        >
          <span style={{ fontSize: 30, fontWeight: 800, lineHeight: 1, color: INK }}>{data.readyPercent == null ? "—" : `${data.readyPercent}%`}</span>
          <span style={{ fontSize: 12, color: INK }}>fully ready</span>
        </Donut>
        <div style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: 13, color: INK }}>
          <span style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <Swatch color={GREEN} />
            <b style={{ fontSize: 16 }}>{num(data.ready)}</b> Fully ready
          </span>
          <span style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <Swatch color={AMBER} />
            <b style={{ fontSize: 16 }}>{num(data.conditionallyReady)}</b> Conditionally ready
          </span>
          <span style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <Swatch color={RED} />
            <b style={{ fontSize: 16 }}>{num(data.notReadyIncludingUnassessed)}</b> Not ready{data.unassessed > 0 ? ` (incl. ${num(data.unassessed)} not assessed)` : ""}
          </span>
        </div>
      </div>
      <div style={{ borderTop: "1px solid #EEF0F3", paddingTop: 12, display: "flex", flexDirection: "column", gap: 8, fontSize: 13, color: INK }}>
        <span style={{ fontWeight: 700 }}>What this means</span>
        <span>
          {data.hardStopPercent ?? 0}% of seafarers have at least one expired or revoked certificate. Only {num(data.readyOrConditional)} are fully or conditionally ready to sail.
        </span>
      </div>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Who Is Ready to Sail + Ready Crew by Vessel                         */
/* ------------------------------------------------------------------ */
const tdC = { textAlign: "center" as const };

function Callout({ bg, value, label }: { bg: string; value: string; label: string }) {
  return (
    <div style={{ flex: "1 1 200px", padding: "12px 14px", borderRadius: 10, background: bg, display: "flex", flexDirection: "column" }}>
      <span style={{ fontSize: 22, fontWeight: 800, color: INK }}>{value}</span>
      <span style={{ fontSize: 12, color: INK }}>{label}</span>
    </div>
  );
}

export function WhoIsReadyCard({ data }: { data: Readiness }) {
  const rows = data.byRankGroup;
  const maxTotal = Math.max(1, ...rows.map((r) => r.total));
  const engine = rows.find((r) => r.group === "Engine officers") ?? rows.find((r) => r.total > 0);
  const foot = { borderTop: "1px solid #E5E7EB" };
  return (
    <Card style={{ gap: 14, flex: "3 1 560px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 10 }}>
        <SectionTitle title="Who Is Ready to Sail" sub={`The ${num(data.readyOrConditional)} fully or conditionally ready seafarers, by rank group`} live />
        <div style={{ display: "flex", gap: 16, fontSize: 12, color: INK }}>
          <LegendItem color={GREEN}>Fully ready</LegendItem>
          <LegendItem color={AMBER}>Conditionally ready</LegendItem>
        </div>
      </div>
      <div style={{ overflowX: "auto" }}>
        <table className="al-mx" style={{ minWidth: 560 }}>
          <thead>
            <tr>
              <th scope="col" style={{ width: "28%", textAlign: "left" }}>Rank group</th>
              <th scope="col" style={{ width: "14%" }}>Fully ready</th>
              <th scope="col" style={{ width: "16%" }}>Conditionally</th>
              <th scope="col" style={{ width: "10%" }}>Total</th>
              <th scope="col" style={{ width: "32%", textAlign: "left" }}>Share</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.group}>
                <th scope="row" style={{ textAlign: "left", fontWeight: 600 }}>{r.group}</th>
                <td style={tdC}>{r.ready}</td>
                <td style={tdC}>{r.conditional}</td>
                <td style={{ ...tdC, fontWeight: 700 }}>{r.total}</td>
                <td>
                  <div style={{ display: "flex", height: 12, borderRadius: 6, overflow: "hidden", background: "#F3F4F6" }}>
                    <div style={{ width: `${(r.ready / maxTotal) * 100}%`, background: GREEN }} />
                    <div style={{ width: `${(r.conditional / maxTotal) * 100}%`, background: AMBER }} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row" style={{ textAlign: "left", fontWeight: 800, ...foot }}>All groups</th>
              <td style={{ ...tdC, fontWeight: 800, ...foot }}>{data.ready}</td>
              <td style={{ ...tdC, fontWeight: 800, ...foot }}>{data.conditionallyReady}</td>
              <td style={{ ...tdC, fontWeight: 800, ...foot }}>{data.readyOrConditional}</td>
              <td style={{ ...foot, fontSize: 12 }}>of {num(data.total)} seafarers</td>
            </tr>
          </tfoot>
        </table>
      </div>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <Callout bg="#EEF8F3" value={data.averageScoreReady == null ? "—" : `${data.averageScoreReady}%`} label="average readiness score, fully ready" />
        <Callout bg="#FEF6E7" value={data.averageScoreConditional == null ? "—" : `${data.averageScoreConditional}%`} label="average readiness score, conditionally ready" />
        {engine ? <Callout bg="#F7F9FB" value={`${engine.ready} of ${engine.total}`} label={`ready ${engine.group.toLowerCase()} are fully ready`} /> : null}
      </div>
    </Card>
  );
}

function VesselRow({ name, ready, cond, max }: { name: string; ready: number; cond: number; max: number }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "130px 1fr 28px", gap: 10, alignItems: "center", fontSize: 13, color: INK }}>
      <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{name}</span>
      <div style={{ display: "flex", height: 12, borderRadius: 6, overflow: "hidden", background: "#F3F4F6" }}>
        <div style={{ width: `${(ready / max) * 100}%`, background: GREEN }} />
        <div style={{ width: `${(cond / max) * 100}%`, background: AMBER }} />
      </div>
      <b style={{ textAlign: "right" }}>{ready + cond}</b>
    </div>
  );
}

export function ReadyByVesselCard({ data }: { data: Readiness }) {
  const shown = data.byVessel.slice(0, 8);
  const others = data.byVessel.slice(8);
  const maxTotal = Math.max(1, ...data.byVessel.map((v) => v.ready + v.conditional));
  return (
    <Card style={{ gap: 12, flex: "2 1 380px" }}>
      <SectionTitle title="Ready Crew by Vessel" sub={`Where the ${num(data.readyOrConditional)} ready seafarers serve`} live />
      <div style={{ display: "flex", gap: 16, fontSize: 12, color: INK }}>
        <LegendItem color={GREEN}>Fully ready</LegendItem>
        <LegendItem color={AMBER}>Conditionally ready</LegendItem>
      </div>
      {shown.length === 0 ? <Unavailable>No vessel has ready crew yet.</Unavailable> : null}
      {shown.map((v) => (
        <VesselRow key={v.ship_id} name={v.ship_name} ready={v.ready} cond={v.conditional} max={maxTotal} />
      ))}
      {others.length > 0 ? (
        <VesselRow name={`${others.length} other vessel${others.length > 1 ? "s" : ""}`} ready={others.reduce((a, v) => a + v.ready, 0)} cond={others.reduce((a, v) => a + v.conditional, 0)} max={maxTotal} />
      ) : null}
      <span style={{ fontSize: 12, color: INK, borderTop: "1px solid #EEF0F3", paddingTop: 10 }}>
        {others.length > 0 ? `Other vessels: ${others.map((v) => `${v.ship_name} ${v.ready + v.conditional}`).join(", ")}. ` : ""}
        {data.vesselsWithoutReadyCrew > 0 ? `${data.vesselsWithoutReadyCrew} other vessel${data.vesselsWithoutReadyCrew > 1 ? "s have" : " has"} no ready crew.` : "Every vessel has ready crew."}
      </span>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Companies, Ships & Crew                                             */
/* ------------------------------------------------------------------ */
const SHARE_COLORS = ["#1E3A8A", "#0E9F8E", "#7C6CF0", "#E7A93B"];
const todayLabel = () => new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export function CompaniesSection({ data }: { data: Companies }) {
  const t = data.totals;
  const withShips = data.companies.filter((c) => c.ships > 0);
  const maxAcc = Math.max(1, ...withShips.map((c) => c.accounts));
  const foot = { borderTop: "1px solid #E5E7EB" };
  return (
    <section className="al-card" style={{ padding: "22px 24px", display: "flex", flexDirection: "column", gap: 18, border: "1.5px solid #BFE8D6" }}>
      <SectionTitle title="Companies, Ships & Crew" sub={`Every company on the Marine Dashboard, with its ships and crew accounts · ${todayLabel()}`} live />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 12 }}>
        <Stat label="Companies" value={num(t.companies)} sub={`${t.companiesWithShips} with ships, ${t.companiesWithoutShips} without`} />
        <Stat label="Ships" value={num(t.ships)} sub={`Across ${t.companiesWithShips} ${t.companiesWithShips === 1 ? "company" : "companies"}`} />
        <Stat label="Crew Accounts" value={num(t.accounts)} sub="Including company admins" />
        <Stat label="Top 3 Companies" value={t.top3SharePercent == null ? "—" : `${t.top3SharePercent}%`} sub={`Of all accounts: ${t.top3.join(", ")}`} />
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 24, alignItems: "flex-start" }}>
        <div style={{ flex: "1 1 260px", display: "flex", flexDirection: "column", gap: 14 }}>
          <span style={{ fontSize: 15, fontWeight: 700, color: INK }}>Share of crew</span>
          <Donut size={170} label="Crew accounts by company" slices={data.share.map((s, i) => ({ value: s.accounts, color: SHARE_COLORS[i] }))}>
            <span style={{ fontSize: 28, fontWeight: 800, lineHeight: 1, color: INK }}>{num(t.accounts)}</span>
            <span style={{ fontSize: 12, color: INK }}>crew</span>
          </Donut>
          <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
            {data.share.map((s, i) => (
              <span key={s.name} style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 13, color: INK }}>
                <Swatch color={SHARE_COLORS[i]} />
                <b style={{ fontSize: 16 }}>{num(s.accounts)}</b> {s.name} · {s.percent ?? 0}%
              </span>
            ))}
          </div>
          {data.withoutShipsNames.length > 0 ? (
            <div style={{ padding: "12px 14px", borderRadius: 10, background: "#F7F9FB", fontSize: 12.5, color: INK, lineHeight: 1.5 }}>
              <b>No fleet set up yet:</b> {data.withoutShipsNames.join(", ")}.
            </div>
          ) : null}
        </div>
        <div style={{ flex: "3 1 640px", overflowX: "auto" }}>
          <table className="al-mx" style={{ minWidth: 760 }}>
            <thead>
              <tr>
                <th scope="col" style={{ width: "20%", textAlign: "left" }}>Company</th>
                <th scope="col" style={{ width: "9%" }}>Status</th>
                <th scope="col" style={{ width: "7%" }}>Ships</th>
                <th scope="col" style={{ width: "8%" }}>Crew</th>
                <th scope="col" style={{ width: "14%", textAlign: "left" }}>Crew size</th>
                <th scope="col" style={{ width: "42%", textAlign: "left" }}>Ships</th>
              </tr>
            </thead>
            <tbody>
              {withShips.map((c) => (
                <tr key={c.companyId}>
                  <th scope="row" style={{ textAlign: "left", fontWeight: 700 }}>{c.name}</th>
                  <td style={tdC}>
                    <span className="al-st" style={c.active ? { background: "#E3F5EC", color: "#13704A" } : { background: "#F3F4F6", color: INK }}>{c.active ? "Active" : "Inactive"}</span>
                  </td>
                  <td style={{ ...tdC, fontWeight: 700 }}>{c.ships}</td>
                  <td style={{ ...tdC, fontWeight: 700 }}>{num(c.accounts)}</td>
                  <td><Bar value={c.accounts} max={maxAcc} color={BLUE} /></td>
                  <td style={{ fontSize: 12, lineHeight: 1.5 }}>{c.shipNames.join(", ")}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row" style={{ textAlign: "left", fontWeight: 800, ...foot }}>All {t.companies} companies</th>
                <td style={foot} />
                <td style={{ ...tdC, fontWeight: 800, ...foot }}>{t.ships}</td>
                <td style={{ ...tdC, fontWeight: 800, ...foot }}>{num(t.accounts)}</td>
                <td style={foot} />
                <td style={{ ...foot, fontSize: 12 }}>{t.companiesWithoutShips} companies without ships hold {t.withoutShipsAccounts} accounts</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Company fleet (the template's "Seaspan Fleet")                      */
/* ------------------------------------------------------------------ */
const bucketColor = (score: number) => (score >= 80 ? GREEN : score >= 70 ? BLUE : score >= 60 ? AMBER : RED);
const BUCKET_COLORS = [GREEN, BLUE, AMBER, RED];

export function CompanyFleetSection({
  data,
  companies,
  selected,
  onSelect,
}: {
  data: CompanyFleet;
  companies: { id: string; name: string }[];
  selected: string;
  onSelect: (id: string) => void;
}) {
  const name = data.company?.name ?? "Company";
  const scatter = data.scatter ?? [];
  const xMax = Math.max(40, Math.ceil(Math.max(0, ...scatter.map((s) => s.sessionsPerCrew)) / 10) * 10);
  const lo = scatter.length ? Math.min(50, Math.floor(Math.min(...scatter.map((s) => s.averageScore)) / 10) * 10) : 50;
  const hi = scatter.length ? Math.max(90, Math.ceil(Math.max(...scatter.map((s) => s.averageScore)) / 10) * 10) : 90;
  const sx = (v: number) => 50 + (v / xMax) * 450;
  const sy = (v: number) => 260 - ((v - lo) / (hi - lo)) * 230;
  const maxCrew = Math.max(1, ...scatter.map((s) => s.crew));
  const rad = (c: number) => 4 + 5 * Math.sqrt(c / maxCrew);
  const yTicks: number[] = [];
  for (let t = lo; t <= hi; t += 10) yTicks.push(t);
  const xTicks = [0, 1, 2, 3, 4].map((i) => (xMax / 4) * i);
  const byScore = [...scatter].sort((a, b) => b.averageScore - a.averageScore);
  const byTraining = [...scatter].sort((a, b) => b.sessionsPerCrew - a.sessionsPerCrew);
  const labelled = [...byScore.slice(0, 2), ...byScore.slice(-2), ...byTraining.slice(0, 1)].filter((s, i, arr) => arr.findIndex((o) => o.name === s.name) === i);
  const r = data.correlation;
  const topScorer = byScore[0];
  const mostTrained = byTraining[0];
  const verdict =
    r == null ? `Only ${scatter.length} vessels have scores, too few to say whether training and results are linked.` : Math.abs(r) < 0.3 ? "No clear link." : r > 0 ? "More training per head goes with higher scores." : "More training per head goes with lower scores.";

  return (
    <section className="al-card" style={{ padding: "22px 24px", display: "flex", flexDirection: "column", gap: 18, border: "1.5px solid #BFE8D6" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
        <SectionTitle title={`${name} Fleet`} sub={`Vessel status from the Marine Dashboard · ${todayLabel()}`} live />
        <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 12, color: INK, fontWeight: 500 }}>
          Company
          <select value={selected} onChange={(e) => onSelect(e.target.value)} style={{ height: 36, minWidth: 190, border: "1px solid #D1D5DB", borderRadius: 8, padding: "0 10px", font: "inherit", fontSize: 14, color: INK, background: "#FFFFFF" }}>
            <option value="">{data.company?.name ?? "Default"}</option>
            {companies.filter((c) => c.name !== data.company?.name).map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </label>
      </div>
      {!data.available ? (
        <Unavailable>{data.reason ?? "Select a company to see its fleet."}</Unavailable>
      ) : (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 12 }}>
            <Stat label="Vessels" value={num(data.vessels)} sub="On the Marine Dashboard" />
            <Stat label="Crew" value={num(data.crew)} sub={`${num(data.crewAssignedToVessels)} assigned to vessels`} />
            <Stat label="Training Sessions" value={num(data.trainingSessions)} sub={data.sessionsPerCrew == null ? "—" : `About ${data.sessionsPerCrew} per crew member`} />
            <Stat label="Average Score" value={data.averageScore == null ? "—" : `${data.averageScore}%`} sub="Evaluated assessments" />
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 20 }}>
            <div style={{ flex: "1 1 280px", display: "flex", flexDirection: "column", gap: 14 }}>
              <span style={{ fontSize: 15, fontWeight: 700, color: INK }}>Vessels by average score</span>
              <div style={{ display: "flex", gap: 18, alignItems: "center", flexWrap: "wrap" }}>
                <Donut size={150} label={`${data.vessels} vessels by average score`} slices={(data.distribution ?? []).map((d, i) => ({ value: d.count, color: BUCKET_COLORS[i] }))}>
                  <span style={{ fontSize: 30, fontWeight: 800, lineHeight: 1, color: INK }}>{num(data.vessels)}</span>
                  <span style={{ fontSize: 12, color: INK }}>vessels</span>
                </Donut>
                <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
                  {(data.distribution ?? []).map((d, i) => (
                    <span key={d.label} style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 13, color: INK }}>
                      <Swatch color={BUCKET_COLORS[i]} />
                      <b style={{ fontSize: 16 }}>{d.count}</b> {d.label}
                    </span>
                  ))}
                </div>
              </div>
              <span style={{ fontSize: 15, fontWeight: 700, color: INK, marginTop: 6 }}>Does more training mean better scores?</span>
              {scatter.length < 2 ? (
                <Unavailable>Needs at least two vessels with assessment scores.</Unavailable>
              ) : (
                <>
                  <svg viewBox="0 0 520 300" style={{ width: "100%" }} role="img" aria-label={`Scatter of ${scatter.length} vessels: training sessions per crew member against average score`}>
                    <g stroke="#EEF0F3" strokeWidth="1">
                      {yTicks.map((t) => (
                        <line key={t} x1="50" y1={sy(t)} x2="500" y2={sy(t)} />
                      ))}
                    </g>
                    <g fontFamily="Inter, sans-serif" fontSize="11" fill={INK} textAnchor="end">
                      {yTicks.map((t) => (
                        <text key={t} x="42" y={sy(t) + 4}>{t}%</text>
                      ))}
                    </g>
                    <g fontFamily="Inter, sans-serif" fontSize="11" fill={INK} textAnchor="middle">
                      {xTicks.map((t) => (
                        <text key={t} x={sx(t)} y="280">{Math.round(t)}</text>
                      ))}
                    </g>
                    <text x="275" y="298" fontFamily="Inter, sans-serif" fontSize="11" fill={INK} textAnchor="middle">Training sessions per crew member</text>
                    {scatter.map((s) => (
                      <circle key={s.name} cx={sx(s.sessionsPerCrew)} cy={sy(s.averageScore)} r={rad(s.crew)} fill={bucketColor(s.averageScore)} fillOpacity="0.75" stroke="#FFFFFF" strokeWidth="1.5" />
                    ))}
                    <g fontFamily="Inter, sans-serif" fontSize="11" fontWeight="600" fill={INK} stroke="#FFFFFF" strokeWidth="3" paintOrder="stroke">
                      {labelled.map((s) => {
                        const right = sx(s.sessionsPerCrew) > 380;
                        return (
                          <text key={s.name} x={sx(s.sessionsPerCrew) + (right ? -rad(s.crew) - 4 : rad(s.crew) + 4)} y={sy(s.averageScore) + 4} textAnchor={right ? "end" : "start"}>
                            {s.name} {s.averageScore}%
                          </text>
                        );
                      })}
                    </g>
                  </svg>
                  <span style={{ fontSize: 13, color: INK }}>
                    {verdict}{" "}
                    {mostTrained && topScorer ? `${mostTrained.name} (about ${mostTrained.sessionsPerCrew} sessions per head) scores ${mostTrained.averageScore}%, while ${topScorer.name} reaches ${topScorer.averageScore}% with about ${topScorer.sessionsPerCrew} per head. ` : ""}
                    Bubble size is crew size.
                  </span>
                </>
              )}
            </div>
            <div style={{ flex: "1 1 420px", display: "flex", flexDirection: "column", gap: 8 }}>
              <span style={{ fontSize: 15, fontWeight: 700, color: INK }}>Average score by vessel · crew count</span>
              {(data.byVessel ?? []).map((v) => (
                <div key={v.shipId} style={{ display: "grid", gridTemplateColumns: "minmax(0,180px) 1fr 40px", gap: 10, alignItems: "center", fontSize: 12.5, color: INK }}>
                  <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {v.name} <span style={{ opacity: 0.7 }}>· {v.crew}</span>
                  </span>
                  <Bar value={v.averageScore ?? 0} color={bucketColor(v.averageScore ?? 0)} />
                  <b style={{ textAlign: "right" }}>{v.averageScore}%</b>
                </div>
              ))}
              <span style={{ fontSize: 12, color: INK, borderTop: "1px solid #EEF0F3", paddingTop: 10 }}>
                Training sessions are course enrolments plus assessment attempts.
                {(data.vesselsWithoutScores ?? 0) > 0 ? ` ${data.vesselsWithoutScores} vessel${data.vesselsWithoutScores === 1 ? " has" : "s have"} no assessment scores yet and ${data.vesselsWithoutScores === 1 ? "is" : "are"} left out of the charts.` : ""}
              </span>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
