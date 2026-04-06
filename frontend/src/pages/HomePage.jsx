import { useMemo, useState } from 'react';
import {
  Activity,
  CalendarClock,
  Download,
  HeartPulse,
  Printer,
  Ruler,
  Stethoscope,
  Wind,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePatientPortal } from '../context/PatientPortalContext';

const formatDate = (value) =>
  new Date(value).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

const formatDateTime = (value) =>
  new Date(value).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

function statusClass(status) {
  if (status === 'Normal') return 'status-pill status-pill--ok';
  if (status === 'Low') return 'status-pill status-pill--low';
  return 'status-pill status-pill--high';
}

export default function HomePage() {
  const {
    patientProfile,
    medicalRecords,
    latestVitals,
    latestVitalStatuses,
    upcomingAppointments,
    pastAppointments,
    healthSummary,
    downloadMedicalReport,
    downloadHealthSummary,
  } = usePatientPortal();

  const [selectedRecord, setSelectedRecord] = useState(null);

  const vitalsCards = useMemo(() => {
    if (!latestVitals || !latestVitalStatuses) return [];
    return [
      {
        icon: Ruler,
        label: 'BMI',
        value: latestVitals.bmi,
        unit: '',
        status: latestVitalStatuses.bmi,
      },
      {
        icon: HeartPulse,
        label: 'Heart Rate',
        value: latestVitals.heartRate,
        unit: 'bpm',
        status: latestVitalStatuses.heartRate,
      },
      {
        icon: Activity,
        label: 'Blood Pressure',
        value: `${latestVitals.systolic}/${latestVitals.diastolic}`,
        unit: 'mmHg',
        status: latestVitalStatuses.bloodPressure,
      },
      {
        icon: Wind,
        label: 'SpO2',
        value: latestVitals.spo2,
        unit: '%',
        status: latestVitalStatuses.spo2,
      },
    ];
  }, [latestVitals, latestVitalStatuses]);

  return (
    <div className="patient-page page-container patient-dashboard">
      <section className="patient-grid">
        <div className="patient-main">
          <article className="panel profile-panel">
            <div className="avatar-block">AJ</div>
            <div>
              <h1>{patientProfile.name}</h1>
              <div className="chip-row">
                <span className="meta-chip">Age: {patientProfile.age}</span>
                <span className="meta-chip">Gender: {patientProfile.gender}</span>
                <span className="meta-chip meta-chip--accent">Blood: {patientProfile.bloodGroup}</span>
              </div>
            </div>
            <div className="profile-status">
              <small>Status</small>
              <span className="status-tag">{patientProfile.status}</span>
            </div>
          </article>

          <section className="metric-grid">
            {vitalsCards.map((card) => {
              const Icon = card.icon;
              return (
                <article className="panel metric-card" key={card.label}>
                  <div className="metric-head">
                    <div className="metric-icon">
                      <Icon size={18} />
                    </div>
                    <span className={statusClass(card.status)}>{card.status}</span>
                  </div>
                  <p className="metric-label">{card.label}</p>
                  <p className="metric-value">
                    {card.value}
                    <span>{card.unit}</span>
                  </p>
                </article>
              );
            })}
          </section>

          <section className="section-head">
            <h2>Recent Medical Records</h2>
            <Link to="/medical-records" className="subtle-link">
              Browse Archives
            </Link>
          </section>

          <div className="record-stack">
            {medicalRecords.slice(0, 3).map((record) => (
              <article className="panel record-card" key={record.id}>
                <div className="record-date">
                  {new Date(record.date).toLocaleDateString('en-US', { month: 'short' })}
                  <strong>{new Date(record.date).getDate()}</strong>
                </div>
                <div>
                  <h3>{record.diagnosis}</h3>
                  <p>
                    <strong>Symptoms:</strong> {record.symptoms}
                  </p>
                  <p>
                    <strong>Medicines:</strong> {record.medicines.join(', ')}
                  </p>
                </div>
                <div className="record-actions">
                  <button type="button" className="btn btn--ghost" onClick={() => setSelectedRecord(record)}>
                    View Full Report
                  </button>
                  <button
                    type="button"
                    className="btn btn--outline"
                    onClick={() => downloadMedicalReport(record)}
                  >
                    Download PDF
                  </button>
                </div>
              </article>
            ))}
          </div>

          <article className="panel insights-panel">
            <div className="insights-head">
              <h2>Health Insights Report</h2>
              <div className="action-row">
                <button type="button" className="btn btn--outline" onClick={downloadHealthSummary}>
                  <Download size={16} />
                  Download PDF
                </button>
                <button type="button" className="btn btn--outline" onClick={() => window.print()}>
                  <Printer size={16} />
                  Print Report
                </button>
              </div>
            </div>
            <div className="insight-grid">
              <article>
                <h3>Recent Diagnosis</h3>
                <p>{healthSummary.recentDiagnosis}</p>
              </article>
              <article>
                <h3>Frequent Issues</h3>
                <p>{healthSummary.frequentIssues.join(', ') || 'No recurring patterns yet'}</p>
              </article>
              <article>
                <h3>Vitals Summary</h3>
                <p>{healthSummary.vitalsSummary}</p>
              </article>
            </div>
          </article>
        </div>

        <aside className="patient-side">
          <article className="panel upcoming-card">
            <div className="card-title-row">
              <CalendarClock size={20} />
              <h3>Upcoming Appointments</h3>
            </div>
            <div className="appointment-mini-list">
              {upcomingAppointments.length ? (
                upcomingAppointments.slice(0, 3).map((appointment) => (
                  <article className="appointment-mini" key={appointment.id}>
                    <small>{formatDateTime(appointment.dateTime)}</small>
                    <h4>{appointment.specialization}</h4>
                    <p>{appointment.doctorName}</p>
                  </article>
                ))
              ) : (
                <p className="muted">No upcoming appointments.</p>
              )}
            </div>
            <Link to="/appointments" className="btn btn--full btn--mint">
              Book Appointment
            </Link>
          </article>

          <article className="panel tips-card">
            <h3>Precision Health Tips</h3>
            <div className="tip-item">
              <strong>Hydration Target</strong>
              <p>Keep daily water intake around 2.5L based on your recent BMI trend.</p>
            </div>
            <div className="tip-item">
              <strong>Sleep Consistency</strong>
              <p>Try to sleep before 11 PM to improve recovery and resting heart rate.</p>
            </div>
            <div className="tip-item">
              <strong>Mobility</strong>
              <p>15-minute daily stretching can help maintain blood pressure stability.</p>
            </div>
          </article>

          <article className="panel past-summary-card">
            <div className="card-title-row">
              <Stethoscope size={18} />
              <h3>Past Visits</h3>
            </div>
            {pastAppointments.length ? (
              <ul>
                {pastAppointments.slice(0, 3).map((appointment) => (
                  <li key={appointment.id}>
                    <span>{appointment.specialization}</span>
                    <small>{formatDate(appointment.dateTime)}</small>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted">No past appointments yet.</p>
            )}
          </article>
        </aside>
      </section>

      {selectedRecord ? (
        <div className="report-modal" role="dialog" aria-modal="true" aria-label="Medical report details">
          <div className="report-modal__body">
            <h3>{selectedRecord.diagnosis}</h3>
            <p>
              <strong>Date:</strong> {formatDate(selectedRecord.date)}
            </p>
            <p>
              <strong>Symptoms:</strong> {selectedRecord.symptoms}
            </p>
            <p>
              <strong>Prescribed Medicines:</strong> {selectedRecord.medicines.join(', ')}
            </p>
            <p>
              <strong>Clinical Summary:</strong> {selectedRecord.summary}
            </p>
            <div className="action-row">
              <button type="button" className="btn btn--outline" onClick={() => downloadMedicalReport(selectedRecord)}>
                <Download size={16} />
                Download PDF
              </button>
              <button type="button" className="btn" onClick={() => setSelectedRecord(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
