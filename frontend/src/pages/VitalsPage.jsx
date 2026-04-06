import { useMemo, useState } from 'react';
import { Activity, HeartPulse, ThermometerSun, Wind } from 'lucide-react';
import { usePatientPortal } from '../context/PatientPortalContext';

const INITIAL_FORM = {
  heightCm: '176',
  weightKg: '70',
  heartRate: '72',
  systolic: '120',
  diastolic: '80',
  temperature: '98.6',
  spo2: '98',
};

const chartPath = (points, width, height) => {
  if (points.length < 2) return '';
  const max = Math.max(...points);
  const min = Math.min(...points);
  const range = Math.max(max - min, 1);

  return points
    .map((point, index) => {
      const x = (index / (points.length - 1)) * width;
      const y = height - ((point - min) / range) * height;
      return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
    })
    .join(' ');
};

function statusClass(status) {
  if (status === 'Normal') return 'status-pill status-pill--ok';
  if (status === 'Low') return 'status-pill status-pill--low';
  return 'status-pill status-pill--high';
}

export default function VitalsPage() {
  const { addVitals, calculateBmi, latestVitalStatuses, vitalsHistory } = usePatientPortal();
  const [form, setForm] = useState(INITIAL_FORM);

  const bmiPreview = calculateBmi(form.heightCm, form.weightKg);

  const recent = vitalsHistory.slice(-8);
  const bmiPoints = recent.map((entry) => entry.bmi);
  const systolicPoints = recent.map((entry) => entry.systolic);
  const diastolicPoints = recent.map((entry) => entry.diastolic);

  const latestEntry = useMemo(() => vitalsHistory.at(-1), [vitalsHistory]);

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    addVitals(form);
  };

  return (
    <div className="patient-page page-container">
      <section className="section-head section-head--compact">
        <h1>Patient Vitals</h1>
        <p>Track your checkup vitals, trends, and health status over time.</p>
      </section>

      <section className="vitals-layout">
        <article className="panel">
          <h2>Update Vitals</h2>
          <form className="vitals-form" onSubmit={handleSubmit}>
            <label>
              Height (cm)
              <input name="heightCm" value={form.heightCm} onChange={handleInputChange} type="number" min="1" required />
            </label>
            <label>
              Weight (kg)
              <input name="weightKg" value={form.weightKg} onChange={handleInputChange} type="number" min="1" required />
            </label>
            <label>
              Heart Rate (bpm)
              <input name="heartRate" value={form.heartRate} onChange={handleInputChange} type="number" min="1" required />
            </label>
            <label>
              BP Systolic
              <input name="systolic" value={form.systolic} onChange={handleInputChange} type="number" min="1" required />
            </label>
            <label>
              BP Diastolic
              <input name="diastolic" value={form.diastolic} onChange={handleInputChange} type="number" min="1" required />
            </label>
            <label>
              Temperature (F)
              <input
                name="temperature"
                value={form.temperature}
                onChange={handleInputChange}
                type="number"
                step="0.1"
                min="90"
                max="108"
                required
              />
            </label>
            <label>
              Oxygen Level (SpO2)
              <input name="spo2" value={form.spo2} onChange={handleInputChange} type="number" min="1" max="100" required />
            </label>
            <div className="panel inline-panel">
              <p>BMI (Auto Calculated)</p>
              <strong>{bmiPreview || '--'}</strong>
            </div>
            <button type="submit" className="btn btn--full">
              Save Vitals
            </button>
          </form>
        </article>

        <div className="vitals-side">
          <article className="panel status-panel">
            <h2>Current Status</h2>
            {latestEntry && latestVitalStatuses ? (
              <div className="status-list">
                <div>
                  <span>
                    <Activity size={16} /> BMI {latestEntry.bmi}
                  </span>
                  <b className={statusClass(latestVitalStatuses.bmi)}>{latestVitalStatuses.bmi}</b>
                </div>
                <div>
                  <span>
                    <HeartPulse size={16} /> Heart Rate {latestEntry.heartRate} bpm
                  </span>
                  <b className={statusClass(latestVitalStatuses.heartRate)}>{latestVitalStatuses.heartRate}</b>
                </div>
                <div>
                  <span>
                    <Activity size={16} /> BP {latestEntry.systolic}/{latestEntry.diastolic}
                  </span>
                  <b className={statusClass(latestVitalStatuses.bloodPressure)}>{latestVitalStatuses.bloodPressure}</b>
                </div>
                <div>
                  <span>
                    <ThermometerSun size={16} /> Temp {latestEntry.temperature}F
                  </span>
                  <b className={statusClass(latestVitalStatuses.temperature)}>{latestVitalStatuses.temperature}</b>
                </div>
                <div>
                  <span>
                    <Wind size={16} /> SpO2 {latestEntry.spo2}%
                  </span>
                  <b className={statusClass(latestVitalStatuses.spo2)}>{latestVitalStatuses.spo2}</b>
                </div>
              </div>
            ) : (
              <p className="muted">No vitals captured yet.</p>
            )}
          </article>

          <article className="panel">
            <h2>BMI Trend</h2>
            <svg viewBox="0 0 320 120" className="trend-chart" role="img" aria-label="BMI trend graph">
              <path d={chartPath(bmiPoints, 320, 120)} className="trend-line trend-line--bmi" />
            </svg>
          </article>

          <article className="panel">
            <h2>Blood Pressure Trend</h2>
            <svg viewBox="0 0 320 120" className="trend-chart" role="img" aria-label="Blood pressure trend graph">
              <path d={chartPath(systolicPoints, 320, 120)} className="trend-line trend-line--systolic" />
              <path d={chartPath(diastolicPoints, 320, 120)} className="trend-line trend-line--diastolic" />
            </svg>
            <small className="muted">Blue: Systolic | Green: Diastolic</small>
          </article>
        </div>
      </section>

      <section className="panel vitals-history">
        <h2>Vitals History</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>BMI</th>
                <th>HR</th>
                <th>BP</th>
                <th>Temp</th>
                <th>SpO2</th>
              </tr>
            </thead>
            <tbody>
              {vitalsHistory
                .slice()
                .reverse()
                .map((entry) => (
                  <tr key={entry.id}>
                    <td>{new Date(entry.date).toLocaleDateString()}</td>
                    <td>{entry.bmi}</td>
                    <td>{entry.heartRate} bpm</td>
                    <td>
                      {entry.systolic}/{entry.diastolic}
                    </td>
                    <td>{entry.temperature}F</td>
                    <td>{entry.spo2}%</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
