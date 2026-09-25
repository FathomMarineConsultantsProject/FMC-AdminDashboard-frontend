import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login.tsx';
import Register from './pages/Register.tsx';
import ForgotPassword from './pages/ForgotPassword.tsx';
import Dashboard from './pages/Dashboard.tsx';
import Assessment from './pages/Assessment.tsx';
import Certificates from './pages/Certificates.tsx';
import Meetings from './pages/Meetings.tsx';
import Crew from './pages/Crew.tsx';
import Ships from './pages/Ships.tsx';
import Analytics from './pages/Analytics.tsx';
import Profile from './pages/Profile.tsx';
import AddCompany from './features/ships/AddCompany.tsx';
import ManageShips from './features/ships/ManageShips.tsx';
import EditCompany from './features/ships/EditCompany.tsx';
import AddShip from './features/ships/AddShip.tsx';
import ViewCrewByShip from './features/ships/ViewCrewByShip';
import Chat from './pages/Chat.tsx'
// 1. Import your ProtectedRoute
import ProtectedRoute from './config/ProtectedRoute.tsx';
import CrewLogs from './features/crew/CrewLogs.tsx';
import EditShips from './features/ships/EditShips.tsx';
//Training pages
import Training from './pages/Training.tsx';
import CreateMeeting from './features/training/components/CreateMeeting.tsx';
import CreateTraining from './features/training/components/CreateTraining.tsx';
import EditCourse from './features/training/components/EditCourse.tsx';
import TrainingViewer from './features/training/components/TrainingViewer.tsx';
import IssueCertificate from './features/certificates/IssueCertificate.tsx';
import CreateAssessment from './features/assessments/components/CreateAssessment.tsx';
import EditAssessment from './features/assessments/EditAssessment.tsx';
import StartAssessment from './features/assessments/components/StartAssessment.tsx';
import IncidentReporting from './pages/IncidentReporting.tsx';
import ReportIncident from './features/incident/ReportIncident.tsx';
import CompetencyMatrix from './pages/CompetencyMatrix.tsx';
import IncidentDashboard from './features/incident/component/IncidentDashboard.tsx';
import AIAssistant from './pages/AIAssistant.tsx';
import MeetingCalendar from './features/training/components/MeetingCalendar.tsx';
import ImmersiveTraining from './pages/ImmersiveTraining.tsx';
// Training Dashboard
import TrainingDashboard from './pages/TrainingDashboard.tsx';
import TrainingActivityByShipPage from "@/features/trainingDashboard/pages/TrainingActivityByShipPage";
import TrainingActivityByRankPage from "@/features/trainingDashboard/pages/TrainingActivityByRankPage";
import ShipSeafarersPage from './features/trainingDashboard/pages/ShipSeafarerPage.tsx';
//subscription
import Subscription from './pages/Subscription.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path='/login' element={<Login />} />
        <Route path='/register' element={<Register />} />
        <Route path='/forgot-password' element={<ForgotPassword />} />

        {/* 2. Wrap all authenticated routes with ProtectedRoute */}
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<App />}>
            <Route index element={<Navigate to="/login" replace />} />

            {/* Main routes */}
            <Route path='dashboard' element={<Dashboard />} />
            {/**Training Routes */}
            <Route path='training' element={<Training />} />
            <Route path='training/createMeeting' element={<CreateMeeting />} />
            <Route path='training/createTraining' element={<CreateTraining />} />
            <Route path='training/edit/:id' element={<EditCourse />} />
            <Route path='training/view/:id' element={<TrainingViewer />} />
            <Route path='training/calendar' element={<MeetingCalendar />} />
            <Route path='immersive' element={<ImmersiveTraining />} />

            {/* Training Dashboard Routes */}

            <Route
              path="training-dashboard"
              element={<TrainingDashboard />}
            />

            <Route
              path="/training/dashboard/ships"
              element={<TrainingActivityByShipPage />}
            />
            <Route
              path="/training/dashboard/ranks"
              element={<TrainingActivityByRankPage />}
            />
            <Route
              path="/training/dashboard/ships/:shipId"
              element={<ShipSeafarersPage />}
            />




            <Route path='assessment' element={<Assessment />} />
            <Route path="/assessments/create" element={<CreateAssessment />} />
            <Route path="/assessments/edit/:assessment_id" element={<EditAssessment />} />
            <Route path="/assessments/:assessment_id/take" element={<StartAssessment />} />


            <Route path='certificates' element={<Certificates />} />
            <Route path='certificates/issue' element={<IssueCertificate />} />

            <Route path='meetings' element={<Meetings />} />

            <Route path='incidents' element={<IncidentReporting />} />
            <Route path='incidents/report' element={<ReportIncident />} />
            <Route path='incidents/:id/dashboard' element={<IncidentDashboard />} />

            {/* Management Routes */}
            <Route path='crew' element={<Crew />} />
            <Route path='crew/:id' element={<CrewLogs />} />

            <Route path='ships' element={<Ships />} />
            <Route path='ships/:shipId' element={<EditShips />} />
            <Route path='ships/addCompany' element={<AddCompany />} />
            <Route path='ships/editCompany/:id' element={<EditCompany />} />
            <Route path='ships/manageShip/:companyId' element={<ManageShips />} />
            <Route path='ships/manageShip/:companyId/addShip' element={<AddShip />} />
            <Route path="/ships/:shipId/crew" element={<ViewCrewByShip />} />

            <Route path='analytics' element={<Analytics />} />


            {/*Chat*/}
            <Route path='chat' element={<Chat />} />

            {/* User Routes */}
            <Route path='profile' element={<Profile />} />

            {/**Competancy matrix */}
            <Route path='competency-matrix' element={<CompetencyMatrix />} />
            {/**AI Assistant */}
            <Route path="/ai-assistant" element={<AIAssistant />} />
            {/* 404 not found route */}

            <Route path="/subscription" element={<Subscription />} />
            <Route path="*" element={<div>Page Not Found</div>} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)