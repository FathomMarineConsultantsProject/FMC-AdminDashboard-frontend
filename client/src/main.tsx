import { StrictMode } from "react";

import { createRoot } from "react-dom/client";

import "./index.css";
import api from "./config/axios.tsx"
import App from "./App.tsx";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate,
  useParams,
} from "react-router-dom";

import Login from "./pages/Login.tsx";

import Register from "./pages/Register.tsx";

import ForgotPassword from "./pages/ForgotPassword.tsx";
import NewUsersLast7Days from "./features/dashboardMain/NewUsersLast7Days.tsx";
import SeaMilesEngagement from "./components/layout/SeaMilesEngagement.tsx";
import Dashboard from "./pages/Dashboard.tsx";

import Assessment from "./pages/Assessment.tsx";

import Certificates from "./pages/Certificates.tsx";

import Meetings from "./pages/Meetings.tsx";

import Crew from "./pages/Crew.tsx";

import Ships from "./pages/Ships.tsx";

import Analytics from "./pages/Analytics.tsx";

import Profile from "./pages/Profile.tsx";

import AddCompany from "./features/ships/AddCompany.tsx";

import ManageShips from "./features/ships/ManageShips.tsx";

import EditCompany from "./features/ships/EditCompany.tsx";

import AddShip from "./features/ships/AddShip.tsx";

import ViewCrewByShip from "./features/ships/ViewCrewByShip";

import Chat from "./pages/Chat.tsx";

// Protected Route
import ProtectedRoute from "./config/ProtectedRoute.tsx";

import CrewLogs from "./features/crew/CrewLogs.tsx";

import EditShips from "./features/ships/EditShips.tsx";

// Training pages
import Training from "./pages/Training.tsx";

import CreateMeeting from "./features/training/components/CreateMeeting.tsx";

import CreateTraining from "./features/training/components/CreateTraining.tsx";

import EditCourse from "./features/training/components/EditCourse.tsx";

import TrainingViewer from "./features/training/components/TrainingViewer.tsx";

import IssueCertificate from "./features/certificates/IssueCertificate.tsx";

import CreateAssessment from "./features/assessments/components/CreateAssessment.tsx";

import EditAssessment from "./features/assessments/EditAssessment.tsx";

import StartAssessment from "./features/assessments/components/StartAssessment.tsx";

import IncidentReporting from "./pages/IncidentReporting.tsx";
import IncidentDetails from "./features/incident/component/IncidentDetails.tsx";
//import ReportIncident from "./features/incident/ReportIncident.tsx";
import EditIncident from "./features/incident/EditIncident.tsx"
import CompetencyMatrix from "./pages/CompetencyMatrix.tsx";

import IncidentReportDashboard from "./features/incident/component/form/dashboard/IncidentReportDashboard.tsx";
import SingleAnalytics from "./features/incident/component/form/components/SingleAnalytics";
import AIAssistant from "./pages/AIAssistant.tsx";

import MeetingCalendar from "./features/training/components/MeetingCalendar.tsx";

import ImmersiveTraining from "./pages/ImmersiveTraining.tsx";

// Training Dashboard
import TrainingDashboard from "./pages/TrainingDashboard.tsx";

import TrainingActivityByShipPage from "@/features/trainingDashboard/pages/TrainingActivityByShipPage";

import TrainingActivityByRankPage from "@/features/trainingDashboard/pages/TrainingActivityByRankPage";
import AssessmentActivityByShipPage from "@/features/trainingDashboard/pages/AssessmentActivityByShipPage";
import ShipAssessmentSeafarersPage from "@/features/trainingDashboard/pages/ShipAssessmentSeafarersPage";
import AssessmentActivityByRankPage from "@/features/trainingDashboard/pages/AssessmentActivityByRankPage";
import ShipSeafarersPage from "./features/trainingDashboard/pages/ShipSeafarerPage.tsx";

// Subscription
import SubscriptionGuard from "./features/subscription/SubscriptionGuard.tsx";

import SubscriptionManagement from "./pages/SubscriptionManagement.tsx";

import Disclaimer from "./pages/Disclaimer.tsx";
import DisclaimerGate from "./pages/DisclaimerGate.tsx";
import IncidentWizard from "./features/incident/component/form/IncidentWizard.tsx";
import MyScormTrainings from
  "./features/scorm/learner/MyScormTrainings";

import OnlineScormPlayer from
  "./features/scorm/learner/OnlineScormPlayer";

import ScormReviewPlayer from
  "./features/scorm/learner/ScormReviewPlayer";
import CreateEModule from "./features/scorm/builder/CreateEModule";
import EModuleCoursePage
  from "@/features/scorm/learner/EModuleCoursePage";
import EditEModule from
  "./features/scorm/builder/EditEModule";
// =====================================================
// E-MODULE ROUTE COMPONENTS
// =====================================================

function EModulePage() {
  const navigate = useNavigate();

  return (
    <MyScormTrainings
      api={api}
      onStartTraining={(assignmentId) =>
        navigate(
          `/training/e-modules/learn/${assignmentId}`
        )
      }
      onReviewTraining={(assignmentId, attemptId) =>
        navigate(
          `/training/e-modules/review/${assignmentId}/${attemptId}`
        )
      }
    />
  );
}

