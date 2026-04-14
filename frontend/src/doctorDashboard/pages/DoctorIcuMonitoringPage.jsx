import { motion } from 'framer-motion';
import IcuPatientMonitoringSection from '../components/IcuPatientMonitoringSection';

export default function DoctorIcuMonitoringPage() {
  return (
    <motion.div
      className="doctor-route-page"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <IcuPatientMonitoringSection />
    </motion.div>
  );
}
