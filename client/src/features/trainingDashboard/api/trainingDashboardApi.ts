import api from "@/config/axios";
const RANK_PRIORITY: Record<string, number> = {
  // Top Management
  "MASTER": 1,
  "MSTR": 1,
  "CHIEF ENGINEER": 2,
  "CENG": 2,
  "CHENG": 2,

  // Deck Department
  "CHIEF OFFICER": 3,
  "COFF": 3,
  "SECOND OFFICER": 4,
  "2OFF": 4,
  "2/OFF": 4,
  "THIRD OFFICER": 5,
  "3OFF": 5,
  "3/OFF": 5,
  "A3OFF": 5,
  "DECK CADET": 6,
  "TDCK": 6,

  // Engine Department
  "SECOND ENGINEER": 7,
  "2ENG": 7,
  "THIRD ENGINEER": 8,
  "3ENG": 8,
  "FOURTH ENGINEER": 9,
  "4ENG": 9,
  "A4ENG": 9,
  "ENGINE CADET": 10,
  "GENG": 10,
  "GRES": 10,

  // Technical / Electrical
  "ELECTRICAL ENGINEER": 11,
  "EE": 11,
  "ELEC": 11,
  "ELECTRICIAN": 11,
  "J/EE": 11,
  "JELE": 11,
  "ASSISTANT ELECTRICIAN": 12,

  // Deck Ratings
  "BOSUN": 13,
  "BOSN": 13,
  "AB": 14,
  "ABLE": 14,
  "OS": 15,
  "TRAINEE OS": 16,

  // Engine Ratings
  "FITTER": 17,
  "FITER": 17,
  "FTR": 17,
  "FTTR": 17,
  "OILER": 18,
  "WIPER": 19,
  "REASS": 20,
  "ORSE": 21,

  // Catering / Other
  "CHCK": 22,
  "CCOK": 22,
  "COOK": 22,
  "2COK": 23,
  "2/COK": 23,
  "MESS": 24,
  "STEWARD": 24,
  "SUPY": 25,
};

const getRankPriority = (rank?: string | null): number =>
  RANK_PRIORITY[(rank ?? "").toUpperCase().trim()] ?? 99;


import type {
  DashboardFilters,
  DashboardResponse,
  ShipDashboardResponse,
  SeafarerDashboardResponse,
  ShipSeafarersResponse,
  SeafarerTrainingDetails,
} from "../types/trainingDashboard.types";

// ============================================================
// MAIN TRAINING DASHBOARD
// ============================================================

export const getTrainingDashboard = async (
  filters?: DashboardFilters
): Promise<DashboardResponse> => {
  const response = await api.get("/api/training/dashboard", {
    params: filters,
  });

  const data = response.data.data;

  return {
    // ========================================================
    // SCOPE
    // ========================================================

    scope: {
      companyId:
        data.scope?.company_id ?? null,

      shipId:
        data.scope?.ship_id ?? null,

      allCompanies:
        Boolean(data.scope?.all_companies),
    },

    // ========================================================
    // SUMMARY
    // ========================================================

    summary: {
      completionPercentage:
        Number(
          data.summary?.completion_percentage ?? 0
        ),

      activeLearners:
        Number(
          data.summary?.active_learners ?? 0
        ),

      totalAssigned:
        Number(
          data.summary?.courses_assigned ??
          data.summary?.total_assigned ??
          0
        ),

      completed:
        Number(
          data.summary?.courses_completed ??
          data.summary?.completed ??
          0
        ),

      inProgress:
        Number(
          data.summary?.courses_in_progress ??
          data.summary?.in_progress ??
          0
        ),

      notStarted:
        Number(
          data.summary?.courses_not_started ??
          data.summary?.not_started ??
          0
        ),

      pending:
        Number(
          data.summary?.courses_pending ??
          data.summary?.pending ??
          0
        ),

      overdue:
        data.summary?.courses_overdue ??
        data.summary?.overdue ??
        null,
    },

    // ========================================================
    // BY SHIP
    // ========================================================

    byShip: (
      data.by_ship ?? []
    ).map((ship: any) => ({
      shipId:
        Number(ship.ship_id),

      shipName:
        ship.ship_name ?? "",

      shipType:
        ship.ship_type ?? null,

      // Backend -> Frontend
      assigned:
        Number(
          ship.training_assigned ?? 0
        ),

      completed:
        Number(
          ship.training_completed ?? 0
        ),

      inProgress:
        Number(
          ship.training_in_progress ?? 0
        ),

      notStarted:
        Number(
          ship.training_not_started ?? 0
        ),

      completionPercentage:
        Number(
          ship.completion_percentage ?? 0
        ),
    })),

    // ========================================================
    // BY RANK
    // ========================================================

    byRank: (data.by_rank ?? [])
  .map((rank: any) => ({
    rank: rank.rank ?? "Unknown",

    assigned: Number(
      rank.training_assigned ?? 0
    ),

    completed: Number(
      rank.training_completed ?? 0
    ),

    inProgress: Number(
      rank.training_in_progress ?? 0
    ),

    notStarted: Number(
      rank.training_not_started ?? 0
    ),

    completionPercentage: Number(
      rank.completion_percentage ?? 0
    ),
  }))
  .sort(
  (
    a: { rank: string },
    b: { rank: string }
  ) => getRankPriority(a.rank) - getRankPriority(b.rank)
),

    // ========================================================
    // BY COMPANY
    // ========================================================

    byCompany: (
      data.by_company ?? []
    ).map((company: any) => ({
      companyId:
        company.company_id ?? null,

      companyName:
        company.company_name ?? "Unknown",

      assigned:
        Number(
          company.training_assigned ??
          company.assigned ??
          0
        ),

      completed:
        Number(
          company.training_completed ??
          company.completed ??
          0
        ),

      completionPercentage:
        Number(
          company.completion_percentage ?? 0
        ),
    })),
  };
};

