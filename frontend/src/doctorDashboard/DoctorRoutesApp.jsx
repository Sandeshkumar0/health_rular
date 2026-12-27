import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { usePatientData } from '../shared/usePatientData';
import { updatePatientProfile } from '../shared/healthStore';
import { getBookedAppointments } from './data/bookedAppointments';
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
  const { data, updateData } = usePatientData();
  const prescriptions = [...data.doctorPrescriptionHistory, ...DOCTOR_ROUTE_PRESCRIPTIONS];
  const appointments = [
    ...getBookedAppointments(data.patientProfiles),
    ...DOCTOR_ROUTE_APPOINTMENTS.map((appointment) => ({
      ...appointment,
      status: data.doctorDemoAppointmentStatuses[appointment.id] || 'pending',
    })),
  ].filter((appointment) => ['pending', 'accepted'].includes(appointment.status));

  const changeStatus = (appointment, status) => {
    updateData((current) => {
      if (!appointment.profileId) {
        return {
          ...current,
          doctorDemoAppointmentStatuses: {
            ...current.doctorDemoAppointmentStatuses,
            [appointment.id]: status,
          },
        };
      }

      return updatePatientProfile(current, appointment.profileId, (profile) => ({
        ...profile,
        appointments: profile.appointments.map((item) =>
          item.id === appointment.id && item.status === 'pending' ? { ...item, status } : item,
        ),
      }));
    });
  };

  const handleAccept = (appointment) => {
    // "Accept appointment" intentionally routes into patient case context to continue
    // the clinical flow (assessment -> prescription generation).
    if (appointment.status === 'pending') changeStatus(appointment, 'accepted');
    navigate(`/doctor/patient/${appointment.id}`);
  };

  const handleSavePrescription = (entry) => {
    // Prepend latest entry so downstream consumers (prescription list/export) always
    // treat the newest clinical decision as primary.
    updateData((current) => ({
      ...current,
      doctorPrescriptionHistory: [entry, ...current.doctorPrescriptionHistory],
    }));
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
            element={<DoctorAppointmentsPage appointments={appointments} onAccept={handleAccept} onReject={(appointment) => changeStatus(appointment, 'rejected')} />}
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
