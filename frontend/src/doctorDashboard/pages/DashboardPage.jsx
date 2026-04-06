import { AlertCircle, Clock, CheckCircle, Heart } from 'lucide-react';

export default function DoctorDashboard({ appointments, onAccept }) {
  // Filter today's appointments and severe cases
  const pending = appointments.filter((x) => x.status === 'pending');
  const accepted = appointments.filter((x) => x.status === 'accepted');
  const completed = appointments.filter((x) => x.status === 'completed');
  const severe = pending.filter((x) => (x.chatbotSeverity || '').toLowerCase() === 'severe');

  // Today's appointments (first 5)
  const todayAppointments = pending.slice(0, 5);

  return (
    <div className="doctor-dashboard-premier">
      {/* KPI Cards */}
      <section className="doctor-kpi-section">
        <article className="doctor-kpi-card">
          <div className="kpi-icon pending">
            <Clock size={24} />
          </div>
          <div className="kpi-content">
            <div className="kpi-label">Pending</div>
            <div className="kpi-value">{pending.length}</div>
            <div className="kpi-sub">Awaiting acceptance</div>
          </div>
        </article>

        <article className="doctor-kpi-card">
          <div className="kpi-icon accepted">
            <CheckCircle size={24} />
          </div>
          <div className="kpi-content">
            <div className="kpi-label">Accepted</div>
            <div className="kpi-value">{accepted.length}</div>
            <div className="kpi-sub">Ready now</div>
          </div>
        </article>

        <article className="doctor-kpi-card">
          <div className="kpi-icon completed">
            <CheckCircle size={24} />
          </div>
          <div className="kpi-content">
            <div className="kpi-label">Completed</div>
            <div className="kpi-value">{completed.length}</div>
            <div className="kpi-sub">Closed cases</div>
          </div>
        </article>

        <article className="doctor-kpi-card danger">
          <div className="kpi-icon critical">
            <AlertCircle size={24} />
          </div>
          <div className="kpi-content">
            <div className="kpi-label">Critical Alerts</div>
            <div className="kpi-value">{severe.length}</div>
            <div className="kpi-sub">Immediate review</div>
          </div>
        </article>
      </section>

      {/* Today's Appointments Section */}
      <section className="doctor-dashboard-section">
        <div className="section-header">
          <h3>Today's Appointments</h3>
          <span className="section-badge">{todayAppointments.length} appointments</span>
        </div>

        {todayAppointments.length ? (
          <div className="appointments-list">
            {todayAppointments.map((appt) => (
              <article key={appt.id} className="appointment-card-dashboard">
                <div className="appointment-card-left">
                  <div className="appointment-avatar">{appt.patientName.split(' ').map((n) => n[0]).join('')}</div>
                  <div className="appointment-info">
                    <div className="appointment-name">{appt.patientName}</div>
                    <div className="appointment-problem">{appt.reason}</div>
                    <div className="appointment-meta">{appt.age}y · {appt.gender}</div>
                  </div>
                </div>

                <div className="appointment-card-center">
                  <div className="appointment-time">
                    <Clock size={16} />
                    {appt.time}
                  </div>
                  <div className="appointment-severity">
                    <span className={`severity-badge sev-${(appt.chatbotSeverity || 'mild').toLowerCase()}`}>
                      {appt.chatbotSeverity || 'Regular'}
                    </span>
                  </div>
                </div>

                <div className="appointment-card-right">
                  <button className="btn btn-accent" onClick={() => onAccept?.(appt)}>
                    View & Accept
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-text">No appointments scheduled for today</div>
          </div>
        )}
      </section>

      {/* Severe Cases Section */}
      {severe.length > 0 && (
        <section className="doctor-dashboard-section danger-section">
          <div className="section-header">
            <h3>
              <AlertCircle size={18} style={{ marginRight: 8, color: '#e24b4a' }} />
              Severe Cases - Immediate Attention
            </h3>
            <span className="section-badge critical">{severe.length}</span>
          </div>

          <div className="severe-list">
            {severe.map((appt) => (
              <article key={appt.id} className="severe-card">
                <div className="severe-indicator" />
                <div className="severe-content">
                  <div className="severe-name">{appt.patientName}</div>
                  <div className="severe-problem">{appt.reason}</div>
                  <div className="severe-note">Flagged as severe by AI assessment</div>
                </div>
                <button className="btn btn-danger btn-sm" onClick={() => onAccept?.(appt)}>
                  Review Now
                </button>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Quick Stats */}
      <section className="doctor-dashboard-section">
        <div className="section-header">
          <h3>Summary</h3>
        </div>
        <div className="stats-grid">
          <div className="stat-item">
            <Heart size={20} style={{ color: '#e24b4a' }} />
            <div>
              <div className="stat-label">High Priority Cases</div>
              <div className="stat-value">{severe.length}</div>
            </div>
          </div>
          <div className="stat-item">
            <Clock size={20} style={{ color: '#ba7517' }} />
            <div>
              <div className="stat-label">Waiting for Acceptance</div>
              <div className="stat-value">{pending.length}</div>
            </div>
          </div>
          <div className="stat-item">
            <CheckCircle size={20} style={{ color: '#639922' }} />
            <div>
              <div className="stat-label">Total Completed Today</div>
              <div className="stat-value">{completed.length}</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
