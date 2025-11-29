// src/App.js
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import OutlookLogin from './pages/OutlookLogin';
import OutlookSuccess from './pages/OutlookSuccess';
import OutlookDashboard from './pages/OutlookDashboard';
import OutlookQueue from "./pages/OutlookQueue";
import './index.css';

function App(){
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/outlook-login" element={<OutlookLogin />} />
        <Route path="/outlook-success" element={<OutlookSuccess />} />
        <Route path="/outlook-dashboard" element={<OutlookDashboard />} />
        <Route path="/" element={<Navigate to="/outlook-login" replace />} />
        <Route path="/outlook-dashboard/queue" element={<OutlookQueue />} />
      </Routes>
    </BrowserRouter>
  );
}
export default App;
