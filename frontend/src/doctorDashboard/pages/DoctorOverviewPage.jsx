import { motion as Motion } from 'framer-motion';
import DashboardCards from '../components/route/DashboardCards';

export default function DoctorOverviewPage({ stats }) {
  return (
    <Motion.div className="doctor-route-page" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
      <div className="doctor-route-header">
        <h2>Doctor Dashboard</h2>
        <p>Quick overview of today&apos;s activity.</p>
      </div>

      <DashboardCards stats={stats} />

      <section className="doctor-alert-card">
        <div className="doctor-alert-card__title">Alerts</div>
        <div className="doctor-alert-card__text">{stats.alerts}</div>
      </section>
    </Motion.div>
  );
}
