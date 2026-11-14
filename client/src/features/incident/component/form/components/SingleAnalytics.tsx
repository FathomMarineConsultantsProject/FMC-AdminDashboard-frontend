import React, { useEffect, useMemo, useState } from "react";
import type { ElementType, ReactNode } from "react";
import { useParams } from "react-router-dom";
import {
  Activity,
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  CheckCircle2,
  CircleDot,
  ClipboardCheck,
  Clock3,
  Droplets,
  FileSearch,
  Flame,
  GitBranch,
  LayoutGrid,
  MapPin,
  Network,
  ShieldAlert,
  Ship,
  Target,
  Users,
  Waves,
  Workflow,
  XCircle,
} from "lucide-react";

import ReactFlow, {
  Background,
  Controls,
  Edge,
  Node,
  MarkerType,
} from "reactflow";
import "reactflow/dist/style.css";

import { getIncidentById } from "@/features/incident/api";

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

type AnyRecord = Record<string, any>;

type ChartDatum = {
  label: string;
  value: number;
  color: string;
};

type ImpactCategory = {
  key: string;
  label: string;
  color: string;
  light: string;
  count: number;
  items: string[];
  icon: ElementType;
};

/* -------------------------------------------------------------------------- */
/* Design tokens                                                              */
/* -------------------------------------------------------------------------- */

const SEVERITY_THEME: Record<
  string,
  { ring: string; text: string; bg: string; gradient: string; lightGradient: string }
> = {
  critical: {
    ring: "ring-red-200",
    text: "text-red-700",
    bg: "bg-red-50",
    gradient: "from-red-600 via-rose-600 to-orange-600",
    lightGradient: "from-rose-100 via-red-100 to-orange-100",
  },
  high: {
    ring: "ring-orange-200",
    text: "text-orange-700",
    bg: "bg-orange-50",
    gradient: "from-orange-600 via-amber-600 to-orange-500",
    lightGradient: "from-orange-100 via-amber-100 to-yellow-100",
  },
  medium: {
    ring: "ring-amber-200",
    text: "text-amber-700",
    bg: "bg-amber-50",
    gradient: "from-amber-500 via-amber-600 to-yellow-500",
    lightGradient: "from-amber-100 via-yellow-100 to-lime-100",
  },
  low: {
    ring: "ring-emerald-200",
    text: "text-emerald-700",
    bg: "bg-emerald-50",
    gradient: "from-emerald-600 via-teal-600 to-emerald-500",
    lightGradient: "from-emerald-100 via-teal-100 to-cyan-100",
  },
  default: {
    ring: "ring-slate-200",
    text: "text-slate-700",
    bg: "bg-slate-50",
    gradient: "from-slate-700 via-slate-800 to-slate-700",
    lightGradient: "from-slate-100 via-slate-200 to-slate-100",
  },
};

const getSeverityTheme = (severity: string) =>
  SEVERITY_THEME[severity.toLowerCase()] ?? SEVERITY_THEME.default;

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

const asArray = (value: any): any[] => (Array.isArray(value) ? value : []);

const asText = (value: any, fallback = "Not specified"): string => {
  if (value === null || value === undefined || value === "") {
    return fallback;
  }
  return String(value);
};

const normalizeText = (value: any): string =>
  asText(value, "").trim().toLowerCase();

