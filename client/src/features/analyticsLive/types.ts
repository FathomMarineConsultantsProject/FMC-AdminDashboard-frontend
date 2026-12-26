// Response shapes of GET /api/analytics-live (see analyticsLiveController.js).

export interface Filters {
  companyId: string;
  shipId: string;
  months: number;
}
import type { SeaMilesFleet } from "./api";
export type PillarKey = "learn" | "competency" | "immersive" | "assurance" | "intelligence";

export interface Snapshot {
  totalShips: number;
  totalCompanies: number;
  seafarers: number;
  onboard: number;
  trainingCompletion: number | null;
  trainingPending: number;
  certificateValidity: number | null;
  openIncidents: number;
  activeModules: number;
}

export interface TrendPoint {
  asOf: string;
  month: string;
  completion: number | null;
  target: number | null;
  completed: number;
  enrolled: number;
}
export interface TrainingTrend {
  target: number | null;
  points: TrendPoint[];
}

export interface IncidentRequests {
  totalRequests: number;
  byIncident: { title: string; count: number }[];
  formats: { format: string; count: number }[];
  latestRequestAt: string | null;
  newUsersLast7Days: number;
  activeUsersLast15Days: number;
}

export interface PillarItem {
  key: PillarKey;
  label: string;
  value: number | null;
  required: number;
  previous: number | null;
  change: number | null;
  available: boolean;
  note: string | null;
}
export interface Measure {
  key: string;
  label: string;
  value: number;
  unit: string;
}
export interface Pillars {
  index: {
    value: number | null;
    previous: number | null;
    change: number | null;
    target: number | null;
    assessed: number;
    totalCrew: number;
    openGaps: number;
    atRisk: number;
    pillarsCounted: PillarKey[];
  };
  pillars: PillarItem[];
  measures: Record<PillarKey, Measure[]>;
  lastMonthEnd: string;
}

export interface PillarTrendPoint {
  asOf: string;
  month: string;
  learn: number | null;
  competency: number | null;
  immersive: number | null;
  assurance: number | null;
  intelligence: number | null;
  index: number | null;
}
export interface PillarTrends {
  points: PillarTrendPoint[];
  target: number | null;
  required: Record<PillarKey, number>;
  indexBasis: PillarKey[];
}

export interface Readiness {
  total: number;
  ready: number;
  conditionallyReady: number;
  notReady: number;
  unassessed: number;
  notReadyIncludingUnassessed: number;
  readyPercent: number | null;
  hardStopCrew: number;
  hardStopPercent: number | null;
  readyOrConditional: number;
  averageScoreReady: number | null;
  averageScoreConditional: number | null;
  byRankGroup: { group: string; ready: number; conditional: number; total: number; crew: number }[];
  byVessel: { ship_id: number; ship_name: string; ready: number; conditional: number }[];
  vesselsWithoutReadyCrew: number;
}

export interface CompanyRow {
  companyId: string;
  name: string;
  active: boolean;
  ships: number;
  shipNames: string[];
  crew: number;
  accounts: number;
}
export interface Companies {
  companies: CompanyRow[];
  totals: {
    companies: number;
    companiesWithShips: number;
    companiesWithoutShips: number;
    ships: number;
    accounts: number;
    withoutShipsAccounts: number;
    top3: string[];
    top3SharePercent: number | null;
  };
  share: { name: string; accounts: number; percent: number | null }[];
  withoutShipsNames: string[];
}

export interface CompanyFleet {
  available: boolean;
  reason?: string;
  company?: { companyId: string; name: string };
  vessels?: number;
  crew?: number;
  crewAssignedToVessels?: number;
  trainingSessions?: number;
  sessionsPerCrew?: number | null;
  averageScore?: number | null;
  distribution?: { label: string; count: number }[];
  vesselsWithoutScores?: number;
  scatter?: { name: string; crew: number; sessionsPerCrew: number; averageScore: number }[];
  correlation?: number | null;
  byVessel?: { shipId: number; name: string; crew: number; averageScore: number | null }[];
}

export interface PillarScores {
  learn: number | null;
  competency: number | null;
  immersive: number | null;
  assurance: number | null;
  intelligence: number | null;
  index: number | null;
}
export interface CompanyComparison {
  companies: ({ companyId: string; name: string; crew: number; weakest: { key: string; label: string; value: number } | null } & PillarScores)[];
}
export interface Departments {
  departments: ({ name: string; crew: number; sharePercent: number | null } & PillarScores)[];
  totalCrew: number;
  unclassified: number;
}

export interface RankMatrix {
  rows: {
    rank: string;
    crew: number;
    scores: Record<PillarKey, number | null>;
    levels: Record<PillarKey, number | null>;
    overall: number | null;
    overallLevel: number | null;
    status: string | null;
  }[];
  legend: { level: number; label: string; rule: string }[];
}

export interface CertBucket {
  name: string;
  total: number;
  active: number;
  expiringSoon: number;
  expired: number;
  revoked: number;
  failed: number;
  valid: number;
  validityPercent: number | null;
}
export interface Certificates {
  overall: Omit<CertBucket, "name">;
  ships: CertBucket[];
  ranks: CertBucket[];
}

export interface Attention {
  total: number;
  rule: string;
  rows: { userId: number; seafarer: string; rank: string | null; company: string | null; ship: string | null; keyDriver: string; issues: number }[];
}
export interface TopGaps {
  rows: { element: string; seafarers: number }[];
}

export interface LiveData {
  snapshot?: Snapshot;
  trainingTrend?: TrainingTrend;
  incidentRequests?: IncidentRequests;
  pillars?: Pillars;
  pillarTrends?: PillarTrends;
  readiness?: Readiness;
  companies?: Companies;
  companyFleet?: CompanyFleet;
  companyComparison?: CompanyComparison;
  departments?: Departments;
  rankMatrix?: RankMatrix;
  certificates?: Certificates;
  attention?: Attention;
  topGaps?: TopGaps;
  seamiles?: SeaMilesFleet;
}

export interface LiveResponse {
  success: boolean;
  data: LiveData;
  errors: Record<string, string>;
}
