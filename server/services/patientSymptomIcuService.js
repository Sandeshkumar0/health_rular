const SCENARIOS = [
  {
    keywords: ['heart attack', 'chest pain', 'crushing pain', 'left arm', 'breathless'],
    disease: 'Acute Coronary Syndrome',
    icd10Code: 'I21.9',
    severity: 'Severe',
    cause: 'cardiac event',
    icuRequired: true,
    vitals: {
      heartRate: '128 bpm',
      bloodPressure: '90/60 mmHg',
      oxygenSaturation: '89%',
      temperature: '99.4 F',
      respiratoryRate: '30 /min',
    },
  },
  {
    keywords: ['alcohol', 'drinking', 'intoxication'],
    disease: 'Alcohol-related Gastritis',
    icd10Code: 'K29.2',
    severity: 'Moderate',
    cause: 'alcohol use',
    icuRequired: false,
    vitals: {
      heartRate: '98 bpm',
      bloodPressure: '124/84 mmHg',
      oxygenSaturation: '98%',
      temperature: '98.4 F',
      respiratoryRate: '18 /min',
    },
  },
  {
    keywords: ['fever', 'cough', 'throat', 'cold'],
    disease: 'Upper Respiratory Tract Infection',
    icd10Code: 'J06.9',
    severity: 'Mild',
    cause: 'viral infection',
    icuRequired: false,
    vitals: {
      heartRate: '84 bpm',
      bloodPressure: '118/76 mmHg',
      oxygenSaturation: '98%',
      temperature: '99.1 F',
      respiratoryRate: '17 /min',
    },
  },
];

const normalizeText = (value = '') => String(value).toLowerCase().trim();

function resolveScenario(symptoms = '') {
  const normalized = normalizeText(symptoms);
  return (
    SCENARIOS.find((scenario) => scenario.keywords.some((keyword) => normalized.includes(keyword))) ||
    SCENARIOS[SCENARIOS.length - 1]
  );
}

function deriveAdmission(severity) {
  return severity === 'Severe'
    ? { admissionRequired: true, admissionLabel: 'Admitted' }
    : { admissionRequired: false, admissionLabel: 'OPD' };
}

function deriveInsurance(admissionRequired, cause) {
  if (!admissionRequired) {
    return {
      insuranceStatus: 'Rejected',
      reason: 'Insurance rejected because admission is not required for OPD care.',
    };
  }

  if (normalizeText(cause).includes('alcohol')) {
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

function analyzePatientSymptomCase(symptoms = '') {
  const scenario = resolveScenario(symptoms);
  const admission = deriveAdmission(scenario.severity);
  const insurance = deriveInsurance(admission.admissionRequired, scenario.cause);

  return {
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
  };
}

module.exports = {
  analyzePatientSymptomCase,
};
