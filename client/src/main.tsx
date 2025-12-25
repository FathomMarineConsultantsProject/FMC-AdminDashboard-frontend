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

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        {/*public route with no sidebar and header*/}
        <Route path='/login' element={<Login/>}/>
        <Route path='/register' element={<Register/>}/>
        <Route path='/forgot-password' element={<ForgotPassword/>}/>
        
        {/*Protected Routes*/}
        <Route path="/" element={<App />}>
          <Route index element={<Navigate to="/dashboard" replace/>} />

          {/*Main routes*/}
          <Route path='dashboard' element={<Dashboard/>}/>
          <Route path='assessment' element={<Assessment/>}/>
          <Route path='certificates' element={<Certificates/>}/>
          <Route path='meetings' element={<Meetings/>}/>

          {/*Management Routes*/}
          <Route path='crew' element={<Crew/>}/>
          <Route path='ships' element={<Ships/>}/>
          <Route path='ships/addCompany' element={<AddCompany/>}/>


          <Route path='ships/editCompany/:id' element={<EditCompany/>}/>

          <Route path='ships/manageShip' element={<ManageShips/>}/>
          <Route path='ships/manageShip/addShip' element={<AddShip/>}/>

          
          <Route path='analytics' element={<Analytics/>}/>

          {/*User Routes*/}
          <Route path='profile' element={<Profile/>}/>

          {/* 404 not found route */}
          <Route path="*" element={<div>Page Not Found</div>} />
        </Route>
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
