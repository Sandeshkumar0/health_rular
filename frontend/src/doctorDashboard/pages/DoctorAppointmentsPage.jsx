import { useState } from 'react';
import { motion } from 'framer-motion';
import AppointmentList from '../components/route/AppointmentList';

export default function DoctorAppointmentsPage({ initialAppointments, onAccept }) {
  const [appointments, setAppointments] = useState(initialAppointments);
  const [loadingId, setLoadingId] = useState('');
  const [toast, setToast] = useState('');

  const handleReject = (id) => {
    setAppointments((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAccept = (appointment) => {
    setLoadingId(appointment.id);
    setToast('Appointment Accepted');
    setTimeout(() => setToast(''), 2000);
    setTimeout(() => {
      onAccept(appointment);
      setLoadingId('');
    }, 500);
  };

  return (
    <motion.div className="doctor-route-page" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
      <div className="doctor-route-header">
        <h2>Appointments</h2>
        <p>Accept or reject new patient requests.</p>
      </div>
      <AppointmentList appointments={appointments} onAccept={handleAccept} onReject={handleReject} loadingId={loadingId} />
      {toast && <div className="doctor-toast">{toast}</div>}
    </motion.div>
  );
}
