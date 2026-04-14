import { useState } from 'react';
import Chatbot from './components/chatbot/Chatbot';
import PatientSymptomIcuSection from './components/clinical/PatientSymptomIcuSection';
import RuralAssistTools from './components/common/RuralAssistTools';
import Navbar from './components/layout/Navbar';
import AppointmentsPage from './pages/AppointmentsPage';
import DashboardPage from './pages/DashboardPage';
import PharmaciesPage from './pages/PharmaciesPage';
import RecordsPage from './pages/RecordsPage';
import ReportsPage from './pages/ReportsPage';
import VitalsPage from './pages/VitalsPage';
import './patientDashboard.css';
import './patientEnhancements.css';

export default function PatientDashboardApp({ onLogout }) {
  const [page, setPage] = useState('dashboard');
  const [chatOpen, setChatOpen] = useState(false);

  const pages = {
    dashboard: <DashboardPage setActive={setPage} />,
    'clinical-monitor': <PatientSymptomIcuSection />,
    pharmacies: <PharmaciesPage />,
    records: <RecordsPage />,
    vitals: <VitalsPage />,
    appointments: <AppointmentsPage />,
    reports: <ReportsPage />,
  };

  return (
    <div className="patient-route-shell">
      <Navbar active={page} setActive={setPage} onLogout={onLogout} />
      <main className="patient-route-main">
        <div className="app-layout">{pages[page]}</div>
      </main>
      <RuralAssistTools />
      <Chatbot open={chatOpen} setOpen={setChatOpen} />
    </div>
  );
}