const formatDate = (value: any): string => {
  if (!value) return "Not recorded";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return asText(value);
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatDateTime = (value: any): string => {
  if (!value) return "Not recorded";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return asText(value);
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getIncidentPayload = (response: any): AnyRecord => {
  let payload = response?.data ?? response;
  if (
    payload?.data &&
    typeof payload.data === "object" &&
    !payload.title &&
    !payload.incident_type
  ) {
    payload = payload.data;
  }
  return payload ?? {};
};

const splitConditions = (value: any): string[] => {
  if (Array.isArray(value)) {
    return value.map((item) => asText(item, "")).filter(Boolean);
  }
  if (!value || typeof value !== "string") return [];
  return value
    .split(/;|\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean);
};

/* -------------------------------------------------------------------------- */
/* Impact classification                                                      */
/* -------------------------------------------------------------------------- */

const impactDefinitions = [
  {
    key: "human",
    label: "Human",
    color: "#DC2626",
    light: "#FEF2F2",
    icon: Users,
    keywords: ["fatal", "death", "injur", "casualt", "missing", "personnel", "crew", "burn", "medical"],
  },
  {
    key: "asset",
    label: "Asset damage",
    color: "#2563EB",
    light: "#EFF6FF",
    icon: Ship,
    keywords: ["asset", "vessel", "ship", "modu", "damage", "loss of", "sank", "sinking", "founder", "equipment", "structural", "destroy"],
  },
  {
    key: "environmental",
    label: "Environmental",
    color: "#0D9488",
    light: "#F0FDFA",
    icon: Droplets,
    keywords: ["oil", "pollution", "environment", "spill", "release", "marine", "contamination", "discharge"],
  },
  {
    key: "operational",
    label: "Operational",
    color: "#D97706",
    light: "#FFFBEB",
    icon: Activity,
    keywords: ["delay", "downtime", "production", "operation", "shutdown", "interruption", "suspension", "business"],
  },
];

const classifyImpact = (impact: string): string => {
  const value = normalizeText(impact);
  const match = impactDefinitions.find((category) =>
    category.keywords.some((keyword) => value.includes(keyword))
  );
  return match?.key ?? "other";
};

const buildImpactCategories = (impacts: string[]): ImpactCategory[] => {
  const categorized: ImpactCategory[] = impactDefinitions.map((definition) => {
    const items = impacts.filter((impact) => classifyImpact(impact) === definition.key);
    return { ...definition, count: items.length, items };
  });

  const otherItems = impacts.filter((impact) => classifyImpact(impact) === "other");
  if (otherItems.length) {
    categorized.push({
      key: "other",
      label: "Other / unclassified",
      color: "#64748B",
      light: "#F1F5F9",
      icon: CircleDot,
      count: otherItems.length,
      items: otherItems,
    });
  }
  return categorized;
};

/* -------------------------------------------------------------------------- */
/* Shared components                                                          */
/* -------------------------------------------------------------------------- */

const Card = ({
  children,
  className = "",
  accent,
}: {
  children: ReactNode;
  className?: string;
  accent?: string;
}) => (
  <section
    className={`relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-12px_rgba(15,23,42,0.08)] transition-shadow duration-300 hover:shadow-[0_1px_2px_rgba(15,23,42,0.04),0_14px_32px_-14px_rgba(15,23,42,0.14)] ${className}`}
  >
    {accent && <div className="absolute inset-x-0 top-0 h-[3px]" style={{ background: accent }} />}
    {children}
  </section>
);

const SectionHeading = ({
  eyebrow,
  title,
  description,
  icon: Icon,
  accentColor = "#334155",
  accentBg = "#F1F5F9",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  icon?: ElementType;
  accentColor?: string;
  accentBg?: string;
}) => (
  <div className="mb-5 flex items-start gap-4 border-b border-slate-100 pb-5">
    {Icon && (
      <div
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl shadow-sm ring-1 ring-black/[0.03]"
        style={{ color: accentColor, backgroundColor: accentBg }}
      >
        <Icon size={24} strokeWidth={2} />
      </div>
    )}
    <div className="min-w-0">
      {eyebrow && (
        <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.18em]" style={{ color: accentColor, opacity: 0.75 }}>
          {eyebrow}
        </p>
      )}
      <h2 className="text-xl font-bold tracking-tight text-slate-900">{title}</h2>
      {description && <p className="mt-1 text-sm leading-relaxed text-slate-500">{description}</p>}
    </div>
  </div>
);

const Pill = ({
  children,
  color = "slate",
  solid = false,
}: {
  children: ReactNode;
  color?: "slate" | "blue" | "green" | "amber" | "red" | "teal" | "violet";
  solid?: boolean;
}) => {
  const styles = {
    slate: solid ? "bg-slate-700 text-white" : "bg-slate-100 text-slate-600 ring-1 ring-slate-200/70",
    blue: solid ? "bg-blue-600 text-white" : "bg-blue-50 text-blue-700 ring-1 ring-blue-100",
    green: solid ? "bg-emerald-600 text-white" : "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100",
    amber: solid ? "bg-amber-500 text-white" : "bg-amber-50 text-amber-700 ring-1 ring-amber-100",
    red: solid ? "bg-red-600 text-white" : "bg-red-50 text-red-700 ring-1 ring-red-100",
    teal: solid ? "bg-teal-600 text-white" : "bg-teal-50 text-teal-700 ring-1 ring-teal-100",
    violet: solid ? "bg-violet-600 text-white" : "bg-violet-50 text-violet-700 ring-1 ring-violet-100",
  };
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold tracking-wide ${styles[color]}`}>
      {children}
    </span>
  );
};

const EmptyState = ({ title, description }: { title: string; description?: string }) => (
  <div className="flex min-h-[160px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-5 py-9 text-center">
    <CircleDot size={24} className="mb-3 text-slate-300" />
    <p className="text-base font-semibold text-slate-500">{title}</p>
    {description && <p className="mt-1 max-w-sm text-sm leading-relaxed text-slate-400">{description}</p>}
  </div>
);

const KpiCard = ({
  label,
  value,
  icon: Icon,
  color,
  background,
  subtitle,
}: {
  label: string;
  value: string | number;
  icon: ElementType;
  color: string;
  background: string;
  subtitle?: string;
}) => (
  <div className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-[3px] hover:shadow-lg sm:p-6">
    <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-[0.07] transition-transform duration-500 group-hover:scale-125" style={{ backgroundColor: color }} />
    <div className="relative flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</p>
        <p className="mt-2 truncate text-3xl font-extrabold leading-none tracking-tight text-slate-900">{value}</p>
        {subtitle && <p className="mt-2 text-xs text-slate-400">{subtitle}</p>}
      </div>
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl shadow-sm ring-1 ring-black/[0.03]" style={{ color, backgroundColor: background }}>
        <Icon size={22} strokeWidth={2} />
      </div>
    </div>
  </div>
);

/* -------------------------------------------------------------------------- */
/* Charts                                                                     */
/* -------------------------------------------------------------------------- */

const DonutChart = ({ data, centerValue, centerLabel, size = 176 }: { data: ChartDatum[]; centerValue: string | number; centerLabel: string; size?: number; }) => {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const gap = total > 1 ? 1.4 : 0;
  let accumulated = 0;

  if (!total) {
    return (
      <div className="flex shrink-0 items-center justify-center rounded-full border-[13px] border-slate-100" style={{ width: size * 0.68, height: size * 0.68 }}>
        <span className="text-sm text-slate-400">No data</span>
      </div>
    );
  }

  return (
    <svg viewBox="0 0 120 120" width={size} height={size} className="shrink-0 drop-shadow-sm" role="img" aria-label={`${centerValue} ${centerLabel}`}>
      <circle cx="60" cy="60" r={radius} fill="none" stroke="#F1F5F9" strokeWidth="12" />
      {data.filter((item) => item.value > 0).map((item, index) => {
        const segmentLength = Math.max((item.value / total) * circumference - gap, 0);
        const offset = accumulated;
        accumulated += (item.value / total) * circumference;
        return (
          <circle key={`${item.label}-${index}`} cx="60" cy="60" r={radius} fill="none" stroke={item.color} strokeWidth="12" strokeLinecap="round" strokeDasharray={`${segmentLength} ${circumference - segmentLength}`} strokeDashoffset={-offset} transform="rotate(-90 60 60)" style={{ transition: "stroke-dasharray 0.6s ease" }}>
            <title>{`${item.label}: ${item.value}`}</title>
          </circle>
        );
      })}
      <text x="60" y="57" textAnchor="middle" className="fill-slate-900" style={{ fontSize: 24, fontWeight: 800 }}>{centerValue}</text>
      <text x="60" y="73" textAnchor="middle" className="fill-slate-400" style={{ fontSize: 7.5, fontWeight: 700, letterSpacing: "0.04em" }}>{centerLabel.toUpperCase()}</text>
    </svg>
  );
};

const HorizontalBarChart = ({ data, emptyMessage = "No records available" }: { data: ChartDatum[]; emptyMessage?: string; }) => {
  const maxValue = Math.max(...data.map((item) => item.value), 0);
  if (!data.length || maxValue === 0) return <EmptyState title={emptyMessage} />;

  return (
    <div className="space-y-4">
      {data.map((item, index) => {
        const width = (item.value / maxValue) * 100;
        return (
          <div key={`${item.label}-${index}`}>
            <div className="mb-2 flex items-center justify-between gap-3">
              <span className="truncate text-sm font-medium text-slate-600">{item.label}</span>
              <span className="text-base font-bold tabular-nums text-slate-900">{item.value}</span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full transition-all duration-700 ease-out" style={{ width: `${width}%`, background: `linear-gradient(90deg, ${item.color}CC, ${item.color})`, minWidth: item.value > 0 ? "6px" : 0 }} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

const SegmentedBar = ({ data }: { data: ChartDatum[] }) => {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  if (!total) return <EmptyState title="No distribution data available" />;

  return (
    <div>
      <div className="flex h-5 overflow-hidden rounded-full bg-slate-100 ring-1 ring-black/[0.02]">
        {data.map((item, index) =>
          item.value > 0 ? (
            <div key={`${item.label}-${index}`} title={`${item.label}: ${item.value}`} className="h-full transition-all duration-700 ease-out" style={{ width: `${(item.value / total) * 100}%`, backgroundColor: item.color }} />
          ) : null
        )}
      </div>
      <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
        {data.filter((item) => item.value > 0).map((item, index) => (
          <div key={`${item.label}-${index}`} className="flex items-center gap-2 text-sm text-slate-600">
            <span className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color }} />
            <span>{item.label}</span>
            <strong className="text-slate-900">{item.value}</strong>
          </div>
        ))}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Dynamic Flowchart Component                                                */
/* -------------------------------------------------------------------------- */

const nodeWidth = 240;
const nodeHeight = 80;

const CustomNode = ({ data }: any) => {
  const Icon = data.icon;
  return (
    <div className={`rounded-xl border p-4 shadow-sm w-[240px] text-center transition-all hover:shadow-md bg-white ${data.bgClass}`}>
      <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-white/60">
        <Icon size={20} style={{ color: data.color }} />
      </div>
      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{data.title}</p>
      <p className="mt-1 text-sm font-semibold text-slate-800 line-clamp-2" title={data.label}>
        {data.label}
      </p>
    </div>
  );
};

const nodeTypes = {
  custom: CustomNode,
};

const IncidentFlowchart = ({ incident, details, actualImpacts, actions }: { incident: AnyRecord; details: AnyRecord; actualImpacts: string[]; actions: AnyRecord[]; }) => {
  const { nodes, edges } = useMemo(() => {
    const initialNodes: Node[] = [];
    const initialEdges: Edge[] = [];

    const addNode = (id: string, title: string, label: string, icon: any, color: string, bgClass: string, level: number) => {
      initialNodes.push({
        id,
        type: "custom",
        position: { x: 0, y: 0 }, 
        data: { title, label, icon, color, bgClass, level },
      });
    };

    const addEdge = (source: string, target: string) => {
      initialEdges.push({
        id: `e-${source}-${target}`,
        source,
        target,
        type: "smoothstep",
        animated: true,
        style: { stroke: "#94a3b8", strokeWidth: 2 },
        markerEnd: { type: MarkerType.ArrowClosed, color: "#94a3b8" },
      });
    };

    const conditions = splitConditions(details.contributing_conditions ?? incident.contributing_conditions);
    const directCause = asText(details.direct_cause ?? incident.direct_cause, "");
    
    if (conditions.length > 0) {
      conditions.forEach((cond, i) => {
        addNode(`cond-${i}`, "Contributing Condition", cond, GitBranch, "#D97706", "border-amber-200 bg-amber-50", 0);
        if (directCause) addEdge(`cond-${i}`, "direct");
        else addEdge(`cond-${i}`, "event");
      });
    }

    if (directCause) {
      addNode("direct", "Direct Cause", directCause, Flame, "#DC2626", "border-red-200 bg-red-50", 1);
      addEdge("direct", "event");
    }

    addNode("event", "Incident Event", asText(incident.incident_type, "Event"), AlertTriangle, "#EA580C", "border-orange-200 bg-orange-50", 2);

    if (actualImpacts.length > 0) {
      actualImpacts.forEach((impact, i) => {
        addNode(`impact-${i}`, "Actual Impact", impact, ShieldAlert, "#B91C1C", "border-rose-200 bg-rose-50", 3);
        addEdge("event", `impact-${i}`);
      });
    }

    if (actions.length > 0) {
      actions.slice(0, 4).forEach((action, i) => {
        addNode(`capa-${i}`, `CAPA: ${action.status}`, action.action, ClipboardCheck, "#2563EB", "border-blue-200 bg-blue-50", 4);
        if (actualImpacts.length > 0) {
          addEdge("impact-0", `capa-${i}`);
        } else {
          addEdge("event", `capa-${i}`);
        }
      });
    }

    const levels: Record<number, Node[]> = {};
    initialNodes.forEach(node => {
      const level = node.data.level;
      if (!levels[level]) levels[level] = [];
      levels[level].push(node);
    });

    const horizontalSpacing = 300;
    const verticalSpacing = 160;

    Object.keys(levels).forEach((levelStr) => {
      const level = Number(levelStr);
      const nodesInLevel = levels[level];
      
      nodesInLevel.forEach((node, index) => {
        const totalWidth = (nodesInLevel.length - 1) * horizontalSpacing;
        const startX = -(totalWidth / 2);
        
        node.position = {
          x: startX + (index * horizontalSpacing),
          y: level * verticalSpacing,
        };
      });
    });

    return { nodes: initialNodes, edges: initialEdges };
  }, [incident, details, actualImpacts, actions]);

  if (!nodes.length) {
    return <EmptyState title="Insufficient data for flowchart" description="More causal data is needed to generate the flow." />;
  }

  return (
    <div className="h-[600px] w-full rounded-2xl border border-slate-200 bg-slate-50/50 overflow-hidden relative">
      <ReactFlow 
        nodes={nodes} 
        edges={edges} 
        nodeTypes={nodeTypes} 
        fitView 
        attributionPosition="bottom-right"
      >
        <Background color="#cbd5e1" gap={16} />
        <Controls />
      </ReactFlow>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Mindmap Component                                                          */
/* -------------------------------------------------------------------------- */

const IncidentMindmap = ({ incident, details, actualImpacts, potentialImpacts, actions }: { incident: AnyRecord; details: AnyRecord; actualImpacts: string[]; potentialImpacts: string[]; actions: AnyRecord[]; }) => {
  const rootCause = asText(incident.root_cause ?? details.root_cause, "");
  const directCause = asText(details.direct_cause ?? incident.direct_cause, "");
  const conditions = splitConditions(details.contributing_conditions ?? incident.contributing_conditions);
  
  const hasCauses = !!rootCause || !!directCause || conditions.length > 0;
  const hasEffects = actualImpacts.length > 0 || potentialImpacts.length > 0 || actions.length > 0;

  if (!hasCauses && !hasEffects) return null;

  const MindmapNode = ({ title, items, color, icon: Icon, align = "left" }: { title: string; items: string[]; color: string; icon: ElementType; align?: "left" | "right"; }) => {
    if (!items.length) return null;
    return (
      <div className={`relative z-10 w-full rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition-all ${align === "left" ? "lg:text-right" : "lg:text-left"}`}>
        <div className={`flex items-center gap-2.5 mb-3 ${align === "left" ? "lg:justify-end" : "lg:justify-start"}`}>
          <div className="flex h-9 w-9 items-center justify-center rounded-lg shadow-sm" style={{ backgroundColor: `${color}15`, color }}>
            <Icon size={18} />
          </div>
          <h3 className="text-base font-bold text-slate-800">{title}</h3>
        </div>
        <div className="space-y-2">
          {items.slice(0, 3).map((item, index) => (
            <p key={index} className="text-sm leading-relaxed text-slate-600 line-clamp-3">
              <span className={`inline-block h-2 w-2 rounded-full mb-0.5 mr-2 ${align === "left" ? "lg:ml-2 lg:mr-0 lg:order-1" : ""}`} style={{ backgroundColor: color }} />
              {item}
            </p>
          ))}
          {items.length > 3 && <p className="text-xs font-semibold text-slate-400 pt-1 cursor-pointer hover:text-slate-600">+ {items.length - 3} more recorded</p>}
        </div>
      </div>
    );
  };

  return (
    <Card className="p-5 sm:p-6" accent="linear-gradient(90deg,#0EA5E9,#8B5CF6,#DC2626)">
      <SectionHeading eyebrow="Visual Overview" title="Incident Mindmap" description="High-level breakdown of causes, the central event, and its resulting impacts" icon={Network} accentColor="#0EA5E9" accentBg="#F0F9FF" />
      <div className="relative flex flex-col lg:flex-row items-center justify-between gap-6 lg:gap-0 py-4">
        <svg className="absolute inset-0 w-full h-full pointer-events-none hidden lg:block" preserveAspectRatio="none">
          <path d="M 22% 50% L 30% 50% L 30% 20% L 38% 20%" fill="none" stroke="#cbd5e1" strokeWidth="2" />
          <path d="M 22% 50% L 30% 50% L 30% 50% L 38% 50%" fill="none" stroke="#cbd5e1" strokeWidth="2" />
          <path d="M 22% 50% L 30% 50% L 30% 80% L 38% 80%" fill="none" stroke="#cbd5e1" strokeWidth="2" />
          <path d="M 62% 50% L 70% 50% L 70% 20% L 78% 20%" fill="none" stroke="#cbd5e1" strokeWidth="2" />
          <path d="M 62% 50% L 70% 50% L 70% 50% L 78% 50%" fill="none" stroke="#cbd5e1" strokeWidth="2" />
          <path d="M 62% 50% L 70% 50% L 70% 80% L 78% 80%" fill="none" stroke="#cbd5e1" strokeWidth="2" />
        </svg>
        <div className="w-full lg:w-[30%] flex flex-col gap-4 relative z-10">
          <MindmapNode title="Root Cause" items={rootCause ? [rootCause] : []} color="#7C3AED" icon={Target} align="left" />
          <MindmapNode title="Direct Cause" items={directCause ? [directCause] : []} color="#DC2626" icon={Flame} align="left" />
          <MindmapNode title="Contributing Conditions" items={conditions} color="#D97706" icon={GitBranch} align="left" />
        </div>
        <div className="w-full lg:w-[38%] flex justify-center relative z-10 my-6 lg:my-0">
          <div className="w-full max-w-sm rounded-2xl border-4 border-slate-700 bg-gradient-to-br from-slate-800 to-slate-900 p-6 text-center shadow-xl">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20">
              <AlertTriangle size={32} className="text-orange-400" />
            </div>
            <h2 className="text-xl font-extrabold text-white leading-tight">{asText(incident.incident_type)}</h2>
            <p className="mt-2 text-sm text-slate-300 leading-relaxed line-clamp-3">{asText(incident.title)}</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white ring-1 ring-white/20">{asText(incident.severity)}</span>
              <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white ring-1 ring-white/20">{asText(incident.priority)}</span>
            </div>
          </div>
        </div>
        <div className="w-full lg:w-[30%] flex flex-col gap-4 relative z-10">
          <MindmapNode title="Actual Impacts" items={actualImpacts} color="#DC2626" icon={ShieldAlert} align="right" />
          <MindmapNode title="Potential Impacts" items={potentialImpacts} color="#0D9488" icon={Waves} align="right" />
          <MindmapNode title="CAPA Actions" items={actions.map((a) => `${a.action} (${a.status})`)} color="#2563EB" icon={ClipboardCheck} align="right" />
        </div>
      </div>
    </Card>
  );
};

/* -------------------------------------------------------------------------- */
/* Standard Sections                                                          */
/* -------------------------------------------------------------------------- */

const IncidentClassification = ({ incident, details }: { incident: AnyRecord; details: AnyRecord }) => {
  const categories = useMemo(() => {
    const recorded = asArray(details.incident_categories ?? incident.incident_categories).map((item) => asText(item, "")).filter(Boolean);
    if (recorded.length) return recorded;
    return asText(incident.incident_type, "") ? [asText(incident.incident_type)] : [];
  }, [incident, details]);

  const severityTheme = getSeverityTheme(asText(incident.severity, "Not specified"));

  return (
    <Card className="p-5 sm:p-6" accent="linear-gradient(90deg,#2563EB,#7C3AED,#DC2626)">
      <SectionHeading eyebrow="Incident profile" title="Incident Classification" description="Recorded incident categories and classification details" icon={ShieldAlert} accentColor="#2563EB" accentBg="#EFF6FF" />
      <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-center">
        <div>
          <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">Incident categories</p>
          {categories.length ? (
            <div className="flex flex-wrap gap-2">
              {categories.map((category, index) => (
                <span key={`${category}-${index}`} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-semibold text-slate-700">
                  <CircleDot size={14} className="text-blue-500" /> {category}
                </span>
              ))}
            </div>
          ) : <p className="text-sm text-slate-400">No incident categories recorded</p>}
        </div>
        <div className="grid grid-cols-2 gap-3 md:min-w-[260px]">
          <div className={`rounded-xl p-4 ring-1 ${severityTheme.ring} ${severityTheme.bg}`}>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Severity</p>
            <p className={`mt-2 text-xl font-extrabold capitalize ${severityTheme.text}`}>{asText(incident.severity, "Not specified")}</p>
          </div>
          <div className="rounded-xl bg-amber-50 p-4 ring-1 ring-amber-100">
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-600">Priority</p>
            <p className="mt-2 text-xl font-extrabold capitalize text-amber-700">{asText(incident.priority, "Not specified")}</p>
          </div>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Primary incident type</p>
          <p className="mt-1 text-base font-bold text-slate-800">{asText(incident.incident_type)}</p>
        </div>
        <Pill color="blue">{categories.length} recorded categor{categories.length === 1 ? "y" : "ies"}</Pill>
      </div>
    </Card>
  );
};

const CauseToImpactFlow = ({ incident, details, actualImpacts }: { incident: AnyRecord; details: AnyRecord; actualImpacts: string[] }) => {
  const sourceLabel = asText(incident.root_cause ?? details.root_cause, "") || asText(details.direct_cause ?? incident.direct_cause, "");
  const categories = useMemo(() => buildImpactCategories(actualImpacts).filter((c) => c.count > 0), [actualImpacts]);
  const total = categories.reduce((sum, c) => sum + c.count, 0);
  const hasData = !!sourceLabel && categories.length > 0;
  const rowHeight = 60;
  const height = Math.max(categories.length * rowHeight, rowHeight);
  const sourceY = height / 2;

  return (
    <Card className="p-5 sm:p-6" accent="linear-gradient(90deg,#DC2626,#D97706,#2563EB)">
      <SectionHeading eyebrow="Flow diagram" title="Cause → Impact Flow" description="How the recorded root/direct cause maps to categorized actual impacts" icon={Workflow} accentColor="#DC2626" accentBg="#FEF2F2" />
      {!hasData ? (
        <EmptyState title="Insufficient data to build a cause-to-impact flow" description="This flow needs both a recorded root/direct cause and at least one classified actual impact." />
      ) : (
        <>
          <div className="grid grid-cols-[minmax(0,1fr)_90px_minmax(0,1fr)] items-stretch gap-1 sm:grid-cols-[minmax(0,1fr)_140px_minmax(0,1fr)]" style={{ minHeight: height }}>
            <div className="flex items-center">
              <div className="rounded-xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-4 shadow-sm sm:p-5">
                <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Recorded root / direct cause</p>
                <p className="mt-2 text-sm font-semibold leading-snug text-slate-800">{sourceLabel}</p>
              </div>
            </div>
            <svg viewBox={`0 0 140 ${height}`} width="100%" height={height} preserveAspectRatio="none" className="overflow-visible">
              {categories.map((cat, index) => {
                const y = index * rowHeight + rowHeight / 2;
                const strokeWidth = Math.max(4, (cat.count / total) * 26);
                return <path key={cat.key} d={`M0,${sourceY} C55,${sourceY} 85,${y} 140,${y}`} stroke={cat.color} strokeWidth={strokeWidth} fill="none" strokeLinecap="round" opacity={0.5} />;
              })}
            </svg>
            <div className="flex flex-col justify-around gap-2" style={{ height }}>
              {categories.map((cat) => {
                const Icon = cat.icon;
                return (
                  <div key={cat.key} className="flex items-center gap-2 rounded-lg px-3 py-2.5 ring-1 ring-black/[0.03]" style={{ backgroundColor: cat.light }}>
                    <Icon size={16} style={{ color: cat.color }} />
                    <span className="truncate text-sm font-semibold" style={{ color: cat.color }}>{cat.label}</span>
                    <span className="ml-auto text-sm font-extrabold text-slate-700">{cat.count}</span>
                  </div>
                );
              })}
            </div>
          </div>
          <p className="mt-5 border-t border-slate-100 pt-4 text-xs text-slate-400">Branch thickness is proportional to the number of classified impact entries, not severity, cost or likelihood.</p>
        </>
      )}
    </Card>
  );
};

const IncidentComposition = ({ impacts }: { impacts: string[] }) => {
  const categories = useMemo(() => buildImpactCategories(impacts), [impacts]);
  const chartData = categories.map((category) => ({ label: category.label, value: category.count, color: category.color }));

  return (
    <Card className="p-5 sm:p-6" accent="linear-gradient(90deg,#DC2626,#F97316)">
      <SectionHeading eyebrow="Doughnut chart" title="Incident Composition" description="Distribution of recorded actual impact entries by category" icon={Activity} accentColor="#D97706" accentBg="#FFFBEB" />
      {!impacts.length ? (
        <EmptyState title="No actual impacts recorded" description="Impact composition will appear when actual impact records are available." />
      ) : (
        <>
          <div className="grid gap-6 md:grid-cols-[200px_1fr] md:items-center">
            <div className="flex justify-center">
              <DonutChart data={chartData} centerValue={impacts.length} centerLabel="Impact entries" size={190} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {categories.map((category) => {
                const Icon = category.icon;
                return (
                  <div key={category.key} className="rounded-xl border border-slate-100 p-4 transition-colors hover:border-slate-200 hover:bg-slate-50/50">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg" style={{ color: category.color, backgroundColor: category.light }}>
                          <Icon size={18} />
                        </div>
                        <span className="truncate text-sm font-semibold text-slate-700">{category.label}</span>
                      </div>
                      <span className="text-xl font-bold tabular-nums text-slate-900">{category.count}</span>
                    </div>
                    {category.items.length > 0 && (
                      <div className="mt-2.5 space-y-1">
                        {category.items.map((item, index) => (
                          <p key={`${item}-${index}`} className="text-sm leading-relaxed text-slate-500">• {item}</p>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
          <div className="mt-6 border-t border-slate-100 pt-5">
            <h3 className="mb-3 text-base font-bold text-slate-800">Impact category distribution</h3>
            <SegmentedBar data={chartData} />
          </div>
        </>
      )}
      <p className="mt-4 text-xs text-slate-400">Counts represent recorded impact entries, not impact severity or risk percentages.</p>
    </Card>
  );
};

const ImpactList = ({ items, variant }: { items: string[]; variant: "actual" | "potential"; }) => {
  const isActual = variant === "actual";
  return (
    <div className={`rounded-2xl border p-5 ${isActual ? "border-red-100 bg-gradient-to-br from-red-50/80 to-white" : "border-violet-100 bg-gradient-to-br from-violet-50/80 to-white"}`}>
      <div className="mb-4 flex items-center gap-3">
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl shadow-sm ${isActual ? "bg-red-100 text-red-700" : "bg-violet-100 text-violet-700"}`}>
          {isActual ? <AlertTriangle size={20} /> : <ShieldAlert size={20} />}
        </div>
        <div>
          <h3 className="text-base font-bold text-slate-800">{isActual ? "Actual impact" : "Potential impact"}</h3>
          <p className="text-sm text-slate-500">{isActual ? "What happened" : "What could have happened"}</p>
        </div>
        <span className={`ml-auto rounded-full px-3 py-1 text-xs font-bold ${isActual ? "bg-red-100 text-red-700" : "bg-violet-100 text-violet-700"}`}>
          {items.length} {items.length === 1 ? "record" : "records"}
        </span>
      </div>
      {items.length ? (
        <div className="space-y-2.5">
          {items.map((item, index) => (
            <div key={`${item}-${index}`} className="flex items-start gap-2.5 rounded-lg bg-white/90 px-4 py-3 shadow-sm ring-1 ring-black/[0.02]">
              <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${isActual ? "bg-red-500" : "bg-violet-500"}`} />
              <span className="text-sm leading-relaxed text-slate-700">{item}</span>
            </div>
          ))}
        </div>
      ) : <p className="py-6 text-center text-sm text-slate-400">No records available</p>}
    </div>
  );
};

const ImpactCategoryComparison = ({ actual, potential }: { actual: string[]; potential: string[]; }) => {
  const actualCategories = buildImpactCategories(actual);
  const potentialCategories = buildImpactCategories(potential);
  const allCategories = [...impactDefinitions, { key: "other", label: "Other", color: "#64748B", light: "#F1F5F9", icon: CircleDot, keywords: [] }];

  return (
    <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50/40 p-5">
      <h3 className="mb-4 text-base font-bold text-slate-800">Impact categories: actual vs potential</h3>
      <div className="mb-4 grid grid-cols-[1fr_85px_1fr] gap-3 text-xs font-bold uppercase tracking-wide text-slate-400">
        <span>Actual</span>
        <span className="text-center">Category</span>
        <span className="text-right">Potential</span>
      </div>
      <div className="space-y-4">
        {allCategories.map((category) => {
          const actualCount = actualCategories.find((item) => item.key === category.key)?.count ?? 0;
          const potentialCount = potentialCategories.find((item) => item.key === category.key)?.count ?? 0;
          const maximum = Math.max(actualCount, potentialCount, 1);

          return (
            <div key={category.key} className="grid grid-cols-[1fr_85px_1fr] items-center gap-3">
              <div className="flex items-center justify-end gap-2">
                <span className="text-sm font-bold text-slate-700">{actualCount}</span>
                <div className="h-3.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                  <div className="ml-auto h-full rounded-full transition-all duration-500" style={{ width: `${(actualCount / maximum) * 100}%`, backgroundColor: category.color }} />
                </div>
              </div>
              <span className="text-center text-xs font-semibold text-slate-500">{category.label}</span>
              <div className="flex items-center gap-2">
                <div className="h-3.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full transition-all duration-500" style={{ width: `${(potentialCount / maximum) * 100}%`, backgroundColor: category.color, opacity: 0.65 }} />
                </div>
                <span className="text-sm font-bold text-slate-700">{potentialCount}</span>
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-5 text-xs text-slate-400">Counts are based on classified impact entries, not consequence magnitude or probability.</p>
    </div>
  );
};

const ActualPotentialComparison = ({ actualImpacts, potentialImpacts }: { actualImpacts: string[]; potentialImpacts: string[]; }) => (
  <Card className="p-5 sm:p-6" accent="linear-gradient(90deg,#DC2626,#7C3AED)">
    <SectionHeading eyebrow="Impact comparison" title="Actual vs Potential Impact" description="Compare recorded consequences with the credible worst-case outcome" icon={Waves} accentColor="#7C3AED" accentBg="#F5F3FF" />
    <div className="grid gap-5 md:grid-cols-2">
      <ImpactList items={actualImpacts} variant="actual" />
      <ImpactList items={potentialImpacts} variant="potential" />
    </div>
    <ImpactCategoryComparison actual={actualImpacts} potential={potentialImpacts} />
  </Card>
);

const IncidentEscalation = ({ incident, details, actualImpacts }: { incident: AnyRecord; details: AnyRecord; actualImpacts: string[]; }) => {
  const conditions = splitConditions(details.contributing_conditions ?? incident.contributing_conditions);
  const directCause = asText(details.direct_cause ?? incident.direct_cause, "");
  const rootCause = asText(incident.root_cause ?? details.root_cause, "");
  const potential = asText(details.credible_worst_outcome ?? incident.credible_worst_outcome, "");

  const stages = [
    { title: "Contributing conditions", description: conditions.slice(0, 3).join("; ") || "No contributing conditions recorded", icon: GitBranch, color: "#D97706", background: "#FFFBEB" },
    { title: "Direct cause", description: directCause || "Direct cause not recorded", icon: Target, color: "#DC2626", background: "#FEF2F2" },
    { title: "Incident event", description: asText(incident.title ?? incident.incident_type, "Incident event not specified"), icon: Flame, color: "#EA580C", background: "#FFF7ED" },
    { title: "Actual consequences", description: actualImpacts.slice(0, 4).join("; ") || "No actual consequences recorded", icon: AlertTriangle, color: "#B91C1C", background: "#FEF2F2" },
    { title: "Potential outcome", description: potential || "Credible worst outcome not recorded", icon: ShieldAlert, color: "#7C3AED", background: "#F5F3FF" },
  ];

  const hasData = conditions.length > 0 || !!directCause || actualImpacts.length > 0 || !!potential;

  const Node = ({ stage, index }: { stage: (typeof stages)[number]; index: number; }) => {
    const Icon = stage.icon;
    return (
      <div className="relative flex min-w-0 flex-col items-center rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
        <span className="absolute -left-2.5 -top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white shadow-sm">{index + 1}</span>
        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl ring-1 ring-black/[0.03]" style={{ color: stage.color, backgroundColor: stage.background }}>
          <Icon size={24} />
        </div>
        <h3 className="text-base font-bold text-slate-800">{stage.title}</h3>
        <p className="mt-1.5 line-clamp-4 text-sm leading-relaxed text-slate-500">{stage.description}</p>
      </div>
    );
  };

  return (
    <Card className="p-5 sm:p-6" accent="linear-gradient(90deg,#D97706,#DC2626,#7C3AED)">
      <SectionHeading eyebrow="Event progression" title="Incident Escalation" description="From contributing conditions to actual and potential consequences" icon={GitBranch} accentColor="#DC2626" accentBg="#FEF2F2" />
      {!hasData ? (
        <EmptyState title="Insufficient data to build escalation pathway" />
      ) : (
        <>
          <div className="hidden items-stretch gap-2 xl:grid xl:grid-cols-[1fr_25px_1fr_25px_1fr_25px_1fr_25px_1fr]">
            {stages.map((stage, index) => (
              <React.Fragment key={stage.title}>
                <Node stage={stage} index={index} />
                {index < stages.length - 1 && <div className="flex items-center justify-center text-slate-300"><ArrowRight size={24} /></div>}
              </React.Fragment>
            ))}
          </div>
          <div className="space-y-2 xl:hidden">
            {stages.map((stage, index) => (
              <React.Fragment key={stage.title}>
                <Node stage={stage} index={index} />
                {index < stages.length - 1 && <div className="flex justify-center text-slate-300"><ArrowDown size={20} /></div>}
              </React.Fragment>
            ))}
          </div>
          {rootCause && (
            <div className="mt-6 flex items-start gap-4 rounded-xl border border-violet-100 bg-gradient-to-br from-violet-50/80 to-white p-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-violet-100 text-violet-700 shadow-sm"><Target size={20} /></div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-violet-700">Recorded root cause</p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{rootCause}</p>
              </div>
            </div>
          )}
        </>
      )}
    </Card>
  );
};

const RootCauseAnalysis = ({ incident, details }: { incident: AnyRecord; details: AnyRecord; }) => {
  const rootCause = asText(incident.root_cause ?? details.root_cause, "");
  const directCause = asText(details.direct_cause ?? incident.direct_cause, "");
  const conditions = splitConditions(details.contributing_conditions ?? incident.contributing_conditions);
  const immediateCorrection = asText(details.immediate_correction ?? incident.immediate_correction, "");

  const groups = [
    { label: "Contributing conditions", description: "Conditions that contributed to the event", icon: GitBranch, color: "#D97706", background: "#FFFBEB", items: conditions },
    { label: "Direct cause", description: "Immediate mechanism of the incident", icon: Flame, color: "#DC2626", background: "#FEF2F2", items: directCause ? [directCause] : [] },
    { label: "Root cause", description: "Underlying cause identified by investigation", icon: Target, color: "#7C3AED", background: "#F5F3FF", items: rootCause ? [rootCause] : [] },
    { label: "Immediate correction", description: "Recorded immediate correction or control", icon: ShieldAlert, color: "#0D9488", background: "#F0FDFA", items: immediateCorrection ? [immediateCorrection] : [] },
  ];

  const hasData = groups.some((group) => group.items.length > 0);

  return (
    <Card className="p-5 sm:p-6" accent="linear-gradient(90deg,#7C3AED,#0D9488)">
      <SectionHeading eyebrow="Investigation findings" title="Root Cause Analysis" description="Contributing conditions, direct cause and underlying cause" icon={Target} accentColor="#7C3AED" accentBg="#F5F3FF" />
      {!hasData ? (
        <EmptyState title="Root cause information is not available" />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {groups.map((group, index) => {
            const Icon = group.icon;
            return (
              <div key={group.label} className="rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md">
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl ring-1 ring-black/[0.03]" style={{ color: group.color, backgroundColor: group.background }}>
                    <Icon size={22} />
                  </div>
                  <span className="text-xs font-bold tracking-wider text-slate-300">0{index + 1}</span>
                </div>
                <h3 className="text-base font-bold text-slate-800">{group.label}</h3>
                <p className="mt-1 text-xs text-slate-400">{group.description}</p>
                <div className="mt-4 space-y-2">
                  {group.items.length ? (
                    group.items.map((item, itemIndex) => (
                      <div key={`${item}-${itemIndex}`} className="rounded-lg bg-slate-50 p-3 text-sm leading-relaxed text-slate-600">{item}</div>
                    ))
                  ) : <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-400">Not recorded</p>}
                </div>
              </div>
            );
          })}
        </div>
      )}
      <div className="mt-5 rounded-xl bg-slate-50 px-5 py-4 ring-1 ring-slate-100">
        <p className="text-xs leading-relaxed text-slate-500">These are recorded investigation findings. Their display order does not independently establish causation or prove that a specific barrier failed.</p>
      </div>
    </Card>
  );
};

const getStatusColor = (status: string): string => {
  const value = normalizeText(status);
  if (value.includes("complete") || value.includes("implemented") || value === "closed") return "#059669";
  if (value.includes("progress") || value.includes("ongoing")) return "#2563EB";
  if (value.includes("recommend") || value.includes("proposed") || value.includes("pending")) return "#D97706";
  if (value.includes("overdue") || value.includes("rejected") || value.includes("cancelled")) return "#DC2626";
  return "#64748B";
};

const getTypeColor = (type: string): string => {
  const value = normalizeText(type);
  if (value.includes("corrective")) return "#2563EB";
  if (value.includes("preventive")) return "#8B5CF6";
  return "#64748B";
};

const CAPABreakdown = ({ actions }: { actions: AnyRecord[] }) => {
  const statusData = useMemo(() => {
    const counts = new Map<string, number>();
    actions.forEach((action) => {
      const status = asText(action.status, "Unspecified");
      counts.set(status, (counts.get(status) ?? 0) + 1);
    });
    return Array.from(counts.entries()).map(([label, value]) => ({ label, value, color: getStatusColor(label) }));
  }, [actions]);

  const typeData = useMemo(() => {
    const counts = new Map<string, number>();
    actions.forEach((action) => {
      const type = asText(action.type, "Unspecified");
      counts.set(type, (counts.get(type) ?? 0) + 1);
    });
    return Array.from(counts.entries()).map(([label, value]) => ({ label, value, color: getTypeColor(label) }));
  }, [actions]);

  const ownerData = useMemo(() => {
    const counts = new Map<string, number>();
    actions.forEach((action) => {
      const owner = asText(action.responsible_party ?? action.responsible_person ?? action.owner, "Unassigned");
      counts.set(owner, (counts.get(owner) ?? 0) + 1);
    });
    return Array.from(counts.entries()).map(([label, value]) => ({ label, value, color: "#475569" })).sort((a, b) => b.value - a.value).slice(0, 5);
  }, [actions]);

  return (
    <Card className="p-5 sm:p-6" accent="linear-gradient(90deg,#2563EB,#8B5CF6)">
      <SectionHeading eyebrow="Bar and doughnut charts" title="CAPA Breakdown" description="Action status, action type and responsible owner" icon={ClipboardCheck} accentColor="#2563EB" accentBg="#EFF6FF" />
      {!actions.length ? (
        <EmptyState title="No CAPA actions recorded" description="Action analytics will appear once actions are added." />
      ) : (
        <>
          <div className="mb-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl bg-slate-50 p-5 ring-1 ring-slate-100">
              <p className="text-xs font-medium text-slate-500">Total actions</p>
              <p className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">{actions.length}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-5 ring-1 ring-slate-100">
              <p className="text-xs font-medium text-slate-500">Action types</p>
              <p className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">{typeData.length}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-5 ring-1 ring-slate-100">
              <p className="text-xs font-medium text-slate-500">Recorded statuses</p>
              <p className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">{statusData.length}</p>
            </div>
          </div>
          <div className="grid gap-7 lg:grid-cols-2">
            <div>
              <div className="mb-4">
                <h3 className="text-base font-bold text-slate-800">Action status distribution</h3>
                <p className="mt-1 text-sm text-slate-400">Actual status recorded for each action</p>
              </div>
              <div className="flex flex-col items-center gap-5 sm:flex-row">
                <DonutChart data={statusData} centerValue={actions.length} centerLabel="Actions" size={160} />
                <div className="w-full space-y-2">
                  {statusData.map((item) => (
                    <div key={item.label} className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-4 py-2.5">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: item.color }} />
                        <span className="truncate text-sm text-slate-600">{item.label}</span>
                      </div>
                      <strong className="text-sm text-slate-900">{item.value}</strong>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div>
              <div className="mb-4">
                <h3 className="text-base font-bold text-slate-800">Action type distribution</h3>
                <p className="mt-1 text-sm text-slate-400">Corrective, preventive and other recorded types</p>
              </div>
              <SegmentedBar data={typeData} />
            </div>
          </div>
          {ownerData.length > 0 && (
            <div className="mt-7 border-t border-slate-100 pt-6">
              <div className="mb-4">
                <h3 className="text-base font-bold text-slate-800">Actions by responsible owner</h3>
                <p className="mt-1 text-sm text-slate-400">Number of actions assigned to each recorded owner</p>
              </div>
              <HorizontalBarChart data={ownerData} />
            </div>
          )}
          <div className="mt-5 rounded-xl border border-amber-100 bg-amber-50/70 p-4">
            <p className="text-sm leading-relaxed text-amber-800">Action status is shown exactly as recorded. Recommended or proposed actions are not counted as completed.</p>
          </div>
        </>
      )}
    </Card>
  );
};

const EvidenceComposition = ({ evidence }: { evidence: AnyRecord[] }) => {
  const evidenceData = useMemo(() => {
    const counts = new Map<string, number>();
    evidence.forEach((item) => {
      const type = asText(item.type, "Unspecified");
      counts.set(type, (counts.get(type) ?? 0) + 1);
    });
    const colors = ["#0D9488", "#2563EB", "#8B5CF6", "#D97706", "#64748B", "#DC2626"];
    return Array.from(counts.entries()).map(([label, value], index) => ({ label, value, color: colors[index % colors.length] })).sort((a, b) => b.value - a.value);
  }, [evidence]);

  return (
    <Card className="p-5 sm:p-6" accent="linear-gradient(90deg,#0D9488,#2563EB)">
      <SectionHeading eyebrow="Doughnut and bar charts" title="Evidence Composition" description="Distribution of evidence by recorded evidence type" icon={FileSearch} accentColor="#0D9488" accentBg="#F0FDFA" />
      {!evidence.length ? (
        <EmptyState title="No evidence records available" description="Evidence analytics will appear when evidence items are added." />
      ) : (
        <>
          <div className="grid gap-6 md:grid-cols-[190px_1fr] md:items-center">
            <div className="flex justify-center">
              <DonutChart data={evidenceData} centerValue={evidence.length} centerLabel="Evidence" size={190} />
            </div>
            <HorizontalBarChart data={evidenceData} />
          </div>
          <div className="mt-6 border-t border-slate-100 pt-5">
            <h3 className="mb-3 text-base font-bold text-slate-800">Evidence register</h3>
            <div className="space-y-2">
              {evidence.map((item, index) => (
                <div key={`${item.reference ?? item.type ?? "evidence"}-${index}`} className="flex flex-col gap-3 rounded-xl border border-slate-100 p-4 transition-colors hover:border-slate-200 hover:bg-slate-50/50 sm:flex-row sm:items-center">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700 ring-1 ring-black/[0.03]">
                    <FileSearch size={20} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-800">{asText(item.type)}</p>
                    <p className="mt-0.5 text-sm text-slate-500">{asText(item.description, "No description")}</p>
                  </div>
                  <Pill color="teal">{asText(item.reference, "Reference not specified")}</Pill>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </Card>
  );
};

const IncidentLifecycle = ({ incident, details }: { incident: AnyRecord; details: AnyRecord; }) => {
  const milestones = [
    { label: "Incident occurred", value: incident.occurred_at, description: "Recorded incident date and time", icon: AlertTriangle, color: "#DC2626" },
    { label: "Incident reported", value: incident.reported_at, description: "Recorded reporting date and time", icon: ClipboardCheck, color: "#D97706" },
    { label: "Master notified", value: details.master_notified_at, description: "Recorded notification to the Master", icon: Users, color: "#2563EB" },
    { label: "Incident stabilized", value: details.stabilized_at, description: "Recorded stabilization timestamp", icon: ShieldAlert, color: "#0D9488" },
    { label: "Investigation closed", value: incident.closed_at, description: "Recorded investigation closure date", icon: CheckCircle2, color: "#059669" },
  ].filter((item) => {
    if (!item.value) return false;
    return !Number.isNaN(new Date(item.value).getTime());
  }).sort((a, b) => new Date(a.value).getTime() - new Date(b.value).getTime());

  return (
    <Card className="min-w-0 p-5 sm:p-6" accent="linear-gradient(90deg,#DC2626,#059669)">
      <SectionHeading eyebrow="Timestamp timeline" title="Incident Lifecycle" description="Recorded reporting, response and investigation milestones" icon={Clock3} accentColor="#475569" accentBg="#F1F5F9" />
      {!milestones.length ? (
        <EmptyState title="No lifecycle timestamps available" description="Milestones will appear when the relevant timestamps are recorded." />
      ) : (
        <div className="relative">
          <div className="absolute bottom-6 left-[23px] top-6 w-0.5 bg-slate-200" />
          <div className="space-y-6">
            {milestones.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="relative flex items-start gap-4">
                  <div className="z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-4 border-white shadow-sm" style={{ color: item.color, backgroundColor: `${item.color}18` }}>
                    <Icon size={20} />
                  </div>
                  <div className="min-w-0 flex-1 rounded-xl border border-slate-100 bg-slate-50/70 p-4 transition-colors hover:bg-slate-50">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-base font-bold text-slate-800">{item.label}</h3>
                      <span className="text-sm font-semibold text-slate-600">{item.label === "Investigation closed" ? formatDate(item.value) : formatDateTime(item.value)}</span>
                    </div>
                    <p className="mt-1 text-sm text-slate-400">{item.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </Card>
  );
};

const EventChronologyTimeline = ({ chronology }: { chronology: string; }) => {
  const events = useMemo(() => {
    if (!chronology) return [];
    return chronology.split(/;|\r?\n/).map((event) => event.trim()).filter(Boolean);
  }, [chronology]);

  if (!events.length) {
    return (
      <Card className="p-5 sm:p-6" accent="linear-gradient(90deg,#64748B,#334155)">
        <SectionHeading eyebrow="Sequence timeline" title="Event Chronology" description="Recorded progression of the incident" icon={Clock3} accentColor="#475569" accentBg="#F1F5F9" />
        <EmptyState title="No event chronology available" description="Chronology milestones will appear when event details are recorded." />
      </Card>
    );
  }

  return (
    <Card className="p-5 sm:p-6" accent="linear-gradient(90deg,#DC2626,#2563EB,#059669)">
      <SectionHeading eyebrow="Sequence timeline" title="Event Chronology" description="Recorded sequence of events during the incident" icon={Clock3} accentColor="#475569" accentBg="#F1F5F9" />
      <div className="relative ml-4">
        <div className="absolute bottom-6 left-[19px] top-6 w-0.5 bg-slate-200" />
        <div className="space-y-5">
          {events.map((event, index) => (
            <div key={`${event}-${index}`} className="relative flex items-start gap-4">
              <div className={`z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-4 border-white text-xs font-bold shadow-sm ${index === 0 ? "bg-red-100 text-red-700" : index === events.length - 1 ? "bg-emerald-100 text-emerald-700" : "bg-blue-100 text-blue-700"}`}>
                {index + 1}
              </div>
              <div className="flex-1 rounded-xl border border-slate-100 bg-slate-50 p-4 transition-colors hover:bg-slate-100/60">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-base font-semibold text-slate-800">{index === 0 ? "Initial event" : index === events.length - 1 ? "Final recorded event" : `Event ${index + 1}`}</p>
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Step {index + 1}</span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{event.replace(/[.;,]+$/, "")}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      <p className="mt-4 text-xs text-slate-400">Sequence is derived from the recorded chronology text. Individual event timestamps are not available.</p>
    </Card>
  );
};

const ImmediateResponse = ({ action }: { action: string }) => {
  if (!action) return null;
  return (
    <Card className="p-5 sm:p-6" accent="linear-gradient(90deg,#2563EB,#0EA5E9)">
      <SectionHeading eyebrow="Emergency response" title="Immediate Response" description="Recorded initial response and emergency actions" icon={ShieldAlert} accentColor="#2563EB" accentBg="#EFF6FF" />
      <div className="rounded-xl border border-blue-100 bg-gradient-to-br from-blue-50/70 to-white p-5">
        <p className="text-sm leading-7 text-slate-700">{action}</p>
      </div>
    </Card>
  );
};

const LessonsAndClosure = ({ incident, details }: { incident: AnyRecord; details: AnyRecord; }) => {
  const items = [
    { label: "Lessons learned", value: incident.lesson_learned, color: "emerald" },
    { label: "Corrective action", value: incident.corrective_action, color: "blue" },
    { label: "Preventive action", value: incident.preventive_action, color: "violet" },
    { label: "Closure justification", value: details.closure_justification, color: "slate" },
  ].filter((item) => !!item.value);

  if (!items.length) return null;

  const colorStyles: Record<string, string> = {
    emerald: "border-emerald-100 bg-gradient-to-br from-emerald-50/80 to-white",
    blue: "border-blue-100 bg-gradient-to-br from-blue-50/80 to-white",
    violet: "border-violet-100 bg-gradient-to-br from-violet-50/80 to-white",
    slate: "border-slate-200 bg-slate-50",
  };

  return (
    <Card className="p-5 sm:p-6" accent="linear-gradient(90deg,#059669,#2563EB,#7C3AED)">
      <SectionHeading eyebrow="Organizational learning" title="Lessons Learned & Closure" description="Key learning and recorded investigation outcome" icon={CheckCircle2} accentColor="#059669" accentBg="#ECFDF5" />
      <div className="grid gap-4 md:grid-cols-2">
        {items.map((item) => (
          <div key={item.label} className={`rounded-xl border p-5 transition-shadow hover:shadow-sm ${colorStyles[item.color]}`}>
            <h3 className="mb-2 text-base font-bold text-slate-800">{item.label}</h3>
            <p className="text-sm leading-relaxed text-slate-700">{item.value}</p>
          </div>
        ))}
      </div>
    </Card>
  );
};

/* -------------------------------------------------------------------------- */
/* CAPA status × type matrix                                                  */
/* -------------------------------------------------------------------------- */

const CAPAStatusMatrix = ({ actions }: { actions: AnyRecord[] }) => {
  const matrix = useMemo(() => {
    const typeOrder: string[] = [];
    const statusOrder: string[] = [];
    const counts = new Map<string, number>();

    actions.forEach((action) => {
      const type = asText(action.type, "Unspecified");
      const status = asText(action.status, "Unspecified");

      if (!typeOrder.includes(type)) typeOrder.push(type);
      if (!statusOrder.includes(status)) statusOrder.push(status);

      const key = `${type}__${status}`;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    });

    let max = 0;
    counts.forEach((value) => {
      if (value > max) max = value;
    });

    return { typeOrder, statusOrder, counts, max };
  }, [actions]);

  const hasData = actions.length > 0 && matrix.typeOrder.length > 0;

  return (
    <Card className="min-w-0 p-4 sm:p-5" accent="linear-gradient(90deg,#4338CA,#8B5CF6)">
      <SectionHeading
        eyebrow="Heatmap grid"
        title="CAPA Status Matrix"
        description="Recorded action count by type and status"
        icon={LayoutGrid}
        accentColor="#4338CA"
        accentBg="#EEF2FF"
      />

      {!hasData ? (
        <EmptyState
          title="No CAPA actions recorded"
          description="The matrix will populate once actions with a type and status are added."
        />
      ) : (
        <>
          <div className="overflow-x-auto">
            <div
              className="grid min-w-[380px] gap-1.5"
              style={{
                gridTemplateColumns: `110px repeat(${matrix.statusOrder.length}, minmax(75px, 1fr))`,
              }}
            >
              <div />

              {matrix.statusOrder.map((status) => (
                <div
                  key={status}
                  className="truncate px-2 pb-2 text-center text-[11px] font-bold uppercase tracking-wide text-slate-500"
                  title={status}
                >
                  {status}
                </div>
              ))}

              {matrix.typeOrder.map((type) => (
                <React.Fragment key={type}>
                  <div className="flex items-center truncate pr-2 text-sm font-semibold text-slate-700">
                    {type}
                  </div>

                  {matrix.statusOrder.map((status) => {
                    const count = matrix.counts.get(`${type}__${status}`) ?? 0;
                    const intensity = matrix.max > 0 ? count / matrix.max : 0;

                    return (
                      <div
                        key={`${type}-${status}`}
                        title={`${type} / ${status}: ${count}`}
                        className="flex h-14 items-center justify-center rounded-lg text-base font-extrabold transition-colors hover:ring-2 hover:ring-indigo-300"
                        style={{
                          backgroundColor:
                            count > 0
                              ? `rgba(79, 70, 229, ${0.12 + intensity * 0.55})`
                              : "#F8FAFC",
                          color: count > 0 ? "#312E81" : "#CBD5E1",
                        }}
                      >
                        {count > 0 ? count : "–"}
                      </div>
                    );
                  })}
                </React.Fragment>
              ))}
            </div>
          </div>

          <p className="mt-4 border-t border-slate-100 pt-3 text-[11px] leading-relaxed text-slate-400">
            Cell shading scales with recorded action count for that type/status pair; it does not indicate urgency or risk.
          </p>
        </>
      )}
    </Card>
  );
};

/* -------------------------------------------------------------------------- */
/* Main component                                                             */
/* -------------------------------------------------------------------------- */

const SingleAnalytics = () => {
  const { id } = useParams<{ id: string }>();
  const [incident, setIncident] = useState<AnyRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const loadIncident = async () => {
      if (!id) {
        setError("Incident ID is missing.");
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        setError("");
        const response = await getIncidentById(id);
        const result = getIncidentPayload(response);
        if (active) setIncident(result);
      } catch (err: any) {
        if (active) setError(err?.response?.data?.message ?? err?.message ?? "Unable to load incident details.");
      } finally {
        if (active) setLoading(false);
      }
    };
    loadIncident();
    return () => { active = false; };
  }, [id]);

  const details: AnyRecord = incident?.details ?? {};

  const actualImpacts = asArray(details.actual_impacts ?? incident?.actual_impacts).map((item) => asText(item, "")).filter(Boolean);
  const potentialImpacts = asArray(details.potential_impacts ?? incident?.potential_impacts).map((item) => asText(item, "")).filter(Boolean);
  const actions = asArray(details.capa_actions ?? incident?.capa_actions);
  const evidence = asArray(details.evidence_items ?? incident?.evidence_items);
  const immediateAction = asText(incident?.immediate_action ?? details.immediate_action, "");
  const chronology = asText(details.event_chronology ?? incident?.event_chronology, "");

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />
          <p className="mt-4 text-sm font-medium text-slate-500">Loading incident analytics...</p>
        </div>
      </div>
    );
  }

  if (error || !incident) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center bg-slate-50 p-5">
        <div className="max-w-md rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
          <XCircle className="mx-auto mb-3 text-red-500" size={32} />
          <h2 className="text-lg font-bold text-slate-900">Unable to load incident</h2>
          <p className="mt-2 text-sm text-slate-500">{error || "The requested incident could not be found."}</p>
        </div>
      </div>
    );
  }

  const severity = asText(incident.severity, "default");
  const theme = getSeverityTheme(severity);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-100 via-slate-50 to-slate-50 px-4 py-5 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1600px] space-y-6">

        {/* Incident overview – Light Gradient Header */}
        <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-r ${theme.lightGradient} p-5 shadow-lg ring-1 ring-black/5 sm:p-8`}>
          <div className="pointer-events-none absolute inset-0 opacity-60" style={{ backgroundImage: "radial-gradient(circle at 20% 20%, rgba(15,23,42,0.06) 1px, transparent 1px)", backgroundSize: "22px 22px" }} />
          <div className="relative flex flex-col justify-between gap-5 md:flex-row md:items-center">
            <div className="min-w-0 text-slate-900">
              <div className="mb-3 flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center rounded-full bg-white/70 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wide text-slate-700 ring-1 ring-slate-200 backdrop-blur-sm shadow-sm">
                  {asText(incident.incident_type)}
                </span>
                <span className="inline-flex items-center rounded-full bg-slate-900 px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wide text-white shadow-sm">
                  {asText(incident.severity)}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/70 px-3.5 py-1.5 text-xs font-semibold text-slate-700 ring-1 ring-slate-200 backdrop-blur-sm shadow-sm">
                  <CheckCircle2 size={14} /> {asText(incident.status)}
                </span>
              </div>
              <h1 className="text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">
                {asText(incident.title, "Incident Analytics")}
              </h1>
              <p className="mt-2 flex flex-wrap items-center gap-2 text-base text-slate-600">
                <Ship size={16} className="text-slate-500" /> {asText(details.vessel_name_snapshot, "Vessel not specified")}
                <span className="text-slate-400">·</span>
                <MapPin size={16} className="text-slate-500" /> {asText(incident.location_on_ship, "Location not specified")}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <div className="rounded-xl bg-white/60 px-5 py-3 ring-1 ring-black/5 backdrop-blur-sm shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Reference</p>
                <p className="mt-1 text-sm font-bold text-slate-900">{asText(incident.reference_code)}</p>
              </div>
              <div className="rounded-xl bg-white/60 px-5 py-3 ring-1 ring-black/5 backdrop-blur-sm shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Occurred</p>
                <p className="mt-1 text-sm font-bold text-slate-900">{formatDate(incident.occurred_at)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Four numerical KPIs */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <KpiCard label="Actual impacts" value={actualImpacts.length} icon={Activity} color="#D97706" background="#FFFBEB" subtitle="Recorded impact entries" />
          <KpiCard label="CAPA actions" value={actions.length} icon={ClipboardCheck} color="#7C3AED" background="#F5F3FF" subtitle="Actions raised" />
          <KpiCard label="Evidence records" value={evidence.length} icon={FileSearch} color="#0D9488" background="#F0FDFA" subtitle="Evidence items" />
          <KpiCard label="Potential impacts" value={potentialImpacts.length} icon={ShieldAlert} color="#DC2626" background="#FEF2F2" subtitle="Recorded potential outcomes" />
        </div>

        {/* Mindmap */}
        <IncidentMindmap incident={incident} details={details} actualImpacts={actualImpacts} potentialImpacts={potentialImpacts} actions={actions} />

        {/* Dynamic Flowchart */}
        <Card className="p-5 sm:p-6" accent="linear-gradient(90deg,#DC2626,#7C3AED)">
          <SectionHeading
            eyebrow="Dynamic Graph"
            title="Incident Flowchart"
            description="Automated causal flow from conditions to actions"
            icon={Workflow}
            accentColor="#DC2626"
            accentBg="#FEF2F2"
          />
          <IncidentFlowchart incident={incident} details={details} actualImpacts={actualImpacts} actions={actions} />
        </Card>

        <IncidentClassification incident={incident} details={details} />

        {/* Incident composition and actual vs potential impact */}
        <div className="grid gap-6 xl:grid-cols-2">
          <IncidentComposition impacts={actualImpacts} />
          <ActualPotentialComparison actualImpacts={actualImpacts} potentialImpacts={potentialImpacts} />
        </div>

        <IncidentEscalation incident={incident} details={details} actualImpacts={actualImpacts} />
        <RootCauseAnalysis incident={incident} details={details} />
        <CauseToImpactFlow incident={incident} details={details} actualImpacts={actualImpacts} />

        <div className="grid gap-6 xl:grid-cols-2">
          <CAPABreakdown actions={actions} />
          <EvidenceComposition evidence={evidence} />
        </div>

        <div className="grid items-start gap-6 xl:grid-cols-2">
          <CAPAStatusMatrix actions={actions} />
          <IncidentLifecycle incident={incident} details={details} />
        </div>

        <EventChronologyTimeline chronology={chronology} />
        <ImmediateResponse action={immediateAction} />
        <LessonsAndClosure incident={incident} details={details} />

        <div className="pb-4 pt-2 text-center text-xs text-slate-400">
          Incident analytics are generated from recorded incident information. Missing information is not inferred.
        </div>
      </div>
    </div>
  );
};

export default SingleAnalytics;