function EModulePlayerPage() {
  const { assignmentId } = useParams();
  const navigate = useNavigate();

  if (!assignmentId) {
    return (
      <Navigate
        to="/training?tab=e-modules"
        replace
      />
    );
  }

  return (
    <OnlineScormPlayer
      api={api}
      assignmentId={assignmentId}
      onExit={() =>
        navigate("/training?tab=e-modules", {
          replace: true
        })
      }
    />
  );
}

function EModuleReviewPage() {
  const { assignmentId, attemptId } = useParams();
  const navigate = useNavigate();

  if (!assignmentId || !attemptId) {
    return (
      <Navigate
        to="/training/e-modules"
        replace
      />
    );
  }

  return (
    <ScormReviewPlayer
      api={api}
      assignmentId={assignmentId}
      attemptId={attemptId}
      onExit={() =>
        navigate("/training/e-modules")
      }
    />
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>

        {/* =====================================================
                    PUBLIC ROUTES
                ===================================================== */}

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

        <Route
          path="/forgot-password"
          element={<ForgotPassword />}
        />

        {/* =====================================================
                    AUTHENTICATED ROUTES
                ===================================================== */}

        <Route element={<ProtectedRoute />}>

          <Route
            path="/disclaimer"
            element={<Disclaimer />}
          />

          <Route element={<DisclaimerGate />}>
            <Route
              path="/"
              element={<App />}
            >

              <Route
                index
                element={
                  <Navigate
                    to="/login"
                    replace
                  />
                }
              />

              {/* =================================================
                            MAIN ROUTES
                        ================================================= */}
              
              <Route
                path="dashboard"
                element={<Dashboard />}
              />
              <Route
                path="users/recent"
                element={<NewUsersLast7Days />}
              />
              {/* =================================================
                            TRAINING ROUTES
                        ================================================= */}

              <Route
                path="training"
                element={
                  <SubscriptionGuard>
                    <Training />
                  </SubscriptionGuard>
                }
              />

              <Route
                path="training/createMeeting"
                element={
                  <SubscriptionGuard>
                    <CreateMeeting />
                  </SubscriptionGuard>
                }
              />

              <Route
                path="training/createTraining"
                element={
                  <SubscriptionGuard>
                    <CreateTraining />
                  </SubscriptionGuard>
                }
              />

              <Route
                path="training/edit/:id"
                element={
                  <SubscriptionGuard>
                    <EditCourse />
                  </SubscriptionGuard>
                }
              />

              <Route
                path="training/view/:id"
                element={
                  <SubscriptionGuard>
                    <TrainingViewer />
                  </SubscriptionGuard>
                }
              />

              <Route
                path="training/calendar"
                element={
                  <SubscriptionGuard>
                    <MeetingCalendar />
                  </SubscriptionGuard>
                }
              />

              <Route
                path="immersive"
                element={<ImmersiveTraining />}
              />

              {/* =================================================
                            TRAINING DASHBOARD
                            SUBSCRIPTION PROTECTED
                        ================================================= */}

              <Route
                path="training-dashboard"
                element={
                  <SubscriptionGuard>
                    <TrainingDashboard />
                  </SubscriptionGuard>
                }
              />

              <Route
                path="training/dashboard/ships"
                element={
                  <SubscriptionGuard>
                    <TrainingActivityByShipPage />
                  </SubscriptionGuard>
                }
              />

              <Route
                path="training/dashboard/ranks"
                element={
                  <SubscriptionGuard>
                    <TrainingActivityByRankPage />
                  </SubscriptionGuard>
                }
              />

              <Route
                path="assessments/dashboard/ships"
                element={
                  <SubscriptionGuard>
                    <AssessmentActivityByShipPage />
                  </SubscriptionGuard>
                }
              />
              <Route
                path="assessments/report/ships/:shipId"
                element={
                  <SubscriptionGuard>
                    <ShipAssessmentSeafarersPage />
                  </SubscriptionGuard>
                }
              />

              <Route
                path="assessments/report/ranks"
                element={
                  <SubscriptionGuard>
                    <AssessmentActivityByRankPage />
                  </SubscriptionGuard>
                }
              />

              <Route
                path="assessments/dashboard/ranks"
                element={
                  <SubscriptionGuard>
                    <AssessmentActivityByRankPage />
                  </SubscriptionGuard>
                }
              />

              <Route
                path="training/dashboard/ships/:shipId"
                element={
                  <SubscriptionGuard>
                    <ShipSeafarersPage />
                  </SubscriptionGuard>
                }
              />

              {/* =================================================
                            ASSESSMENT
                        ================================================= */}

              <Route
                path="assessment"
                element={
                  <SubscriptionGuard>
                    <Assessment />
                  </SubscriptionGuard>
                }
              />

              <Route
                path="assessments/create"
                element={
                  <SubscriptionGuard>
                    <CreateAssessment />
                  </SubscriptionGuard>
                }
              />

              <Route
                path="assessments/edit/:assessment_id"
                element={
                  <SubscriptionGuard>
                    <EditAssessment />
                  </SubscriptionGuard>
                }
              />

              <Route
                path="assessments/:assessment_id/take"
                element={
                  <SubscriptionGuard>
                    <StartAssessment />
                  </SubscriptionGuard>
                }
              />

              {/* =================================================
                            CERTIFICATES
                        ================================================= */}

              <Route
                path="certificates"
                element={
                  <SubscriptionGuard>
                    <Certificates />
                  </SubscriptionGuard>
                }
              />

              <Route
                path="certificates/issue"
                element={
                  <SubscriptionGuard>
                    <IssueCertificate />
                  </SubscriptionGuard>
                }
              />

              {/* =================================================
                            MEETINGS
                        ================================================= */}

              <Route
                path="meetings"
                element={<Meetings />}
              />

              {/* =================================================
                            INCIDENTS
                        ================================================= */}

              <Route
                path="incidents"
                element={<IncidentReporting />}
              />

              <Route
                path="incidents/report"
                element={<IncidentWizard />}
              />

              <Route
                path="incidents/:id/dashboard"
                element={<IncidentReportDashboard />}
              />

              <Route
                path="/incidents/:id/edit"
                element={<EditIncident />}
              />
              <Route
                path="incidents/:id/analytics"
                element={<SingleAnalytics />}
              />
              <Route path="incidents/:id" element={<IncidentDetails />} />
              {/* =================================================
                            MANAGEMENT ROUTES
                        ================================================= */}

              <Route
                path="crew"
                element={<Crew />}
              />

              <Route
                path="crew/:id"
                element={<CrewLogs />}
              />

              <Route
                path="ships"
                element={<Ships />}
              />

              <Route
                path="ships/:shipId"
                element={<EditShips />}
              />

              <Route
                path="ships/addCompany"
                element={<AddCompany />}
              />

              <Route
                path="ships/editCompany/:id"
                element={<EditCompany />}
              />

              <Route
                path="ships/manageShip/:companyId"
                element={<ManageShips />}
              />

              <Route
                path="ships/manageShip/:companyId/addShip"
                element={<AddShip />}
              />

              <Route
                path="ships/:shipId/crew"
                element={<ViewCrewByShip />}
              />

              {/* =================================================
                            ANALYTICS
                            SUBSCRIPTION PROTECTED
                        ================================================= */}

              <Route
                path="analytics"
                element={
                  <SubscriptionGuard>
                    <Analytics />
                  </SubscriptionGuard>
                }
              />

              {/* =================================================
                            CHAT
                        ================================================= */}

              <Route
                path="chat"
                element={<Chat />}
              />

              {/* =================================================
                            PROFILE
                        ================================================= */}

              <Route
                path="profile"
                element={<Profile />}
              />

              {/* =================================================
                            COMPETENCY MATRIX
                            SUBSCRIPTION PROTECTED
                        ================================================= */}

              <Route
                path="competency-matrix"
                element={
                  <SubscriptionGuard>
                    <CompetencyMatrix />
                  </SubscriptionGuard>
                }
              />

              {/* =================================================
                            AI ASSISTANT
                            SUBSCRIPTION PROTECTED
                        ================================================= */}

              <Route
                path="ai-assistant"
                element={
                  <SubscriptionGuard>
                    <AIAssistant />
                  </SubscriptionGuard>
                }
              />

              {/* =================================================
              SCORM E-MODULE ROUTES
    ================================================= */}

              <Route
                path="training/e-modules"
                element={
                  <SubscriptionGuard>
                    <EModulePage />
                  </SubscriptionGuard>
                }
              />

              <Route
                path="training/e-modules/learn/:assignmentId"
                element={
                  <SubscriptionGuard>
                    <EModulePlayerPage />
                  </SubscriptionGuard>
                }
              />

              <Route
                path="training/e-modules/review/:assignmentId/:attemptId"
                element={
                  <SubscriptionGuard>
                    <EModuleReviewPage />
                  </SubscriptionGuard>
                }
              />
              <Route
                path="training/e-modules/create"
                element={
                  <SubscriptionGuard>
                    <CreateEModule />
                  </SubscriptionGuard>
                }
              />
              <Route
                path="/training/e-modules/:courseId"
                element={<EModuleCoursePage />}
              />
              {/* Edit E-Module */}

              <Route
                path="training/e-modules/:courseId/edit"
                element={
                  <SubscriptionGuard>
                    <EditEModule />
                  </SubscriptionGuard>
                }
              />

              {/* =================================================
                            SUBSCRIPTION MANAGEMENT
                        ================================================= */}

              <Route
                path="subscription-management"
                element={<SubscriptionManagement />}
              />
              <Route
                path="/seamiles"
                element={<SeaMilesEngagement />}
            />
              {/* =================================================
                            404
                        ================================================= */}

              <Route
                path="*"
                element={
                  <div>
                    Page Not Found
                  </div>
                }
              />
            </Route>
          </Route>

        </Route>

      </Routes>
    </BrowserRouter>
  </StrictMode>
);