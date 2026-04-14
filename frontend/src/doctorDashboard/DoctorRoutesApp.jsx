import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import DoctorRouteTopbar from './components/route/DoctorRouteTopbar';
import DoctorOverviewPage from './pages/DoctorOverviewPage';
import DoctorAppointmentsPage from './pages/DoctorAppointmentsPage';
import DoctorIcuMonitoringPage from './pages/DoctorIcuMonitoringPage';
import DoctorPatientPage from './pages/DoctorPatientPage';
import DoctorPrescriptionsPage from './pages/DoctorPrescriptionsPage';
import {
  DOCTOR_ROUTE_APPOINTMENTS,
  DOCTOR_ROUTE_PRESCRIPTIONS,
  DOCTOR_ROUTE_STATS,
} from './data/doctorRouteData';
import './doctorDashboard.css';

export default function DoctorRoutesApp({ onLogout }) {
  // Doctor route shell owns workflow-local state that is shared between doctor pages.
  // Prescription entries saved from patient/consultation views are surfaced in history.
  const navigate = useNavigate();
  const [prescriptions, setPrescriptions] = useState(DOCTOR_ROUTE_PRESCRIPTIONS);

  const handleAccept = (appointment) => {
    // "Accept appointment" intentionally routes into patient case context to continue
    // the clinical flow (assessment -> prescription generation).
    navigate(`/doctor/patient/${appointment.id}`);
  };

  const handleSavePrescription = (entry) => {
    // Prepend latest entry so downstream consumers (prescription list/export) always
    // treat the newest clinical decision as primary.
    setPrescriptions((prev) => [
      { id: `p-${Date.now()}`, ...entry },
      ...prev,
    ]);
  };

  return (
    <div className="doctor-route-shell">
      <DoctorRouteTopbar onLogout={onLogout} />
      <main className="doctor-route-main">
        <Routes>
          {/* Route map models the core doctor journey:
              dashboard -> appointments -> patient case -> prescriptions */}
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<DoctorOverviewPage stats={DOCTOR_ROUTE_STATS} />} />
          <Route path="icu-monitoring" element={<DoctorIcuMonitoringPage />} />
          <Route
            path="appointments"
            element={<DoctorAppointmentsPage initialAppointments={DOCTOR_ROUTE_APPOINTMENTS} onAccept={handleAccept} />}
          />
          <Route path="patient/:id" element={<DoctorPatientPage onSavePrescription={handleSavePrescription} />} />
          <Route path="consultation/:id" element={<DoctorPatientPage defaultTab="Consultation" onSavePrescription={handleSavePrescription} />} />
          <Route
            path="prescriptions"
            element={<DoctorPrescriptionsPage prescriptions={prescriptions} />}
          />
          <Route path="*" element={<Navigate to="dashboard" replace />} />
        </Routes>
      </main>
    </div>
  );
}
