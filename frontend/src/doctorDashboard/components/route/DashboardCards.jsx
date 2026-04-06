export default function DashboardCards({ stats }) {
  return (
    <section className="doctor-cards-grid">
      <article className="doctor-stat-card">
        <div className="doctor-stat-card__label">Appointments Today</div>
        <div className="doctor-stat-card__value">{stats.totalAppointmentsToday}</div>
      </article>
      <article className="doctor-stat-card">
        <div className="doctor-stat-card__label">Pending Requests</div>
        <div className="doctor-stat-card__value">{stats.pendingRequests}</div>
      </article>
      <article className="doctor-stat-card">
        <div className="doctor-stat-card__label">Completed Consultations</div>
        <div className="doctor-stat-card__value">{stats.completedConsultations}</div>
      </article>
    </section>
  );
}
