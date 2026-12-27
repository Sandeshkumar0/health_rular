import { useState } from 'react';
import MesysLogo from '../components/common/MesysLogo';
import StatusDot from '../components/common/StatusDot';
import { usePatientData } from '../../shared/usePatientData';
import { bmiStatus, bpStatus, calcBMI, hrStatus, spo2Status } from '../utils/helpers';

export default function VitalsPage() {
  const { data, updateData } = usePatientData();
  const [saved, setSaved] = useState(false);

  const [error, setError] = useState('');
  const latest = data.vitalsHistory[0];
  const [form, setForm] = useState({
    height: '',
    weight: '',
    hr: '',
    sbp: '',
    dbp: '',
    temp: '',
    spo2: '',
  });

  const bmi = calcBMI(Number(form.height), Number(form.weight));
  const bmiLabel = Number(bmi) > 0 ? bmiStatus(Number(bmi))[1] : '';

  const saveVitals = () => {
    if (Object.values(form).some((value) => !Number.isFinite(Number(value)) || Number(value) <= 0) ||
        Number(form.spo2) > 100 || !Number.isFinite(Number(bmi))) {
      setSaved(false);
      setError('Enter all vitals as positive numbers and keep SpO2 at or below 100%.');
      return;
    }

    setError('');
    const entry = {
      date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
      height: Number(form.height),
      weight: Number(form.weight),
      bmi: Number(bmi),
      hr: Number(form.hr),
      sbp: Number(form.sbp),
      dbp: Number(form.dbp),
      temp: Number(form.temp),
      spo2: Number(form.spo2),
    };

    updateData((current) => ({
      ...current,
      vitalsHistory: [entry, ...current.vitalsHistory],
    }));

    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="page">
      <div className="page-hero">
        <div className="page-hero-content">

          <h1>Patient Vitals</h1>
          <p>Track your health metrics over time</p>
        </div>
        {latest && <div className="page-hero-badge">Last: {latest.date}</div>}
      </div>

      {error && <div className="alert-strip alert-info mb-16" role="alert">{error}</div>}
      {saved ? <div className="alert-strip alert-success mb-16">Vitals saved successfully</div> : null}

      <div className="grid-2 mb-20" style={{ alignItems: 'start' }}>
        <div className="card">
          <div className="card-title">
            <div className="card-title-icon">Form</div>
            Enter New Vitals
          </div>

          <div className="form-row mb-12">
            <div className="form-group">
              <label className="form-label" htmlFor="vitals-height">Height (cm)</label>
              <input id="vitals-height" className="form-input" type="number" step="any" value={form.height} onChange={(event) => setForm({ ...form, height: event.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="vitals-weight">Weight (kg)</label>
              <input id="vitals-weight" className="form-input" type="number" step="any" value={form.weight} onChange={(event) => setForm({ ...form, weight: event.target.value })} />
            </div>
          </div>

          <div className="alert-strip alert-info mb-12" style={{ padding: '9px 14px', fontSize: 13 }}>
            <span>
              BMI: <strong>{bmi}</strong> {bmiLabel}
            </span>
          </div>

          <div className="form-row-3 mb-12">
            <div className="form-group">
              <label className="form-label" htmlFor="vitals-hr">
                Heart Rate<span>(bpm)</span>
              </label>
              <input id="vitals-hr" className="form-input" type="number" step="any" value={form.hr} onChange={(event) => setForm({ ...form, hr: event.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="vitals-sbp">Systolic BP</label>
              <input id="vitals-sbp" className="form-input" type="number" step="any" value={form.sbp} onChange={(event) => setForm({ ...form, sbp: event.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="vitals-dbp">Diastolic BP</label>
              <input id="vitals-dbp" className="form-input" type="number" step="any" value={form.dbp} onChange={(event) => setForm({ ...form, dbp: event.target.value })} />
            </div>
          </div>

          <div className="form-row mb-16">
            <div className="form-group">
              <label className="form-label" htmlFor="vitals-temp">Temperature (F)</label>
              <input id="vitals-temp" className="form-input" type="number" step="any" value={form.temp} onChange={(event) => setForm({ ...form, temp: event.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="vitals-spo2">SpO2 (%)</label>
              <input id="vitals-spo2" className="form-input" type="number" step="any" value={form.spo2} onChange={(event) => setForm({ ...form, spo2: event.target.value })} />
            </div>
          </div>

          <button className="btn btn-primary w-full" onClick={saveVitals}>
            Save Vitals
          </button>
        </div>

        <div>
          <div className="card-title mb-12">
            <div className="card-title-icon">Trend</div>
            Current Status
          </div>

          {latest ? <div className="grid-2" style={{ gap: 10 }}>
            {[
              { name: 'Heart Rate', val: `${latest.hr} bpm`, s: hrStatus(latest.hr)[0] },
              { name: 'Blood Pressure', val: `${latest.sbp}/${latest.dbp}`, s: bpStatus(latest.sbp)[0] },
              { name: 'BMI', val: latest.bmi, s: bmiStatus(latest.bmi)[0] },
              { name: 'Temperature', val: `${latest.temp}F`, s: latest.temp >= 99 ? 'high' : 'normal' },
              { name: 'SpO2', val: `${latest.spo2}%`, s: spo2Status(latest.spo2)[0] },
              { name: 'Height / Weight', val: `${latest.height}cm / ${latest.weight}kg`, s: 'normal' },
            ].map((item) => (
              <div key={item.name} className="vital-card">
                <div className="vital-name">{item.name}</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: '#1a2b3c' }}>{item.val}</div>
                <StatusDot type={item.s} />
              </div>
            ))}
          </div> : <p>No vitals recorded yet.</p>}
        </div>
      </div>

      <div>
        <div className="sec-hdr">
          <div className="sec-title">Vitals History</div>
        </div>

        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, color: '#153a72' }}>
            <thead>
              <tr style={{ background: 'var(--g2)' }}>
                {['Date', 'Height', 'Weight', 'BMI', 'Heart Rate', 'BP', 'Temp', 'SpO2'].map((header) => (
                  <th
                    key={header}
                    style={{ padding: '10px 14px', textAlign: 'left', fontSize: 13, fontWeight: 800, color: '#1553aa', borderBottom: '1px solid var(--border)' }}
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {data.vitalsHistory.map((item, index) => (
                <tr key={`${item.date}-${index}`} style={{ borderBottom: '1px solid var(--border)', background: index === 0 ? '#f0faf6' : 'white' }}>
                  <td style={{ padding: '10px 14px', fontWeight: 800, color: '#153a72' }}>{item.date}</td>
                  <td style={{ padding: '10px 14px', fontWeight: 700, color: '#204b84' }}>{item.height} cm</td>
                  <td style={{ padding: '10px 14px', fontWeight: 700, color: '#204b84' }}>{item.weight} kg</td>
                  <td style={{ padding: '10px 14px', fontWeight: 700, color: '#204b84' }}>{item.bmi}</td>
                  <td style={{ padding: '10px 14px', fontWeight: 700, color: '#204b84' }}>{item.hr} bpm</td>
                  <td style={{ padding: '10px 14px', fontWeight: 700, color: '#204b84' }}>{item.sbp}/{item.dbp}</td>
                  <td style={{ padding: '10px 14px', fontWeight: 700, color: '#204b84' }}>{item.temp}F</td>
                  <td style={{ padding: '10px 14px', fontWeight: 700, color: '#204b84' }}>{item.spo2}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
