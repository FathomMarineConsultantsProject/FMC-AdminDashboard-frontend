import type { CSSProperties, ReactNode } from "react";
import type { PillarKey } from "./types";

// Colours taken from the design template.
export const INK = "#112726";
export const CIRC = 251.3; // circumference of r=40

export const PILLAR_META: Record<
  PillarKey,
  { label: string; color: string; track: string; tint: string; node: string; line: string; chip: string }
> = {
  learn: { label: "Learn", color: "#7C6CF0", track: "#E3E0FC", tint: "#F7F6FF", node: "#E3E0FC", line: "#B9B1F6", chip: "#C9C2F8" },
  competency: { label: "Competency", color: "#2F6FE4", track: "#DCE7FB", tint: "#F3F7FE", node: "#DCE7FB", line: "#A9C3F2", chip: "#BBD0F5" },
  immersive: { label: "Immersive", color: "#0E9F8E", track: "#D3F0EB", tint: "#F1FAF8", node: "#D3F0EB", line: "#9ED9CF", chip: "#AEE0D7" },
  assurance: { label: "Assurance", color: "#D88A1C", track: "#FBEACB", tint: "#FEF8EE", node: "#FBEACB", line: "#F0CF95", chip: "#F3D9A8" },
  intelligence: { label: "Intelligence", color: "#C2418F", track: "#F8DCEB", tint: "#FDF3F8", node: "#F8DCEB", line: "#EDB3D2", chip: "#F1C3DC" },
};
export const PILLAR_ORDER: PillarKey[] = ["learn", "competency", "immersive", "assurance", "intelligence"];

export const GREEN = "#1A9F6E";
export const AMBER = "#E7A93B";
export const RED = "#D9534A";
export const BLUE = "#2F6FE4";
export const GREY = "#9CA3AF";

export const num = (v: number | null | undefined): string => (v == null ? "—" : new Intl.NumberFormat("en-US").format(v));

export const clamp = (v: number, lo = 0, hi = 100) => Math.min(hi, Math.max(lo, v));

export const arrow = (change: number | null | undefined): string =>
  change == null ? "" : change > 0 ? `▲ ${change}` : change < 0 ? `▼ ${Math.abs(change)}` : "● 0";

export const signed = (n: number): string => (n > 0 ? `+${n}` : String(n));

export function Card({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <div className="al-card" style={{ padding: "22px 24px", display: "flex", flexDirection: "column", ...style }}>
      {children}
    </div>
  );
}

export function LiveBadge() {
  return (
    <span style={{ fontSize: 11, fontWeight: 700, color: "#0D5E44", background: "#DDF5EA", padding: "2px 8px", borderRadius: 999, letterSpacing: ".02em" }}>
      LIVE
    </span>
  );
}

export function SectionTitle({ title, sub, live }: { title: string; sub?: ReactNode; live?: boolean }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>{title}</h2>
        {live ? <LiveBadge /> : null}
      </div>
      {sub ? <span style={{ fontSize: 13, color: INK }}>{sub}</span> : null}
    </div>
  );
}

export function Swatch({ color, round }: { color: string; round?: boolean }) {
  return <span style={{ width: 12, height: 12, borderRadius: round ? 6 : 3, background: color, flex: "none", display: "inline-block" }} />;
}

export function LegendItem({ color, children }: { color: string; children: ReactNode }) {
  return (
    <span style={{ display: "flex", gap: 6, alignItems: "center" }}>
      <Swatch color={color} />
      {children}
    </span>
  );
}

export function Stat({ label, value, sub }: { label: string; value: ReactNode; sub?: ReactNode }) {
  return (
    <div style={{ padding: "14px 16px", borderRadius: 12, background: "#F7F9FB", display: "flex", flexDirection: "column", gap: 2 }}>
      <span style={{ fontSize: 13, color: INK }}>{label}</span>
      <span style={{ fontSize: 28, fontWeight: 800, color: INK, lineHeight: 1.15 }}>{value}</span>
      {sub ? <span style={{ fontSize: 12, color: INK }}>{sub}</span> : null}
    </div>
  );
}

// Single-value ring (value 0-100).
export function Ring({
  size,
  value,
  color,
  track,
  stroke,
  children,
  label,
}: {
  size: number;
  value: number | null;
  color: string;
  track: string;
  stroke: number;
  children?: ReactNode;
  label?: string;
}) {
  const v = value == null ? 0 : clamp(value);
  return (
    <div style={{ position: "relative", width: size, height: size, flex: "none" }}>
      <svg viewBox="0 0 100 100" width={size} height={size} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
        <circle cx="50" cy="50" r="40" fill="none" stroke={track} strokeWidth={stroke} />
        {v > 0 ? (
          <circle cx="50" cy="50" r="40" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={`${((v / 100) * CIRC).toFixed(1)} ${CIRC}`} transform="rotate(-90 50 50)" />
        ) : null}
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>{children}</div>
    </div>
  );
}

// Multi-slice donut.
export function Donut({
  size,
  slices,
  stroke = 14,
  track = "#F3F4F6",
  label,
  children,
}: {
  size: number;
  slices: { value: number; color: string }[];
  stroke?: number;
  track?: string;
  label: string;
  children?: ReactNode;
}) {
  const total = slices.reduce((a, s) => a + s.value, 0);
  let offset = 0;
  return (
    <div style={{ position: "relative", width: size, height: size, flex: "none" }}>
      <svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label={label}>
        <circle cx="50" cy="50" r="40" fill="none" stroke={track} strokeWidth={stroke} />
        {total > 0
          ? slices
              .filter((s) => s.value > 0)
              .map((s, i) => {
                const len = (s.value / total) * CIRC;
                const el = (
                  <circle key={i} cx="50" cy="50" r="40" fill="none" stroke={s.color} strokeWidth={stroke} strokeDasharray={`${len.toFixed(1)} ${CIRC}`} strokeDashoffset={-offset} transform="rotate(-90 50 50)" />
                );
                offset += len;
                return el;
              })
          : null}
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>{children}</div>
    </div>
  );
}

export function Bar({ value, color, height = 10, max = 100 }: { value: number; color: string; height?: number; max?: number }) {
  const w = max > 0 ? clamp((value / max) * 100) : 0;
  return (
    <div style={{ height, background: "#F3F4F6", borderRadius: height / 2 }}>
      <div style={{ width: `${w}%`, height, background: color, borderRadius: height / 2 }} />
    </div>
  );
}

export function Unavailable({ children }: { children: ReactNode }) {
  return <div style={{ padding: "14px 16px", borderRadius: 10, background: "#F9FAFB", fontSize: 13, color: INK }}>{children}</div>;
}

export const chipFor = (v: number | null): { background: string; color: string } =>
  v == null ? { background: "#F3F4F6", color: INK } : v >= 90 ? { background: "#E3F5EC", color: "#13704A" } : v >= 70 ? { background: "#FDF1DC", color: "#8A5A06" } : { background: "#FCE6E4", color: "#A3271C" };

export const toneStyle: Record<string, { background: string; color: string }> = {
  "On track": { background: "#E3F5EC", color: "#13704A" },
  Watch: { background: "#FDF1DC", color: "#8A5A06" },
  Action: { background: "#FCE6E4", color: "#A3271C" },
};
