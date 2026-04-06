import { useMemo, useState } from 'react';
import { Video, Mic, FileText, Activity, Pill, FileUp } from 'lucide-react';
import QuickPrescriptionModal from './QuickPrescriptionModal';

function VitalCard({ label, value, unit, status, tone }) {
  return (
    <div className={`doctor-vital-card ${tone}`}>
      <div className="doctor-vital-card__label">{label}</div>
      <div className="doctor-vital-card__value">{value}</div>
      <div className="doctor-vital-card__unit">{unit}</div>
      <div className="doctor-vital-card__status">{status}</div>
    </div>
  );
}

function statusTone(label, value) {
  const number = Number(value);
  if (label === 'Blood Pressure') {
    const [s, d] = String(value).split('/').map((entry) => Number(entry));
    if (s >= 140 || d >= 90) return ['danger', 'High BP'];
    if (s >= 130 || d >= 85) return ['warning', 'Elevated'];
    return ['normal', 'Normal'];
  }
  if (label === 'SpO2') {
    if (number < 94) return ['danger', 'Low'];
    if (number < 96) return ['warning', 'Borderline'];
    return ['normal', 'Normal'];
  }
  if (label === 'Temperature') {
    if (number >= 100.4) return ['danger', 'Fever'];
    if (number >= 99) return ['warning', 'Mild elevated'];
    return ['normal', 'Normal'];
  }
  if (label === 'BMI') {
    if (number >= 30 || number < 18.5) return ['warning', 'Out of range'];
    return ['normal', 'Normal'];
  }
  if (label === 'Heart Rate') {
    if (number > 100 || number < 60) return ['warning', 'Out of range'];
    return ['normal', 'Normal'];
  }
  return ['normal', 'Normal'];
}

