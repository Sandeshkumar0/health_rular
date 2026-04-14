import {
  DEFAULT_PATIENT_CLINICAL_DECISION,
  PATIENT_ICD_WORKFLOW_SCENARIOS,
  PATIENT_SYMPTOM_ICU_SCENARIOS,
} from '../shared/patientSymptomIcuMock';

const normalizeText = (value = '') => value.toLowerCase().trim();

function resolveScenario(symptoms = '') {
  const normalized = normalizeText(symptoms);
  return (
    PATIENT_SYMPTOM_ICU_SCENARIOS.find((scenario) =>
      scenario.keywords.some((keyword) => normalized.includes(keyword)),
    ) || PATIENT_SYMPTOM_ICU_SCENARIOS.find((scenario) => scenario.id === 'respiratory-infection')
  );
}

function deriveAdmission(severity) {
  if (severity === 'Severe') {
    return {
      admissionRequired: true,
      admissionLabel: 'Admitted',
    };
  }

  return {
    admissionRequired: false,
    admissionLabel: 'OPD',
  };
}

function deriveInsurance({ admissionRequired, cause }) {
  const normalizedCause = normalizeText(cause);

  if (!admissionRequired) {
    return {
      insuranceStatus: 'Rejected',
      reason: 'Insurance rejected because admission is not required for OPD care.',
    };
  }

  if (normalizedCause.includes('alcohol')) {
    return {
      insuranceStatus: 'Rejected',
      reason: 'Insurance rejected because alcohol-related admissions are excluded in this mock workflow.',
    };
  }

  return {
    insuranceStatus: 'Approved',
    reason: 'Insurance approved because the patient qualifies for admission support.',
  };
}

export function buildDoctorDiagnosisSync({ diagnosis, icdCode, severity, doctorName, notes }) {
  return {
    diagnosis: diagnosis || 'Doctor diagnosis pending',
    icd10Code: icdCode || 'R69',
    severity: severity || 'Moderate',
    doctorName: doctorName || 'MESYS Doctor',
    notes: notes || '',
    updatedAt: new Date().toISOString(),
  };
}

export function mergePatientClinicalDecision(currentDecision = {}, doctorDiagnosisSync = null) {
  return {
    ...DEFAULT_PATIENT_CLINICAL_DECISION,
    ...currentDecision,
    doctorDiagnosisSync: doctorDiagnosisSync || currentDecision?.doctorDiagnosisSync || null,
  };
}

export async function predictInsuranceClaimFromDoctorIcd({ currentDecision, activeProfile }) {
  const doctorIcdCode = currentDecision?.doctorDiagnosisSync?.icd10Code?.trim();
  const profileIcdCode = activeProfile?.patientClinicalDecision?.doctorDiagnosisSync?.icd10Code?.trim();
  const resolvedIcdCode = doctorIcdCode || profileIcdCode || currentDecision?.icd10Code || '';
  const matchedScenario =
    PATIENT_ICD_WORKFLOW_SCENARIOS[resolvedIcdCode] ||
    (resolvedIcdCode ? null : null);

  const fallbackProfileDecision = activeProfile?.patientClinicalDecision || {};
  const profileDoctorSync = fallbackProfileDecision.doctorDiagnosisSync || {};
  const source = matchedScenario || {
    disease: currentDecision?.doctorDiagnosisSync?.diagnosis || fallbackProfileDecision.disease || 'Doctor ICD workflow pending',
    icd10Code: resolvedIcdCode || fallbackProfileDecision.icd10Code || currentDecision?.icd10Code || '',
    severity: currentDecision?.doctorDiagnosisSync?.severity || fallbackProfileDecision.severity || 'Moderate',
    cause: fallbackProfileDecision.cause || 'clinical review',
    admissionRequired:
      typeof fallbackProfileDecision.admissionRequired === 'boolean' ? fallbackProfileDecision.admissionRequired : false,
    admissionLabel: fallbackProfileDecision.admissionLabel || 'OPD',
    insuranceStatus: fallbackProfileDecision.insuranceStatus || 'Pending',
    reason:
      fallbackProfileDecision.reason ||
      'Insurance decision will follow once a supported doctor ICD-10 code is available.',
    icuRequired: Boolean(fallbackProfileDecision.icuRequired),
    icuVitals: fallbackProfileDecision.icuVitals || null,
  };

  return new Promise((resolve) => {
    window.setTimeout(() => {
      resolve({
        ...DEFAULT_PATIENT_CLINICAL_DECISION,
        ...currentDecision,
        ...source,
        submittedSymptoms:
          currentDecision?.submittedSymptoms ||
          fallbackProfileDecision.submittedSymptoms ||
          activeProfile?.chatbotSummary?.symptoms ||
          '',
        disease:
          currentDecision?.doctorDiagnosisSync?.diagnosis ||
          profileDoctorSync.diagnosis ||
          source.disease,
        icd10Code: resolvedIcdCode || source.icd10Code,
        severity:
          matchedScenario?.severity ||
          currentDecision?.doctorDiagnosisSync?.severity ||
          profileDoctorSync.severity ||
          source.severity,
        doctorDiagnosisSync: currentDecision?.doctorDiagnosisSync || profileDoctorSync || null,
        updatedAt: new Date().toISOString(),
      });
    }, 450);
  });
}

export async function analyzePatientSymptomIcuCase({ symptoms, currentDecision }) {
  const scenario = resolveScenario(symptoms);
  const admission = deriveAdmission(scenario.severity);
  const insurance = deriveInsurance({
    admissionRequired: admission.admissionRequired,
    cause: scenario.cause,
  });

  const payload = {
    ...DEFAULT_PATIENT_CLINICAL_DECISION,
    ...currentDecision,
    submittedSymptoms: symptoms,
    disease: scenario.disease,
    icd10Code: scenario.icd10Code,
    severity: scenario.severity,
    admissionRequired: admission.admissionRequired,
    admissionLabel: admission.admissionLabel,
    insuranceStatus: insurance.insuranceStatus,
    reason: insurance.reason,
    cause: scenario.cause,
    icuRequired: admission.admissionRequired && Boolean(scenario.icuRequired),
    icuVitals: admission.admissionRequired && scenario.icuRequired ? scenario.vitals : null,
    updatedAt: new Date().toISOString(),
  };

  return new Promise((resolve) => {
    window.setTimeout(() => {
      resolve(payload);
    }, 450);
  });
}
