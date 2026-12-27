import { useContext, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import AdminDashboardApp from './adminDashboard/AdminDashboardApp';
import AmbulanceDashboard from './components/views/AmbulanceDashboard';
import { AppContext, AppProvider } from './context/AppContext';
import DoctorRoutesApp from './doctorDashboard/DoctorRoutesApp';
import PatientDashboardApp from './patientDashboard/PatientDashboardApp';
import PharmacyDashboardApp from './pharmacyDashboard/PharmacyDashboardApp';
import PortalLoginPage from './pages/PortalLoginPage';
import RegistrationPage from './pages/RegistrationPage';
import { updateHealthData } from './shared/healthStore';
import { PATIENT_LOGIN_STORAGE_KEY } from './shared/demoPatientSession';

const ROLE_KEY = 'mesys_active_role';

function PatientEntry() {
  const navigate = useNavigate();

  useEffect(() => {
    const savedPatientProfileId = localStorage.getItem(PATIENT_LOGIN_STORAGE_KEY);
    if (!savedPatientProfileId) return;

    updateHealthData((current) => ({
      ...current,
      activePatientProfileId: savedPatientProfileId,
    }));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem(ROLE_KEY);
    localStorage.removeItem(PATIENT_LOGIN_STORAGE_KEY);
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

function AmbulanceEntryContent({ onLogout }) {
  const { ambulances, currentUser, setCurrentUser } = useContext(AppContext);

  useEffect(() => {
    if (!currentUser && ambulances?.length) {
      setCurrentUser(ambulances[0]);
    }
  }, [ambulances, currentUser, setCurrentUser]);

  return <AmbulanceDashboard onLogout={onLogout} />;
}

function AmbulanceEntry() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem(ROLE_KEY);
    navigate('/');
  };

  return (
    <AppProvider>
      <AmbulanceEntryContent onLogout={handleLogout} />
    </AppProvider>
  );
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
        <Route path="/ambulance" element={<AmbulanceEntry />} />
        <Route path="/register" element={<RegistrationPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
