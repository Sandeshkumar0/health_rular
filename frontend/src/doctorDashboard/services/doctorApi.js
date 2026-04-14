import { getHealthData } from '../../shared/healthStore';
import { downloadProfessionalPrescriptionPdf } from '../../shared/pdfUtils';

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const asNumber = (value) => Number.parseFloat(value || 0);

const isHighBp = (vitals) => asNumber(vitals.sbp) >= 140 || asNumber(vitals.dbp) >= 90;
const isLowSpO2 = (vitals) => asNumber(vitals.spo2) < 94;
const isHighTemp = (vitals) => asNumber(vitals.temp) >= 100.4;

const detectTrend = (history, key) => {
  if (!history || history.length < 2) return 'Stable';
  const first = asNumber(history[history.length - 1][key]);
  const latest = asNumber(history[0][key]);
  if (latest > first + 2) return 'Increasing';
  if (latest < first - 2) return 'Decreasing';
  return 'Stable';
};

// Comprehensive dummy data generator for patient cases
function generatePatientDummyData(appointment) {
  const patientId = appointment.patientId;
  const hash = patientId.charCodeAt(patientId.length - 1) * patientId.charCodeAt(0);

  // Generate realistic vitals based on patient condition
  const vitalsHistory = [
    {
      date: new Date().toLocaleDateString('en-IN'),
      temp: 98.2 + (hash % 2),
      sbp: 120 + (hash % 30),
      dbp: 78 + (hash % 20),
      pulse: 72 + (hash % 18),
      spo2: 95 + (hash % 5),
      weight: 65 + (hash % 15),
      bmi: 23 + (hash % 5),
    },
    {
      date: '2 days ago',
      temp: 97.9 + (hash % 2),
      sbp: 118 + (hash % 30),
      dbp: 76 + (hash % 20),
      pulse: 70 + (hash % 18),
      spo2: 96 + (hash % 4),
      weight: 65.2 + (hash % 15),
      bmi: 23.1 + (hash % 5),
    },
    {
      date: '5 days ago',
      temp: 97.8 + (hash % 2),
      sbp: 115 + (hash % 30),
      dbp: 75 + (hash % 20),
      pulse: 68 + (hash % 18),
      spo2: 97 + (hash % 3),
      weight: 65.5 + (hash % 15),
      bmi: 23.2 + (hash % 5),
    },
    {
      date: '1 week ago',
      temp: 98.0 + (hash % 2),
      sbp: 112 + (hash % 30),
      dbp: 73 + (hash % 20),
      pulse: 66 + (hash % 18),
      spo2: 97 + (hash % 3),
      weight: 65.8 + (hash % 15),
      bmi: 23.3 + (hash % 5),
    },
  ];

  // Previous prescriptions
  const prescriptions = [
    {
      id: `RX-${patientId}-001`,
      date: '2026-04-02',
      doctor: 'Dr. Aryan Sharma',
      medicines: ['Aspirin 75mg', 'Atorvastatin 20mg', 'Lisinopril 5mg'],
      instructions: 'Take one tablet daily after breakfast with water',
      diagnosis: 'Hypertension and dyslipidemia',
    },
    {
      id: `RX-${patientId}-002`,
      date: '2026-03-28',
      doctor: 'Dr. Rajesh Patel',
      medicines: ['Amlodipine 5mg', 'Metformin 500mg'],
      instructions: 'Take one tablet twice daily',
      diagnosis: 'Hypertension with pre-diabetes',
    },
  ];

  // Lab reports
  const labs = [
    {
      id: `LAB-${patientId}-001`,
      name: 'Complete Blood Count (CBC)',
      date: '2026-03-25',
      file: 'CBC_Report_Mar2026.pdf',
      fileUrl: '#',
      results: 'Normal - WBC 7.2, RBC 4.5, Hgb 13.2',
    },
    {
      id: `LAB-${patientId}-002`,
      name: 'Lipid Profile',
      date: '2026-03-20',
      file: 'LipidProfile_Mar2026.pdf',
      fileUrl: '#',
      results: 'Total Cholesterol 215 mg/dL - Borderline High',
    },
    {
      id: `LAB-${patientId}-003`,
      name: 'Blood Glucose (Fasting)',
      date: '2026-03-15',
      file: 'BloodGlucose_Mar2026.pdf',
      fileUrl: '#',
      results: 'Fasting: 108 mg/dL - Impaired Fasting Glucose',
    },
    {
      id: `LAB-${patientId}-004`,
      name: 'ECG Report',
      date: '2026-03-10',
      file: 'ECG_Mar2026.pdf',
      fileUrl: '#',
      results: 'Normal sinus rhythm, no acute changes',
    },
  ];

  const imagingReports = [
    {
      id: `IMG-${patientId}-001`,
      imagingType: 'X-ray Chest',
      reportUrl: '#',
      date: '2026-03-08',
    },
    {
      id: `IMG-${patientId}-002`,
      imagingType: 'CT Scan Thorax',
      reportUrl: '#',
      date: '2026-03-01',
    },
  ];

  // Previous consultation notes
  const records = [
    {
      id: `CONS-${patientId}-001`,
      date: '2026-04-02',
      doctor: 'Dr. Aryan Sharma',
      diagnosis: 'Follow-up consultation for Hypertension',
      icd10Code: 'I10',
      summary: 'Patient BP well controlled on current medication. Continue current regimen.',
      medicines: ['Aspirin 75mg daily', 'Atorvastatin 20mg daily'],
      admissionDetails: {
        admitted: false,
        wardType: 'OPD',
        icuRequired: false,
        dischargeSummaryReference: `DS-${patientId}-001`,
      },
    },
    {
      id: `CONS-${patientId}-002`,
      date: '2026-03-20',
      doctor: 'Dr. Rajesh Patel',
      diagnosis: 'Hypertension with dyslipidemia management',
      icd10Code: 'E78.5',
      summary: 'Patient compliant with medications. Lipid profile shows borderline high cholesterol.',
      medicines: ['Amlodipine 5mg', 'Metformin 500mg'],
      admissionDetails: {
        admitted: false,
        wardType: 'OPD',
        icuRequired: false,
        dischargeSummaryReference: `DS-${patientId}-002`,
      },
    },
  ];

  return {
    basicInfo: {
      resourceType: 'Patient',
      name: appointment.patientName,
      age: appointment.age,
      gender: appointment.gender,
      appointmentReason: appointment.reason,
      patientId: appointment.patientId,
      phone: '98' + String(hash).padStart(8, '0'),
      email: `patient.${hash}@hospital.com`,
      address: 'New Delhi, India',
      bloodGroup: ['A+', 'B+', 'O+', 'AB+'][hash % 4],
      emergencyContact: 'Family Member - 9876543210',
      abhaId: `${appointment.patientId.replace(/[^A-Z0-9]/gi, '').slice(-8)}-ABHA-01`,
      allergies: {
        drugAllergies: ['Penicillin'],
        foodAllergies: ['Peanuts'],
        severity: 'Moderate',
      },
      insurance: {
        provider: 'Ayushman Bharat PM-JAY',
        policyNumber: `PMJAY-${appointment.patientId.replace(/[^A-Z0-9]/gi, '').slice(-6)}`,
        coverageDetails: 'Consultation, diagnostics, and medically necessary admissions',
        claimStatus: 'Pending',
      },
      consent: {
        dataSharingConsentStatus: 'Granted',
        shared_with: ['MESYS Doctor Console', 'MESYS EHR Cloud'],
      },
      fhir: {
        resourceType: 'Patient',
        identifier: [
          { system: 'https://healthid.ndhm.gov.in', value: `${appointment.patientId.replace(/[^A-Z0-9]/gi, '').slice(-8)}-ABHA-01` },
          { system: 'https://mesys.local/patient-id', value: appointment.patientId },
        ],
      },
    },
    vitals: vitalsHistory[0],
    vitalsHistory: vitalsHistory,
    records: records,
    prescriptions: prescriptions,
    labs: labs,
    imagingReports,
    chatbotSummary: {
      severity: appointment.chatbotSeverity || 'Moderate',
      symptoms: appointment.reason,
      alerts: [],
      riskFactors: appointment.age > 40 ? ['Age > 40', 'Hypertension'] : ['Low risk'],
    },
  };
}