// ============================================================
// SHIP DASHBOARD
// ============================================================

export const getShipDashboard = async (
  shipId: number,
  filters: DashboardFilters = {}
): Promise<ShipDashboardResponse> => {
  const response = await api.get(
    `/api/training/dashboard/ships/${shipId}`,
    {
      params: filters,
    }
  );

  const data = response.data.data;

  return {
    scope: {
      companyId:
        data.scope?.company_id ?? null,

      shipId:
        data.scope?.ship_id ??
        Number(shipId),

      allCompanies:
        Boolean(data.scope?.all_companies),
    },

    summary: {
      completionPercentage:
        Number(
          data.summary?.completion_percentage ?? 0
        ),

      activeLearners:
        Number(
          data.summary?.active_seafarers ??
          data.summary?.active_learners ??
          0
        ),

      totalAssigned:
        Number(
          data.summary?.training_assigned ??
          0
        ),

      completed:
        Number(
          data.summary?.training_completed ??
          0
        ),

      inProgress:
        Number(
          data.summary?.training_in_progress ??
          0
        ),

      notStarted:
        Number(
          data.summary?.training_not_started ??
          0
        ),

      pending:
        Number(
          data.summary?.training_pending ??
          0
        ),

      overdue:
        data.summary?.training_overdue ??
        null,
    },

    statusDistribution:
      data.status_distribution ?? [],

    activityTrend:
      data.activity_trend ?? [],

    byRank:
      (data.by_rank ?? []).map((rank: any) => ({
        rank:
          rank.rank ?? "Unknown",

        assigned:
          Number(
            rank.training_assigned ?? 0
          ),

        completed:
          Number(
            rank.training_completed ?? 0
          ),

        inProgress:
          Number(
            rank.training_in_progress ?? 0
          ),

        notStarted:
          Number(
            rank.training_not_started ?? 0
          ),

        completionPercentage:
          Number(
            rank.completion_percentage ?? 0
          ),
      })),
  };
};

// ============================================================
// SEAFARER DASHBOARD
// ============================================================

export const getSeafarerDashboard = async (
  userId: number
): Promise<SeafarerDashboardResponse> => {
  const response = await api.get(
    `/api/training/dashboard/users/${userId}`
  );

  return response.data.data;
};

// ============================================================
// SHIP SEAFARERS
// ============================================================

