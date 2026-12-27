import { useMemo, useState } from 'react';
import { Activity, BrainCircuit, HeartPulse, ShieldAlert, Thermometer, Wind } from 'lucide-react';
import { usePatientData } from '../../shared/usePatientData';
import { ICU_MONITORING_PATIENTS } from '../data/icuMonitoringMockData';

export default function IcuPatientMonitoringSection() {
  const { data } = usePatientData();
  const decision = data.patientClinicalDecision || {};
  const doctorSync = decision.doctorDiagnosisSync || null;
  const [selectedPatientId, setSelectedPatientId] = useState(ICU_MONITORING_PATIENTS[0]?.id || '');
  const [ignoredAiMessages, setIgnoredAiMessages] = useState({});
  const [visibleAiPredictions, setVisibleAiPredictions] = useState({});

  const monitoringPatients = useMemo(() => {
    const items = [...ICU_MONITORING_PATIENTS];

    if (decision.admissionRequired && decision.icuRequired && decision.icuVitals) {
      items.unshift({
        id: 'icu-live-sync',
        patientName: data.patient?.name || 'Current Patient',
        age: data.patient?.age || '--',
        gender: data.patient?.gender || '--',
        bed: 'Live Sync Bed',
        diagnosis: doctorSync?.diagnosis || decision.disease || 'Critical Observation',
        icd10Code: doctorSync?.icd10Code || decision.icd10Code || 'R69',
        severity: doctorSync?.severity || decision.severity || 'Severe',
        vitals: {
          heartRate: decision.icuVitals.heartRate,
          bloodPressure: decision.icuVitals.bloodPressure,
          oxygenSaturation: decision.icuVitals.oxygenSaturation,
          temperature: decision.icuVitals.temperature,
          respiratoryRate: decision.icuVitals.respiratoryRate,
        },
        aiSupport: {
          currentCondition: 'Live synchronized ICU case detected from patient workflow.',
          survivalPrediction: 'Outcome depends on continuous monitoring and immediate escalation.',
          priority: 'Critical',
        },
      });
    }

    return items;
  }, [data.patient?.age, data.patient?.gender, data.patient?.name, decision.admissionRequired, decision.disease, decision.icd10Code, decision.icuRequired, decision.icuVitals, decision.severity, doctorSync?.diagnosis, doctorSync?.icd10Code, doctorSync?.severity]);

  const selectedPatient =
    monitoringPatients.find((patient) => patient.id === selectedPatientId) || monitoringPatients[0] || null;

  const ignoreAiMessage = () => {
    if (!selectedPatient) return;
    setIgnoredAiMessages((prev) => ({ ...prev, [selectedPatient.id]: true }));
  };

  const revealAiPrediction = () => {
    if (!selectedPatient) return;
    setVisibleAiPredictions((prev) => ({ ...prev, [selectedPatient.id]: true }));
  };

  return (
    <section className="card doctor-icu-monitor-section">
      <div className="doctor-page-head compact">
        <div>
          <h2>ICU Patient Monitoring</h2>
          <p>Live mock ICU vitals for admitted high-risk patients only.</p>
        </div>
      </div>

      {selectedPatient ? (
        <>
          <div className="doctor-icu-monitor-meta">
            <div className="doctor-icu-monitor-chip">
              <ShieldAlert size={16} />
              <span>Selected: {selectedPatient.patientName}</span>
            </div>
            <div className="doctor-icu-monitor-chip">
              <Activity size={16} />
              <span>ICD-10: {selectedPatient.icd10Code}</span>
            </div>
            <div className="doctor-icu-monitor-chip">
              <HeartPulse size={16} />
              <span>Diagnosis: {selectedPatient.diagnosis}</span>
            </div>
          </div>

          <div className="doctor-icu-monitor-layout">
            <div className="doctor-icu-patient-list">
              {monitoringPatients.map((patient) => (
                <button
                  key={patient.id}
                  type="button"
                  className={`doctor-icu-patient-item ${selectedPatient.id === patient.id ? 'is-active' : ''}`}
                  onClick={() => setSelectedPatientId(patient.id)}
                >
                  <div className="doctor-icu-patient-item__name">{patient.patientName}</div>
                  <div className="doctor-icu-patient-item__meta">
                    {patient.age}y · {patient.gender} · {patient.bed}
                  </div>
                  <div className="doctor-icu-patient-item__meta">
                    {patient.diagnosis}
                  </div>
                </button>
              ))}
            </div>

            <div className="doctor-icu-patient-panel">
              {!ignoredAiMessages[selectedPatient.id] ? (
                <div className="doctor-icu-ai-card">
                  <div className="doctor-icu-ai-card__head">
                    <div className="doctor-icu-ai-card__title">
                      <BrainCircuit size={18} />
                      <span>AI Support</span>
                    </div>
                    <div className="doctor-icu-ai-card__actions">
                      <button
                        type="button"
                        className="doctor-icu-ai-predict"
                        onClick={revealAiPrediction}
                      >
                        AI Prediction
                      </button>
                      <button type="button" className="doctor-icu-ai-ignore" onClick={ignoreAiMessage}>
                        Ignore Message
                      </button>
                    </div>
                  </div>
                  {visibleAiPredictions[selectedPatient.id] ? (
                    <div className="doctor-icu-ai-grid">
                      <div className="doctor-icu-ai-item">
                        <span>Current Condition</span>
                        <strong>{selectedPatient.aiSupport.currentCondition}</strong>
                      </div>
                      <div className="doctor-icu-ai-item">
                        <span>Survival Outlook</span>
                        <strong>{selectedPatient.aiSupport.survivalPrediction}</strong>
                      </div>
                      <div className="doctor-icu-ai-item">
                        <span>Priority</span>
                        <strong>{selectedPatient.aiSupport.priority}</strong>
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : null}

              <div className="doctor-icu-monitor-grid">
                {[
                  ['Heart Rate', selectedPatient.vitals.heartRate, HeartPulse],
                  ['Blood Pressure', selectedPatient.vitals.bloodPressure, Activity],
                  ['Oxygen Saturation', selectedPatient.vitals.oxygenSaturation, Wind],
                  ['Temperature', selectedPatient.vitals.temperature, Thermometer],
                  ['Respiratory Rate', selectedPatient.vitals.respiratoryRate, Activity],
                ].map(([label, value, icon]) => {
                  const Icon = icon;
                  return (
                  <article key={label} className="doctor-icu-monitor-card">
                    <div className="doctor-icu-monitor-card__head">
                      <Icon size={18} />
                      <span>{label}</span>
                    </div>
                    <strong>{value}</strong>
                  </article>
                  );
                })}
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="empty-state">
          <div className="empty-text">No admitted ICU patients available for monitoring.</div>
        </div>
      )}
    </section>
  );
}