async function fetchWithFallback(url, fallback) {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error('API unavailable');
    return response.json();
  } catch {
    await delay(350);
    return fallback();
  }
}

export async function fetchPatientCaseData(appointment) {
  // Generate comprehensive dummy data
  const dummyData = generatePatientDummyData(appointment);
  
  // Simulate API delay
  await delay(300);
  
  return dummyData;
}

export function buildAiDoctorInsights(patientCase) {
  const vitals = patientCase.vitals || {};
  const summary = patientCase.chatbotSummary || {};
  const symptoms = `${summary.symptoms || ''} ${patientCase.basicInfo.appointmentReason || ''}`.toLowerCase();

  const riskAlerts = [];
  if (isHighBp(vitals) && symptoms.includes('chest')) {
    riskAlerts.push('High BP with chest symptoms detected. Consider urgent cardiac evaluation.');
  }
  if (isLowSpO2(vitals)) {
    riskAlerts.push('Low oxygen level detected. Pulmonary/cardiac compromise risk present.');
  }
  if (isHighTemp(vitals)) {
    riskAlerts.push('High temperature detected. Evaluate for infection/inflammation.');
  }
  if (!patientCase.labs?.length) {
    riskAlerts.push('No lab report found in records. Baseline tests recommended.');
  }

  const suggestedTests = ['CBC', 'ECG'];
  if (symptoms.includes('chest')) suggestedTests.push('Troponin', 'Chest X-Ray');
  if (isHighBp(vitals)) suggestedTests.push('Renal Function Test');

  const possibleDiagnosis = symptoms.includes('chest')
    ? 'Possible cardiac strain vs reflux/anxiety overlap'
    : symptoms.includes('stomach')
      ? 'Likely gastritis / GI irritation'
      : 'General clinical review required';

  let riskScore = 18;
  if ((summary.severity || '').toLowerCase() === 'moderate') riskScore += 18;
  if ((summary.severity || '').toLowerCase() === 'severe') riskScore += 35;
  if (isHighBp(vitals)) riskScore += 22;
  if (isLowSpO2(vitals)) riskScore += 26;
  if (patientCase.records.length >= 3) riskScore += 8;
  riskScore = Math.min(100, riskScore);

  const trendAnalysis = {
    bloodPressure: detectTrend(patientCase.vitalsHistory, 'sbp'),
    weight: detectTrend(patientCase.vitalsHistory, 'weight'),
  };

  return {
    possibleDiagnosis,
    riskAlerts,
    suggestedTests: [...new Set(suggestedTests)],
    trendAnalysis,
    riskScore,
    emergency: riskScore >= 75 || ((summary.severity || '').toLowerCase() === 'severe' && isLowSpO2(vitals)),
  };
}

export async function generatePrescriptionPdf({ doctorName, patientName, diagnosis, medicines, notes }) {
  downloadProfessionalPrescriptionPdf({
    fileName: `prescription-${Date.now()}.pdf`,
    hospitalName: 'MESYS Hospital',
    hospitalTagline: 'District Health Center, Rural Zone - 562110',
    doctorName: doctorName || 'Dr. MESYS Doctor',
    patientName: patientName || 'Patient',
    date: new Date().toLocaleDateString('en-IN'),
    diagnosis: diagnosis || 'General diagnosis',
    complaints: notes || diagnosis || 'Follow-up consultation',
    observations: notes || 'Clinical observations noted.',
    investigations: 'As needed',
    medicines: medicines || 'General medication plan',
    icdCode: 'A09',
    signatureName: (doctorName || 'Dr. MESYS Doctor').replace(/^Dr\\.?\\s*/i, ''),
  });
}
