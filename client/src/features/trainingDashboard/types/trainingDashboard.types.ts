// ============================================================
// Dashboard Filters
// ============================================================

export interface DashboardFilters {
  companyId?: string;
  shipId?: number;
}

// ============================================================
// Dashboard Scope
// ============================================================

export interface DashboardScope {
  companyId: string | null;
  shipId?: number | null;
  allCompanies: boolean;
}

// ============================================================
// Dashboard Summary / KPI
// ============================================================

export interface DashboardSummary {
  completionPercentage: number;
  activeLearners: number;
  totalAssigned: number;
  completed: number;
  inProgress: number;
  notStarted: number;
  pending: number;
  overdue: number | null;
}

// ============================================================
// Training Status Distribution
// ============================================================

export interface TrainingStatusDistribution {
  status:
    | "COMPLETED"
    | "IN_PROGRESS"
    | "NOT_STARTED"
    | string;
  count: number;
}

// ============================================================
// Training Activity Trend
// ============================================================

export interface TrainingActivityTrend {
  period: string;
  assigned: number;
  completed: number;
}

// ============================================================
// Training Activity by Ship
// ============================================================

export interface ShipTrainingActivity {
  shipId: number;
  shipName: string;
  shipType?: string | null;
  assigned: number;
  completed: number;
  inProgress: number;
  notStarted: number;
  completionPercentage: number;
}

// ============================================================
// Training Activity by Rank
// ============================================================

export interface RankTrainingActivity {
  rank: string;
  assigned: number;
  completed: number;
  inProgress: number;
  notStarted: number;
  completionPercentage: number;
}

// ============================================================
// Training Activity by Company
// ============================================================

export interface CompanyTrainingData {
  companyId: string | null;
  companyName: string;
  assigned: number;
  completed: number;
  completionPercentage: number;
}

// ============================================================
// Main Dashboard Response
// ============================================================

export interface DashboardResponse {
  scope: DashboardScope;
  summary: DashboardSummary;

  byShip: ShipTrainingActivity[];
  byRank: RankTrainingActivity[];
  byCompany: CompanyTrainingData[];
}

// ============================================================
// Ship Dashboard Response
// ============================================================

export interface ShipDashboardResponse {
  scope: DashboardScope;
  summary: DashboardSummary;
  statusDistribution: TrainingStatusDistribution[];
  activityTrend: TrainingActivityTrend[];
  byRank: RankTrainingActivity[];
}

// ============================================================
// Rank Dashboard Response
// ============================================================

export interface RankDashboardResponse {
  rank: string;
  summary: DashboardSummary;
  statusDistribution: TrainingStatusDistribution[];
  activityTrend: TrainingActivityTrend[];
  byShip: ShipTrainingActivity[];
}

// ============================================================
// Seafarer Dashboard
// ============================================================

export interface SeafarerTrainingActivity {
  courseId: number;
  courseTitle: string;

  status:
    | "COMPLETED"
    | "IN_PROGRESS"
    | "NOT_STARTED"
    | string;

  assigned: boolean;
  enrolledAt?: string | null;
  completedAt?: string | null;
}

export interface SeafarerDashboardResponse {
  userId: number;
  userName: string;
  rank?: string | null;
  shipId?: number | null;
  shipName?: string | null;

  summary: DashboardSummary;
  activities: SeafarerTrainingActivity[];
}

// ============================================================
// SHIP → SEAFARER
// Used by ShipSeafarersPage
// ============================================================

export interface ShipSeafarer {
  userId: number;
  seafarerId: string | null;
  fullName: string;
  rank: string;
  status: string | null;

  assigned: number;
  completed: number;
  inProgress: number;
  notStarted: number;

  completionPercentage: number;
}

// ============================================================
// SHIP INFORMATION
// ============================================================

export interface ShipDetails {
  shipId: number;
  shipName: string;
  shipType: string | null;
  companyId: string | null;
}

// ============================================================
// SHIP TRAINING SUMMARY
// ============================================================

export interface ShipTrainingSummary {
  completionPercentage: number;

  totalAssigned: number;
  completed: number;
  inProgress: number;
  notStarted: number;
  pending: number;

  overdue: number | null;
}

// ============================================================
// SHIP SEAFARERS API RESPONSE
// GET /api/training/dashboard/ships/:shipId
// ============================================================

export interface ShipSeafarersResponse {
  ship: ShipDetails;
  summary: ShipTrainingSummary;
  crew: ShipSeafarer[];
}

// ============================================================
// COMPANY INFORMATION
// ============================================================

export interface SeafarerCompany {
  companyId: string | null;
  companyName: string | null;
}

// ============================================================
// SEAFARER INFORMATION
// ============================================================

export interface SeafarerInfo {
  userId: number;
  seafarerId: string | null;
  fullName: string;
  rank: string;
  status: string | null;

  companyId: string | null;
  companyName: string | null;

  ship: {
    shipId: number;
    shipName: string;
    shipType: string | null;
  };

  embarkationDate: string | null;
  disembarkationDate: string | null;
}

// ============================================================
// SEAFARER TRAINING SUMMARY
// ============================================================

export interface SeafarerTrainingSummary {
  coursesAssigned: number;
  coursesCompleted: number;
  coursesInProgress: number;
  coursesNotStarted: number;
  coursesPending: number;

  coursesOverdue: number | null;

  completionPercentage: number;
}

// ============================================================
// ASSIGNED COURSE
// ============================================================

export interface SeafarerAssignedCourse {
  enrollmentId: number;
  courseId: number;

  title: string;
  department: string | null;

  status: string | null;
  completionStatus: string | null;

  enrolledAt: string | null;
  completedAt: string | null;

  certificateIssued: boolean;
  overdue: boolean | null;
}

// ============================================================
// SEAFARER TRAINING DETAILS
// GET /api/training/dashboard/users/:userId
// ============================================================

export interface SeafarerTrainingDetails {
  seafarer: SeafarerInfo;
  summary: SeafarerTrainingSummary;
  courses: SeafarerAssignedCourse[];
}