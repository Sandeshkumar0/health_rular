import { motion as Motion } from 'framer-motion';
import AppointmentList from '../components/route/AppointmentList';

export default function DoctorAppointmentsPage({ appointments, onAccept, onReject }) {

  return (
    <Motion.div className="doctor-route-page" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
      <div className="doctor-route-header">
        <h2>Appointments</h2>
        <p>Accept or reject new patient requests.</p>
      </div>
      <AppointmentList appointments={appointments} onAccept={onAccept} onReject={onReject} />
    </Motion.div>
  );
}