function VitalsLineChart({ vitalsHistory = [] }) {
  const points = vitalsHistory.slice(0, 6).reverse();
  if (!points.length) return null;

  const width = 520;
  const height = 120;
  const padding = 14;
  const series = points.map((item) => Number(item.sbp || 0));
  const max = Math.max(...series, 1);
  const min = Math.min(...series, 0);
  const span = Math.max(1, max - min);

  const chartPoints = series
    .map((value, idx) => {
      const x = padding + (idx * (width - padding * 2)) / Math.max(1, series.length - 1);
      const y = height - padding - ((value - min) / span) * (height - padding * 2);
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <div className="doctor-vitals-chart">
      <div className="doctor-case-subtitle">Vitals History</div>
      <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
        <polyline points={chartPoints} fill="none" stroke="var(--red)" strokeWidth="2.2" />
      </svg>
      <div className="doctor-vitals-chart-labels">
        {points.map((item, idx) => (
          <span key={`lbl-${idx}`}>{item.date}</span>
        ))}
      </div>
    </div>
  );
}

export default function PatientCaseView({ patientCase, aiInsights, alerts, actionPanel, onBack, onEmergency, onQuickPrescribe, onVideoStart }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [showQuickPrescribe, setShowQuickPrescribe] = useState(false);
  const [showAddReport, setShowAddReport] = useState(false);
  const [reports, setReports] = useState([]);

  const vitalsView = useMemo(() => {
    if (!patientCase) return [];
    const vitals = patientCase.vitals || {};
    return [
      { label: 'BMI', value: vitals.bmi, unit: 'kg/m²' },
      { label: 'Heart Rate', value: vitals.hr, unit: 'bpm' },
      { label: 'Blood Pressure', value: `${vitals.sbp}/${vitals.dbp}`, unit: 'mmHg' },
      { label: 'Temperature', value: vitals.temp, unit: '°F' },
      { label: 'SpO2', value: vitals.spo2, unit: '%' },
    ];
  }, [patientCase]);

  if (!patientCase) {
    return (
      <section className="card">
        <div className="empty-state">
          <div className="empty-icon">Case</div>
          <div className="empty-text">Accept an appointment to load patient case details.</div>
        </div>
      </section>
    );
  }

  const { basicInfo, vitalsHistory, records, prescriptions, labs, chatbotSummary } = patientCase;

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Activity },
    { id: 'vitals', label: 'Vitals', icon: Activity },
    { id: 'prescriptions', label: 'Prescriptions', icon: Pill, badge: prescriptions?.length },
    { id: 'reports', label: 'Lab Reports', icon: FileUp, badge: labs?.length },
    { id: 'video', label: 'Video', icon: Video },
    { id: 'voice', label: 'Voice Notes', icon: Mic },
  ];

  return (
    <div className="doctor-case-modular">
      {/* Patient Header */}
      <article className="card doctor-case-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div className="doctor-case-title">{basicInfo.name}</div>
            <div className="doctor-case-meta">{basicInfo.age}y · {basicInfo.gender} · {basicInfo.id}</div>
            <div style={{ marginTop: 12, display: 'flex', gap: 8, alignItems: 'center' }}>
              {chatbotSummary.symptoms && (
                <span className="badge badge-blue">{chatbotSummary.symptoms.substring(0, 30)}</span>
              )}
              <span className={`severity-badge sev-${(chatbotSummary.severity || 'mild').toLowerCase()}`}>
                {chatbotSummary.severity}
              </span>
            </div>
          </div>

          <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', gap: 12 }}>
            {alerts.length ? (
              <div style={{ fontSize: 12, color: '#e24b4a', fontWeight: 600 }}>⚠ {alerts.length} Alert(s)</div>
            ) : null}
            <button className="btn btn-danger btn-sm" onClick={onEmergency} title="Emergency alert">
              Emergency
            </button>
            <button className="back-btn" onClick={onBack}>← Back</button>
          </div>
        </div>
      </article>

      {/* Tab Navigation */}
      <div className="doctor-case-tabs">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              className={`doctor-case-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
              title={tab.label}
            >
              <Icon size={18} />
              <span>{tab.label}</span>
              {tab.badge ? <span className="tab-badge">{tab.badge}</span> : null}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="doctor-case-content">
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <article className="card">
              <div className="card-title">AI Insights</div>
              <div className="ai-grid">
                <div className="ai-item">
                  <div className="ai-item-label">Possible Diagnosis</div>
                  <div className="ai-item-val">{aiInsights.possibleDiagnosis || '-'}</div>
                </div>
                <div className="ai-item">
                  <div className="ai-item-label">Risk Level</div>
                  <div className="ai-item-val">
                    {aiInsights.riskScore >= 75 ? '🔴 HIGH' : aiInsights.riskScore >= 45 ? '🟡 MEDIUM' : '🟢 LOW'}
                  </div>
                </div>
                <div className="ai-item">
                  <div className="ai-item-label">Risk Score</div>
                  <div className="ai-item-val">{aiInsights.riskScore || 0}/100</div>
                </div>
              </div>
            </article>

            {actionPanel && <article className="card">{actionPanel}</article>}
          </div>
        )}

        {/* Vitals Tab */}
        {activeTab === 'vitals' && (
          <article className="card">
            <div className="card-title">Current Vitals</div>
            <div className="vitals-grid">
              {vitalsView.map((item) => {
                const [tone, status] = statusTone(item.label, item.value);
                return (
                  <VitalCard
                    key={item.label}
                    label={item.label}
                    value={item.value}
                    unit={item.unit}
                    status={status}
                    tone={tone}
                  />
                );
              })}
            </div>
            <VitalsLineChart vitalsHistory={vitalsHistory} />
          </article>
        )}

        {/* Prescriptions Tab */}
        {activeTab === 'prescriptions' && (
          <article className="card">
            <div className="card-title-with-btn">
              <div className="card-title">Previous Prescriptions</div>
              <button className="btn btn-primary btn-sm" onClick={() => setShowQuickPrescribe(true)}>
                + Add Manual Rx
              </button>
            </div>
            {records?.length ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {records.map((r) => (
                  <div key={r.id} className="prescription-item">
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{r.diagnosis}</div>
                      <div style={{ fontSize: 12, color: 'var(--color-text-secondary)', marginTop: 4 }}>
                        {r.date} · Dr. {r.doctor}
                      </div>
                      <div style={{ fontSize: 12, marginTop: 8, color: 'var(--color-text-primary)' }}>
                        Medicines: {r.medicines?.join(', ') || 'N/A'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state"><div className="empty-text">No prescriptions yet.</div></div>
            )}
          </article>
        )}

        {/* Lab Reports Tab */}
        {activeTab === 'reports' && (
          <article className="card">
            <div className="card-title-with-btn">
              <div className="card-title">Lab Reports</div>
              <button className="btn btn-primary btn-sm" onClick={() => setShowAddReport(true)}>
                + Add Report
              </button>
            </div>
            {(labs?.length || reports.length) ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[...(labs || []), ...reports].map((lab) => (
                  <div key={lab.id} className="lab-item">
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{lab.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--color-text-secondary)', marginTop: 4 }}>
                        {lab.date} · {lab.file}
                      </div>
                      {lab.results && (
                        <div style={{ fontSize: 11, color: 'var(--color-text-primary)', marginTop: 6, fontStyle: 'italic' }}>
                          {lab.results}
                        </div>
                      )}
                    </div>
                    <button className="btn btn-secondary btn-xs">Download</button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state"><div className="empty-text">No lab reports uploaded.</div></div>
            )}
          </article>
        )}

        {/* Video Consultation Tab */}
        {activeTab === 'video' && (
          <article className="card">
            <div className="card-title">Video Consultation</div>
            <div style={{ textAlign: 'center', padding: '40px 20px' }}>
              <button className="btn btn-primary" onClick={() => onVideoStart?.(patientCase)} style={{ minWidth: 200 }}>
                <Video size={20} style={{ marginRight: 8 }} />
                Start Video Call
              </button>
              <div style={{ marginTop: 12, fontSize: 12, color: 'var(--color-text-secondary)' }}>
                Real-time video with auto-transcription & prescription generation
              </div>
            </div>
          </article>
        )}

        {/* Voice Notes Tab */}
        {activeTab === 'voice' && (
          <article className="card">
            <div className="card-title">Voice Notes</div>
            <div style={{ textAlign: 'center', padding: '40px 20px' }}>
              <Mic size={40} style={{ color: 'var(--color-text-tertiary)', marginBottom: 16, opacity: 0.5 }} />
              <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>No voice notes yet</div>
            </div>
          </article>
        )}
      </div>

      {showQuickPrescribe && (
        <QuickPrescriptionModal
          patientName={basicInfo.name}
          onSend={(form) => {
            setShowQuickPrescribe(false);
            onQuickPrescribe?.(form);
          }}
          onCancel={() => setShowQuickPrescribe(false)}
          onGeneratePdf={() => Promise.resolve()}
        />
      )}

      {showAddReport && (
        <div className="modal-overlay" onClick={() => setShowAddReport(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add Lab Report</h3>
              <button className="modal-close" onClick={() => setShowAddReport(false)}>×</button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ display: 'block', marginBottom: 6, fontWeight: 500, fontSize: 13 }}>Report Name</label>
                <input 
                  type="text" 
                  id="reportName"
                  placeholder="e.g., Complete Blood Count (CBC)" 
                  className="form-input"
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: 6, fontWeight: 500, fontSize: 13 }}>Test Date</label>
                <input 
                  type="date" 
                  id="reportDate"
                  defaultValue={new Date().toISOString().split('T')[0]}
                  className="form-input"
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: 6, fontWeight: 500, fontSize: 13 }}>Results/Findings</label>
                <textarea 
                  id="reportResults"
                  placeholder="Enter key findings from the report"
                  className="form-input"
                  rows="4"
                  style={{ resize: 'vertical' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: 6, fontWeight: 500, fontSize: 13 }}>Upload File</label>
                <input 
                  type="file" 
                  accept=".pdf,.doc,.docx,.jpg,.png"
                  className="form-input"
                  id="reportFile"
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowAddReport(false)}>Cancel</button>
              <button 
                className="btn btn-primary"
                onClick={() => {
                  const name = document.getElementById('reportName')?.value;
                  const date = document.getElementById('reportDate')?.value;
                  const results = document.getElementById('reportResults')?.value;
                  if (name && date) {
                    const newReport = {
                      id: `LAB-${Date.now()}`,
                      name: name,
                      date: date,
                      file: `${name}_${date}.pdf`,
                      results: results,
                    };
                    setReports([newReport, ...reports]);
                    setShowAddReport(false);
                  }
                }}
              >
                Add Report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
