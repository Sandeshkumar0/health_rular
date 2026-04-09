import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import AdminDashboardApp from './adminDashboard/AdminDashboardApp';
import DoctorRoutesApp from './doctorDashboard/DoctorRoutesApp';
import PatientDashboardApp from './patientDashboard/PatientDashboardApp';
import PharmacyDashboardApp from './pharmacyDashboard/PharmacyDashboardApp';
import PortalLoginPage from './pages/PortalLoginPage';
import RegistrationPage from './pages/RegistrationPage';

const ROLE_KEY = 'mesys_active_role';

function PatientEntry() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem(ROLE_KEY);
    navigate('/');
  };

  return <PatientDashboardApp onLogout={handleLogout} />;
}

function DoctorEntry() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem(ROLE_KEY);
    navigate('/');
  };

  return <DoctorRoutesApp onLogout={handleLogout} />;
}

function PharmacyEntry() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem(ROLE_KEY);
    navigate('/');
  };

  return <PharmacyDashboardApp onLogout={handleLogout} />;
}

function AdminEntry() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem(ROLE_KEY);
    navigate('/');
  };

  return <AdminDashboardApp onLogout={handleLogout} />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PortalLoginPage />} />
        <Route path="/patient" element={<PatientEntry />} />
        <Route path="/doctor/*" element={<DoctorEntry />} />
        <Route path="/pharmacy" element={<PharmacyEntry />} />
        <Route path="/admin" element={<AdminEntry />} />
        <Route path="/register" element={<RegistrationPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
