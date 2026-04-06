import { useMemo, useState } from 'react';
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

function MiniBars({ values = [] }) {
  const max = Math.max(...values, 1);
  return (
    <div className="doctor-mini-bars">
      {values.map((value, index) => (
        <span key={`${value}-${index}`} style={{ height: `${Math.max(10, (Number(value) / max) * 62)}px` }} />
      ))}
    </div>
  );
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
      <div className="doctor-case-subtitle">Vitals History (Systolic BP)</div>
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

function HistorySection({ records }) {
  return (
    <div className="doctor-case-tabgrid">
      <div>
        <div className="doctor-case-subtitle">Previous Diagnoses</div>
        <div className="doctor-history-list">
          {records.map((item) => (
            <article key={item.id} className="doctor-history-card">
              <div className="doctor-history-card__title">{item.diagnosis}</div>
              <div className="doctor-history-card__meta">
                <span>{item.date}</span>
                <span>{item.doctor}</span>
              </div>
            </article>
          ))}
        </div>
      </div>

      <div>
        <div className="doctor-case-subtitle">Previous Medicines</div>
        <div className="doctor-history-list">
          {records.map((item) => (
            <article key={`med-${item.id}`} className="doctor-history-card">
              <div className="doctor-history-card__title">
                {item.medicines.split(',')[0] || item.medicines}
              </div>
              <div className="doctor-history-card__meta">
                <span>As prescribed</span>
                <span>Historical</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

function ReportsSection({ prescriptions, labs, patientName, onQuickPrescribe }) {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <div className="doctor-case-subtitle" style={{ margin: 0 }}>Files & Prescriptions</div>
        <button
          className="btn btn-primary"
          onClick={onQuickPrescribe}
          style={{ padding: '8px 16px', fontSize: '12px' }}
        >
          + Quick Prescription
        </button>
      </div>
      <div className="doctor-file-grid">
        {prescriptions.map((item) => (
          <article key={item.id} className="doctor-file-card">
            <div className="doctor-file-card__preview">Prescription</div>
            <div className="doctor-file-card__name">{item.file}</div>
            <div className="doctor-file-card__meta">{item.doctor} · Prescription</div>
          </article>
        ))}

        {labs.map((item) => (
          <article key={item.id} className="doctor-file-card">
            <div className="doctor-file-card__preview">Lab</div>
            <div className="doctor-file-card__name">{item.name}</div>
            <div className="doctor-file-card__meta">{item.date}</div>
          </article>
        ))}
      </div>
      <div className="doctor-upload-zone">Upload new report or prescription (PDF / Image)</div>
    </div>
  );
}

function TrendsSection({ aiInsights, vitalsHistory }) {
  const bpSeries = vitalsHistory.map((item) => Number(item.sbp)).reverse();
  const hrSeries = vitalsHistory.map((item) => Number(item.hr)).reverse();
  const bmiSeries = vitalsHistory.map((item) => Number(item.bmi)).reverse();

  const trendItems = [
    {
      label: 'Blood Pressure',
      val:
        aiInsights.trendAnalysis.bloodPressure === 'Increasing'
          ? 78
          : aiInsights.trendAnalysis.bloodPressure === 'Decreasing'
            ? 42
            : 56,
      color: 'red',
    },
    { label: 'Heart Rate', val: 60, color: 'amber' },
    {
      label: 'BMI',
      val: aiInsights.trendAnalysis.weight === 'Increasing' ? 65 : 48,
      color: 'amber',
    },
    { label: 'SpO2', val: 32, color: 'blue' },
  ];

  return (
    <div>
      <p className="doctor-case-subtitle">Health trend analysis</p>
      {trendItems.map((item) => (
        <div key={item.label} className="doctor-trend-row">
          <span>{item.label}</span>
          <div className="doctor-trend-bar-bg">
            <div className={`doctor-trend-bar-fill ${item.color}`} style={{ width: `${item.val}%` }} />
          </div>
          <strong>{item.val}%</strong>
        </div>
      ))}

      <div className="doctor-graph-row">
        <div>
          <div className="doctor-case-subtitle">BP Trend</div>
          <MiniBars values={bpSeries} />
        </div>
        <div>
          <div className="doctor-case-subtitle">HR Trend</div>
          <MiniBars values={hrSeries} />
        </div>
        <div>
          <div className="doctor-case-subtitle">BMI Trend</div>
          <MiniBars values={bmiSeries} />
        </div>
      </div>
    </div>
  );
}

export default function PatientCaseView({ patientCase, aiInsights, alerts, actionPanel, onBack, onEmergency, onQuickPrescribe }) {
  const [showQuickPrescribe, setShowQuickPrescribe] = useState(false);
  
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

  const { basicInfo, vitals, vitalsHistory, records, prescriptions, labs, chatbotSummary } = patientCase;

  const vitalsView = useMemo(
    () => [
      { label: 'BMI', value: vitals.bmi, unit: 'kg/m²' },
      { label: 'Heart Rate', value: vitals.hr, unit: 'bpm' },
      { label: 'Blood Pressure', value: `${vitals.sbp}/${vitals.dbp}`, unit: 'mmHg' },
      { label: 'Temperature', value: vitals.temp, unit: '°F' },
      { label: 'SpO2', value: vitals.spo2, unit: '%' },
    ],
    [vitals],
  );

  return (
    <section className="doctor-case-stack">
      <div className="back-btn" onClick={onBack}>
        ← Back to Dashboard
      </div>

      {aiInsights.emergency ? (
        <div className="alert-banner">
          <div className="text">Critical vitals detected! Immediate attention required.</div>
          <button className="emergency-btn" onClick={onEmergency}>
            Emergency Alert
          </button>
        </div>
      ) : null}

      <article className="card">
        <div className="case-header">
          <div className="case-avatar">{basicInfo.name.split(' ').map((part) => part[0]).slice(0, 2).join('')}</div>
          <div className="case-meta">
            <h2>{basicInfo.name}</h2>
            <div style={{ fontSize: 12, color: 'var(--color-text-secondary)', marginTop: 3 }}>
              {basicInfo.age} years · {basicInfo.gender}
            </div>
            <div className="tags" style={{ marginTop: 8 }}>
              <span className="tag tag-blue">Reason: {basicInfo.appointmentReason}</span>
              <span className="tag tag-purple">
                AI: {chatbotSummary.severity} · {chatbotSummary.specialization}
              </span>
              <span
                className={`severity-badge ${
                  chatbotSummary.severity?.toLowerCase() === 'severe'
                    ? 'sev-severe'
                    : chatbotSummary.severity?.toLowerCase() === 'moderate'
                      ? 'sev-moderate'
                      : 'sev-mild'
                }`}
              >
                {chatbotSummary.severity}
              </span>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-end' }}>
            <div style={{ fontSize: 11, color: 'var(--color-text-secondary)' }}>Patient ID: {basicInfo.patientId}</div>
            <div style={{ fontSize: 11, color: 'var(--color-text-secondary)' }}>Case Open</div>
            <div style={{ fontSize: 11, background: 'var(--teal-light)', color: 'var(--teal-dark)', padding: '3px 8px', borderRadius: 10, fontWeight: 500 }}>
              Accepted
            </div>
          </div>
        </div>

        {alerts.length ? (
          <div className="doctor-alert-stack">
            {alerts.map((alert) => (
              <div key={alert} className="alert-strip alert-danger">
                {alert}
              </div>
            ))}
          </div>
        ) : null}
      </article>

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

      <div className="two-col">
        <article className="card">
          <div className="card-title">Chatbot Consultation Summary</div>
          <div className="chat-bubble patient">
            <div className="speaker">Patient</div>
            {chatbotSummary.symptoms}
          </div>
          <div className="chat-bubble bot">
            <div className="speaker">AI Chatbot</div>
            Severity: {chatbotSummary.severity}. Suggested specialization:{' '}
            {chatbotSummary.specialization}
          </div>
          <div
            style={{
              marginTop: 10,
              padding: 8,
              background: 'var(--color-background-secondary)',
              borderRadius: 'var(--border-radius-md)',
            }}
          >
            <div style={{ fontSize: 11, color: 'var(--color-text-secondary)', marginBottom: 6 }}>
              AI Summary
            </div>
            <div style={{ fontSize: 12, color: 'var(--color-text-primary)', lineHeight: 1.6 }}>
              {chatbotSummary.summaryText}
            </div>
          </div>
        </article>

        <article className="ai-card">
          <div className="ai-header">
            <div className="ai-title">AI Diagnostic Assistant</div>
            <div className="ai-badge">Smart</div>
          </div>

          <div className="ai-item">
            <div className="ai-item-label">Likely diagnosis</div>
            <div className="ai-item-val">{aiInsights.possibleDiagnosis}</div>
          </div>
          <div className="ai-item">
            <div className="ai-item-label">Risk alerts</div>
            <div className="ai-item-val">
              {aiInsights.riskAlerts.length ? aiInsights.riskAlerts[0] : 'No high-priority alerts.'}
            </div>
          </div>
          <div className="ai-item">
            <div className="ai-item-label">Suggested tests</div>
            <div className="ai-item-val">
              {(aiInsights.suggestedTests || []).map((test) => (
                <span key={test} className="test-chip">
                  {test}
                </span>
              ))}
            </div>
          </div>
          <div className="ai-item">
            <div className="ai-item-label">Patient risk score</div>
            <div className="ai-item-val" style={{ width: '100%' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontSize: 11, fontWeight: 500 }}>
                  {aiInsights.riskScore >= 75
                    ? 'HIGH RISK'
                    : aiInsights.riskScore >= 45
                      ? 'MEDIUM RISK'
                      : 'LOW RISK'}
                </span>
                <span style={{ fontSize: 11, fontWeight: 500 }}>{aiInsights.riskScore}/100</span>
              </div>
              <div className="risk-bar">
                <div
                  className={`risk-fill ${
                    aiInsights.riskScore >= 75
                      ? 'risk-high'
                      : aiInsights.riskScore >= 45
                        ? 'risk-med'
                        : 'risk-low'
                  }`}
                  style={{ width: `${aiInsights.riskScore}%` }}
                />
              </div>
            </div>
          </div>
        </article>
      </div>

      <article className="card">
        <div className="card-title">Past Medical Records</div>
        <HistorySection records={records} />
      </article>

      <article className="card">
        <div className="card-title">Prescriptions & Lab Reports</div>
        <ReportsSection 
          prescriptions={prescriptions} 
          labs={labs}
          patientName={basicInfo.name}
          onQuickPrescribe={() => setShowQuickPrescribe(true)}
        />
      </article>

      <article className="card">
        <div className="card-title">Health Trends</div>
        <TrendsSection aiInsights={aiInsights} vitalsHistory={vitalsHistory} />
      </article>

      <article className="card">
        <div className="card-title">Doctor Action Panel</div>
        {actionPanel}
      </article>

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
    </section>
  );
}
