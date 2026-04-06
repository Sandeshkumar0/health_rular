import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import DoctorRouteTopbar from './components/route/DoctorRouteTopbar';
import DoctorOverviewPage from './pages/DoctorOverviewPage';
import DoctorAppointmentsPage from './pages/DoctorAppointmentsPage';
import DoctorPatientPage from './pages/DoctorPatientPage';
import DoctorPrescriptionsPage from './pages/DoctorPrescriptionsPage';
import {
  DOCTOR_ROUTE_APPOINTMENTS,
  DOCTOR_ROUTE_PRESCRIPTIONS,
  DOCTOR_ROUTE_STATS,
} from './data/doctorRouteData';
import './doctorDashboard.css';

export default function DoctorRoutesApp({ onLogout }) {
  const navigate = useNavigate();
  const [prescriptions, setPrescriptions] = useState(DOCTOR_ROUTE_PRESCRIPTIONS);

  const handleAccept = (appointment) => {
    navigate(`/doctor/patient/${appointment.id}`);
  };

  const handleSavePrescription = (entry) => {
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
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<DoctorOverviewPage stats={DOCTOR_ROUTE_STATS} />} />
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