export const getShipSeafarers = async (
  shipId: number
): Promise<ShipSeafarersResponse> => {
  const response = await api.get(
    `/api/training/dashboard/ships/${shipId}`
  );

  const data = response.data.data;

  return {
    ship: {
      shipId:
        Number(data.ship?.ship_id ?? shipId),

      shipName:
        data.ship?.ship_name ?? "",

      shipType:
        data.ship?.ship_type ?? null,

      companyId:
        data.ship?.company_id ?? null,
    },

    summary: {
      completionPercentage:
        Number(
          data.summary?.completion_percentage ?? 0
        ),

      totalAssigned:
        Number(
          data.summary?.training_assigned ?? 0
        ),

      completed:
        Number(
          data.summary?.training_completed ?? 0
        ),

      inProgress:
        Number(
          data.summary?.training_in_progress ?? 0
        ),

      notStarted:
        Number(
          data.summary?.training_not_started ?? 0
        ),

      pending:
        Number(
          data.summary?.training_pending ?? 0
        ),

      overdue:
        data.summary?.training_overdue ?? null,
    },

    crew: (
      data.crew ?? []
    ).map((person: any) => ({
      userId:
        Number(person.user_id),

      seafarerId:
        person.seafarer_id ?? null,

      fullName:
        person.full_name ?? "",

      rank:
        person.rank ?? "",

      status:
        person.user_status ?? null,

      assigned:
        Number(
          person.training_assigned ?? 0
        ),

      completed:
        Number(
          person.training_completed ?? 0
        ),

      inProgress:
        Number(
          person.training_in_progress ?? 0
        ),

      notStarted:
        Number(
          person.training_not_started ?? 0
        ),

      completionPercentage:
        Number(
          person.completion_percentage ?? 0
        ),
    })),
  };
};

// ============================================================
// SEAFARER TRAINING DETAILS
// ============================================================

export const getSeafarerTrainingDetails = async (
  userId: number
): Promise<SeafarerTrainingDetails> => {
  const response = await api.get(
    `/api/training/dashboard/users/${userId}`
  );

  const data = response.data.data;

  if (!data || !data.seafarer) {
    throw new Error(
      "Invalid seafarer training response"
    );
  }

  return {
    seafarer: {
      userId:
        Number(data.seafarer.user_id),

      seafarerId:
        data.seafarer.seafarer_id ?? null,

      fullName:
        data.seafarer.full_name ?? "",

      rank:
        data.seafarer.rank ?? "",

      status:
        data.seafarer.status ?? null,

      companyId:
        data.seafarer.company_id ?? null,

      companyName:
        data.seafarer.company?.company_name ??
        data.seafarer.company_name ??
        null,

      ship: {
        shipId:
          Number(
            data.seafarer.ship?.ship_id ??
            data.seafarer.ship_id ??
            0
          ),

        shipName:
          data.seafarer.ship?.ship_name ??
          data.seafarer.ship_name ??
          "",

        shipType:
          data.seafarer.ship?.ship_type ??
          data.seafarer.ship_type ??
          null,
      },

      embarkationDate:
        data.seafarer.embarkation_date ??
        null,

      disembarkationDate:
        data.seafarer.disembarkation_date ??
        null,
    },

    summary: {
      coursesAssigned:
        Number(
          data.summary?.courses_assigned ??
          data.summary?.training_assigned ??
          0
        ),

      coursesCompleted:
        Number(
          data.summary?.courses_completed ??
          data.summary?.training_completed ??
          0
        ),

      coursesInProgress:
        Number(
          data.summary?.courses_in_progress ??
          data.summary?.training_in_progress ??
          0
        ),

      coursesNotStarted:
        Number(
          data.summary?.courses_not_started ??
          data.summary?.training_not_started ??
          0
        ),

      coursesPending:
        Number(
          data.summary?.courses_pending ??
          data.summary?.training_pending ??
          0
        ),

      coursesOverdue:
        data.summary?.courses_overdue ??
        data.summary?.training_overdue ??
        null,

      completionPercentage:
        Number(
          data.summary?.completion_percentage ?? 0
        ),
    },

    courses: (
      data.courses ?? []
    ).map((course: any) => ({
      enrollmentId:
        Number(course.enrollment_id),

      courseId:
        Number(course.course_id),

      title:
        course.title ??
        course.course_title ??
        "",

      department:
        course.department ??
        course.course_department ??
        null,

      status:
        course.status ??
        course.enrollment_status ??
        null,

      completionStatus:
        course.completion_status ??
        null,

      enrolledAt:
        course.enrolled_at ??
        null,

      completedAt:
        course.completed_at ??
        null,

      certificateIssued:
        Boolean(
          course.certificate_issued
        ),

      overdue:
        course.overdue ??
        null,
    })),
  };
};