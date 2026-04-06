import { useState } from 'react';
import MesysLogo from '../components/common/MesysLogo';
import { usePatientData } from '../../shared/usePatientData';
import { downloadPdfFromLines } from '../../shared/pdfUtils';

export default function ReportsPage() {
  const [actionMessage, setActionMessage] = useState('');
  const { data } = usePatientData();
  const { records, appointments, vitalsHistory } = data;
  const safeVitals = vitalsHistory.length ? vitalsHistory : [{ bmi: 0, sbp: 0, dbp: 0, hr: 0, spo2: 0 }];

  const downloadReportSummary = () => {
    const payload = [
      'MESYS Health Report',
      `Generated: ${new Date().toLocaleString('en-IN')}`,
      `Total Diagnoses: ${records.length}`,
      `Appointments: ${appointments.length}`,
      `Vitals Records: ${vitalsHistory.length}`,
      `Lab Reports: ${data.labReports.length}`,
    ];
    downloadPdfFromLines({
      fileName: `health-report-${Date.now()}.pdf`,
      title: 'MESYS Health Report',
      lines: payload,
    });
    setActionMessage('Report downloaded.');
    setTimeout(() => setActionMessage(''), 2200);
  };

  return (
    <div className="page reports-page-modern">
      <div className="page-hero">
        <div className="page-hero-content">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <MesysLogo size="icon" />
            <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)' }}>MESYS Health</span>
          </div>
          <h1>Health Reports</h1>
          <p>Summarized insights from your health data</p>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-primary btn-sm" onClick={downloadReportSummary}>
            Download PDF
          </button>
          <button className="btn" style={{ background: 'rgba(255,255,255,0.2)', color: 'white', fontSize: 13 }} onClick={() => window.print()}>
            Print
          </button>
        </div>
      </div>

      {actionMessage ? <div className="alert-strip alert-info mb-20">{actionMessage}</div> : null}

      <div className="grid-4 mb-20 reports-grid-top">
        <div className="insight-card">
          <div className="insight-num">{records.length}</div>
          <div className="insight-label">Total Diagnoses</div>
        </div>
        <div className="insight-card">
          <div className="insight-num">{appointments.length}</div>
          <div className="insight-label">Appointments</div>
        </div>
        <div className="insight-card">
          <div className="insight-num">{vitalsHistory.length}</div>
          <div className="insight-label">Vital Records</div>
        </div>
        <div className="insight-card">
          <div className="insight-num">{data.labReports.length}</div>
          <div className="insight-label">Lab Reports</div>
        </div>
      </div>

      <div className="grid-2 mb-20 reports-grid-mid">
        <div className="card">
          <div className="card-title">
            <div className="card-title-icon">Dx</div>
            Recent Diagnoses
          </div>

          {records.map((record, index) => (
            <div
              key={record.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '10px 0',
                borderBottom: index < records.length - 1 ? '1px solid var(--border)' : 'none',
              }}
            >
              <div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{record.diagnosis}</div>
                <div style={{ fontSize: 11, color: 'var(--muted)' }}>{record.date}</div>
              </div>
              <span className={`badge badge-${record.severity === 'mild' ? 'green' : 'amber'}`}>{record.severity}</span>
            </div>
          ))}
        </div>

        <div className="card">
          <div className="card-title">
            <div className="card-title-icon">Freq</div>
            Frequent Issues
          </div>

          {[
            ['Viral infections', 3, 'green'],
            ['Digestive issues', 2, 'amber'],
            ['Respiratory', 1, 'blue'],
          ].map(([name, count, color]) => (
            <div key={name} style={{ marginBottom: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                <span style={{ fontSize: 13, fontWeight: 500 }}>{name}</span>
                <span className={`badge badge-${color}`}>{count}x</span>
              </div>
              <div className="vitals-bar">
                <div className="vitals-fill" style={{ width: `${(count / 3) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card reports-summary-card">
        <div className="card-title">
          <div className="card-title-icon">Stats</div>
          Vitals Summary
        </div>

        <div className="grid-4" style={{ gap: 10, marginTop: 4 }}>
          {[
            {
              label: 'Average BMI',
              val: `${(safeVitals.reduce((acc, entry) => acc + entry.bmi, 0) / safeVitals.length).toFixed(1)}`,
              unit: 'kg/m²',
            },
            {
              label: 'Average BP',
              val: `${Math.round(safeVitals.reduce((acc, entry) => acc + entry.sbp, 0) / safeVitals.length)}/${Math.round(safeVitals.reduce((acc, entry) => acc + entry.dbp, 0) / safeVitals.length)}`,
              unit: 'mmHg',
            },
            {
              label: 'Average HR',
              val: `${Math.round(safeVitals.reduce((acc, entry) => acc + entry.hr, 0) / safeVitals.length)}`,
              unit: 'bpm',
            },
            {
              label: 'Average SpO2',
              val: `${(safeVitals.reduce((acc, entry) => acc + entry.spo2, 0) / safeVitals.length).toFixed(1)}`,
              unit: '%',
            },
          ].map((item) => (
            <div key={item.label} style={{ background: 'var(--g2)', borderRadius: 10, padding: '14px', textAlign: 'center' }}>
              <div
                style={{
                  fontSize: 22,
                  fontWeight: 800,
                  background: 'var(--g1)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                {item.val} <span style={{ fontSize: 11, WebkitTextFillColor: '#6b7f94' }}>{item.unit}</span>
              </div>
              <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>{item.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
