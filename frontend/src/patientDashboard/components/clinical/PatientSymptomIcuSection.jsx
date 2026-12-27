import { useMemo, useState } from 'react';
import { Activity, BadgeAlert, Building2, ClipboardPlus, ShieldCheck, Stethoscope } from 'lucide-react';
import { usePatientData } from '../../../shared/usePatientData';
import {
  predictInsuranceClaimFromDoctorIcd,
} from '../../../services/patientSymptomIcuApi';

export default function PatientSymptomIcuSection() {
  const { data, updateData } = usePatientData();
  const [predictingClaim, setPredictingClaim] = useState(false);

  const decision = useMemo(
    () => data.patientClinicalDecision || {},
    [data.patientClinicalDecision],
  );
  const activeProfile = useMemo(
    () =>
      (data.patientProfiles || []).find((profile) => profile.id === data.activePatientProfileId) ||
      null,
    [data.activePatientProfileId, data.patientProfiles],
  );
  const doctorSync = decision.doctorDiagnosisSync;
  const resolvedIcdCode = doctorSync?.icd10Code || decision.icd10Code;
  const resolvedDisease = doctorSync?.diagnosis || decision.disease;
  const resolvedSeverity = decision.severity || doctorSync?.severity;
  const canPredictClaim = Boolean(doctorSync?.icd10Code);

  const handlePredictClaim = async () => {
    if (!canPredictClaim) return;
    setPredictingClaim(true);
    const result = await predictInsuranceClaimFromDoctorIcd({
      currentDecision: decision,
      activeProfile,
    });

    updateData((current) => ({
      ...current,
      patientClinicalDecision: {
        ...result,
      },
    }));
    setPredictingClaim(false);
  };

  return (
    <section className="card patient-symptom-icu-section">
      <div className="sec-hdr">
        <div>
          <h1 className="sec-title">Patient Symptom + ICD + Admission + Insurance + ICU Monitor</h1>
          <div className="sec-sub">Review the recorded diagnosis and run a demo coverage estimate.</div>
        </div>
      </div>

      {activeProfile ? (
        <div className="patient-symptom-icu-grid">
          <div className="patient-symptom-icu-panel">
            <div className="card-title">Active Patient Workflow</div>
            <div className="patient-symptom-sync-card">
              <div className="record-row">
                <span className="record-key">Profile:</span>
                <span className="record-val">{activeProfile.patient?.name}{activeProfile.label ? ` - ${activeProfile.label}` : ''}</span>
              </div>
              <div className="record-row">
                <span className="record-key">Doctor ICD-10 Received:</span>
                <span className="record-val">{doctorSync?.icd10Code || activeProfile.patientClinicalDecision?.doctorDiagnosisSync?.icd10Code || 'Awaiting doctor ICD sync'}</span>
              </div>
              <div className="record-row">
                <span className="record-key">Doctor Diagnosis:</span>
                <span className="record-val">{doctorSync?.diagnosis || activeProfile.patientClinicalDecision?.doctorDiagnosisSync?.diagnosis || 'Awaiting doctor diagnosis sync'}</span>
              </div>
            </div>
            <div className="record-actions mt-12">
              <button className="btn btn-primary btn-sm" onClick={handlePredictClaim} disabled={predictingClaim || !canPredictClaim}>
                {predictingClaim ? 'Predicting Claim...' : 'Predict Insurance Claim'}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <div className="patient-symptom-icu-grid">
        <div className="patient-symptom-icu-panel">
          <div className="card-title">Clinical Output</div>
          <div className="patient-symptom-icu-result-grid">
            <div className="patient-symptom-icu-item">
              <Stethoscope size={16} />
              <div>
                <span>Disease</span>
                <strong>{resolvedDisease || 'Awaiting symptom submission'}</strong>
              </div>
            </div>
            <div className="patient-symptom-icu-item">
              <ClipboardPlus size={16} />
              <div>
                <span>ICD-10 Code</span>
                <strong>{resolvedIcdCode || 'Awaiting output'}</strong>
              </div>
            </div>
            <div className="patient-symptom-icu-item">
              <BadgeAlert size={16} />
              <div>
                <span>Severity</span>
                <strong>{resolvedSeverity || 'Not classified'}</strong>
              </div>
            </div>
            <div className="patient-symptom-icu-item">
              <Building2 size={16} />
              <div>
                <span>Admission Required</span>
                <strong>{decision.admissionRequired ? 'Yes' : decision.admissionLabel ? 'No' : 'Pending'}</strong>
              </div>
            </div>
            <div className="patient-symptom-icu-item">
              <ShieldCheck size={16} />
              <div>
                <span>Insurance Status</span>
                <strong>{decision.insuranceStatus || 'Pending'}</strong>
              </div>
            </div>
            <div className="patient-symptom-icu-item">
              <Activity size={16} />
              <div>
                <span>Reason</span>
                <strong>{decision.reason || 'No coverage decision yet.'}</strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="patient-symptom-icu-grid">
        <div className="patient-symptom-icu-panel">
          <div className="card-title">Doctor Prescription Integration</div>
          <div className="patient-symptom-sync-card">
            <div className="record-row">
              <span className="record-key">Doctor Diagnosis:</span>
              <span className="record-val">{doctorSync?.diagnosis || 'No doctor diagnosis synced yet'}</span>
            </div>
            <div className="record-row">
              <span className="record-key">Doctor ICD-10:</span>
              <span className="record-val">{doctorSync?.icd10Code || 'No ICD-10 received from doctor side yet'}</span>
            </div>
            <div className="record-row">
              <span className="record-key">Doctor Severity:</span>
              <span className="record-val">{doctorSync?.severity || 'Pending sync'}</span>
            </div>
          </div>
        </div>

        {decision.admissionRequired && decision.icuRequired ? (
          <div className="patient-symptom-icu-panel">
            <div className="card-title">ICU Vitals Section</div>
            <div className="patient-icu-vitals-grid">
              {[
                ['Heart Rate', decision.icuVitals?.heartRate],
                ['Blood Pressure', decision.icuVitals?.bloodPressure],
                ['Oxygen Saturation', decision.icuVitals?.oxygenSaturation],
                ['Temperature', decision.icuVitals?.temperature],
                ['Respiratory Rate', decision.icuVitals?.respiratoryRate],
              ].map(([label, value]) => (
                <div key={label} className="patient-icu-vital-card">
                  <span>{label}</span>
                  <strong>{value}</strong>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
