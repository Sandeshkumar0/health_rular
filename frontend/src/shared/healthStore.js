import { APPOINTMENTS_DATA, PATIENT, PATIENT_PROFILES, RECORDS, VITALS_HISTORY } from '../patientDashboard/data/mockData';
import { INITIAL_AMBULANCES } from '../data/mockData';
import { DEFAULT_PATIENT_CLINICAL_DECISION } from './patientSymptomIcuMock';

// Single source of truth for client-side state hydration and persistence.
// Versioned key helps us migrate safely when schema changes.
const STORAGE_KEY = 'mesys_health_data_v1';
const UPDATE_EVENT = 'mesys-health-data-updated';

// Baseline inventory model ensures all pharmacies expose a comparable medicine set.
// This avoids null checks in stock comparison flows across Patient/Pharmacy/Admin views.
const DEFAULT_PHARMACY_INVENTORY = {
  'Paracetamol 500mg': 0,
  'Aspirin 75mg': 0,
  'Pantoprazole 40mg': 0,
  'Azithromycin 500mg': 0,
  'Montelukast 10mg': 0,
  'ORS': 0,
  'Salbutamol Inhaler': 0,
  'Metformin 500mg': 0,
  'Amlodipine 5mg': 0,
};

// Baseline pricing enables deterministic "estimated total" comparisons even when
// a specific pharmacy has not explicitly priced a medicine yet.
const DEFAULT_PHARMACY_PRICING = {
  'Paracetamol 500mg': 18,
  'Aspirin 75mg': 42,
  'Pantoprazole 40mg': 56,
  'Azithromycin 500mg': 95,
  'Montelukast 10mg': 72,
  ORS: 24,
  'Salbutamol Inhaler': 180,
  'Metformin 500mg': 64,
  'Amlodipine 5mg': 58,
};

// Seed pharmacies represent the demo network used by Doctor -> Pharmacy routing logic.
const DEFAULT_PHARMACIES = [
  {
    id: 'PHARM-001',
    name: 'City Care Pharmacy',
    location: 'Bhubaneswar, Odisha',
    distanceKm: 1.8,
    inventory: {
      ...DEFAULT_PHARMACY_INVENTORY,
      'Paracetamol 500mg': 42,
      'Aspirin 75mg': 25,
      'Pantoprazole 40mg': 19,
      'ORS': 31,
      'Salbutamol Inhaler': 9,
    },
    pricing: {
      ...DEFAULT_PHARMACY_PRICING,
      'Paracetamol 500mg': 20,
      'Aspirin 75mg': 45,
      'Pantoprazole 40mg': 58,
      ORS: 26,
      'Salbutamol Inhaler': 182,
    },
  },
  {
    id: 'PHARM-002',
    name: 'MediPlus Pharmacy',
    location: 'Patia, Bhubaneswar',
    distanceKm: 3.4,
    inventory: {
      ...DEFAULT_PHARMACY_INVENTORY,
      'Paracetamol 500mg': 12,
      'Azithromycin 500mg': 14,
      'Montelukast 10mg': 18,
      'Metformin 500mg': 22,
      'Amlodipine 5mg': 16,
    },
    pricing: {
      ...DEFAULT_PHARMACY_PRICING,
      'Paracetamol 500mg': 17,
      'Azithromycin 500mg': 88,
      'Montelukast 10mg': 70,
      'Metformin 500mg': 62,
      'Amlodipine 5mg': 55,
    },
  },
  {
    id: 'PHARM-003',
    name: 'HealthKart Pharmacy',
    location: 'Saheed Nagar, Bhubaneswar',
    distanceKm: 2.6,
    inventory: {
      ...DEFAULT_PHARMACY_INVENTORY,
      'Paracetamol 500mg': 26,
      'Aspirin 75mg': 0,
      'Pantoprazole 40mg': 11,
      'Salbutamol Inhaler': 7,
      'Metformin 500mg': 13,
    },
    pricing: {
      ...DEFAULT_PHARMACY_PRICING,
      'Paracetamol 500mg': 19,
      'Aspirin 75mg': 40,
      'Pantoprazole 40mg': 54,
      'Salbutamol Inhaler': 174,
      'Metformin 500mg': 60,
    },
  },
  {
    id: 'PHARM-004',
    name: 'Apollo Local Pharmacy',
    location: 'Cuttack, Odisha',
    distanceKm: 18.2,
    inventory: {
      ...DEFAULT_PHARMACY_INVENTORY,
      'Paracetamol 500mg': 40,
      'Aspirin 75mg': 34,
      'Pantoprazole 40mg': 24,
      'Azithromycin 500mg': 10,
      'Montelukast 10mg': 9,
      'ORS': 21,
      'Metformin 500mg': 17,
      'Amlodipine 5mg': 20,
    },
    pricing: {
      ...DEFAULT_PHARMACY_PRICING,
      'Paracetamol 500mg': 21,
      'Aspirin 75mg': 48,
      'Pantoprazole 40mg': 60,
      'Azithromycin 500mg': 100,
      'Montelukast 10mg': 76,
      ORS: 28,
      'Metformin 500mg': 67,
      'Amlodipine 5mg': 61,
    },
  },
];

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function normalizeAmbulanceFleet(fleet = []) {
  const source = Array.isArray(fleet) && fleet.length ? fleet : INITIAL_AMBULANCES;
  return source.map((ambulance) => ({
    ...ambulance,
    status: ambulance.status || 'Available',
    assignedAlertId: ambulance.assignedAlertId || null,
    lastUpdatedAt: ambulance.lastUpdatedAt || '',
  }));
}

function buildInsuranceDefaults(profile = {}) {
  if ((profile.label || '').toLowerCase().includes('alcohol')) {
    return {
      provider: 'Ayushman Bharat PM-JAY',
      policyNumber: 'PMJAY-ALC-90210',
      coverageDetails: 'Inpatient liver stabilization with exclusion review',
      claimStatus: 'Rejected',
    };
  }

  if ((profile.label || '').toLowerCase().includes('kidney')) {
    return {
      provider: 'Ayushman Bharat PM-JAY',
      policyNumber: 'PMJAY-KID-77881',
      coverageDetails: 'Renal admission, ICU monitoring, nephrology consult cover',
      claimStatus: 'Approved',
    };
  }

  return {
    provider: 'Ayushman Bharat PM-JAY',
    policyNumber: 'PMJAY-LIV-44321',
    coverageDetails: 'OPD liver evaluation with limited diagnostics',
    claimStatus: 'Pending',
  };
}

function buildConsentDefaults(profile = {}) {
  return {
    dataSharingConsentStatus: 'Granted',
    shared_with: ['MESYS EHR Cloud', 'Treating Doctor', profile.patientLocation || profile.patient?.city || 'Primary Care Unit'],
  };
}

function buildAllergyDefaults(profile = {}) {
  if ((profile.label || '').toLowerCase().includes('kidney')) {
    return {
      drugAllergies: ['NSAIDs'],
      foodAllergies: ['Excess salt diet'],
      severity: 'High',
    };
  }

  return {
    drugAllergies: ['Penicillin'],
    foodAllergies: ['Peanuts'],
    severity: 'Moderate',
  };
}

function buildImagingDefaults(profile = {}) {
  if ((profile.label || '').toLowerCase().includes('kidney')) {
    return [
      {
        id: `${profile.id}-img-1`,
        type: 'CT Scan Abdomen',
        reportUrl: '/reports/ct-kidney-followup.pdf',
        date: '2026-04-02',
      },
      {
        id: `${profile.id}-img-2`,
        type: 'MRI Abdomen',
        reportUrl: '/reports/mri-kidney-review.pdf',
        date: '2026-03-19',
      },
    ];
  }

  return [
    {
      id: `${profile.id}-img-1`,
      type: 'X-ray Abdomen',
      reportUrl: '/reports/xray-liver-screening.pdf',
      date: '2026-04-01',
    },
  ];
}

function withEhrPatientFields(patient = {}, profile = {}) {
  const abhaId = patient.abhaId || `${String(patient.id || 'MESYS').replace(/[^A-Z0-9]/gi, '').slice(-8)}-ABHA-01`;
  return {
    resourceType: patient.resourceType || 'Patient',
    abhaId,
    allergies: patient.allergies || buildAllergyDefaults(profile),
    insurance: patient.insurance || buildInsuranceDefaults(profile),
    consent: patient.consent || buildConsentDefaults(profile),
    fhir: patient.fhir || {
      resourceType: 'Patient',
      identifier: [
        { system: 'https://healthid.ndhm.gov.in', value: abhaId },
        { system: 'https://mesys.local/patient-id', value: patient.id || 'MESYS-PATIENT' },
      ],
    },
    ...patient,
  };
}

function withVisitEhrFields(records = [], profile = {}) {
  return records.map((record, index) => ({
    ...record,
    icd10Code:
      record.icd10Code ||
      profile.patientClinicalDecision?.doctorDiagnosisSync?.icd10Code ||
      profile.patientClinicalDecision?.icd10Code ||
      'R69',
    admissionDetails: record.admissionDetails || {
      admitted: Boolean(profile.patientClinicalDecision?.admissionRequired),
      wardType: profile.patientClinicalDecision?.icuRequired ? 'ICU' : profile.patientClinicalDecision?.admissionRequired ? 'General Ward' : 'OPD',
      icuRequired: Boolean(profile.patientClinicalDecision?.icuRequired),
      dischargeSummaryReference: `DS-${String(profile.patient?.id || 'PAT').replace(/[^A-Z0-9]/gi, '').slice(-6)}-${index + 1}`,
    },
  }));
}

function normalizePatientProfiles(profiles = []) {
  const source = Array.isArray(profiles) && profiles.length ? profiles : PATIENT_PROFILES;
  return source.map((profile) => ({
    ...profile,
    patient: withEhrPatientFields({ ...(profile.patient || {}) }, profile),
    records: withVisitEhrFields(Array.isArray(profile.records) ? profile.records : [], profile),
    vitalsHistory: Array.isArray(profile.vitalsHistory) ? profile.vitalsHistory : [],
    appointments: Array.isArray(profile.appointments) ? profile.appointments : clone(APPOINTMENTS_DATA),
    prescriptions: Array.isArray(profile.prescriptions) ? profile.prescriptions : [],
    labReports: Array.isArray(profile.labReports) ? profile.labReports : [],
    imagingReports: Array.isArray(profile.imagingReports) ? profile.imagingReports : buildImagingDefaults(profile),
    dischargeSummaries: Array.isArray(profile.dischargeSummaries) ? profile.dischargeSummaries : [],
    chatbotSummary: { ...(profile.chatbotSummary || {}) },
    patientClinicalDecision: {
      ...DEFAULT_PATIENT_CLINICAL_DECISION,
      ...(profile.patientClinicalDecision || {}),
      doctorDiagnosisSync:
        profile.patientClinicalDecision?.doctorDiagnosisSync || DEFAULT_PATIENT_CLINICAL_DECISION.doctorDiagnosisSync,
    },
  }));
}

function getActiveProfile(profiles = [], activeProfileId) {
  return (
    profiles.find((profile) => profile.id === activeProfileId) ||
    profiles[0] || {
      patient: PATIENT,
      patientLocation: PATIENT.city,
      records: RECORDS,
      vitalsHistory: VITALS_HISTORY,
      appointments: APPOINTMENTS_DATA,
      prescriptions: [],
      labReports: [],
      imagingReports: [],
      dischargeSummaries: [],
      chatbotSummary: {},
      patientClinicalDecision: DEFAULT_PATIENT_CLINICAL_DECISION,
    }
  );
}

function applyProfileToRoot(data, profile) {
  return {
    ...data,
    patient: withEhrPatientFields(clone(profile.patient || PATIENT), profile),
    patientLocation: profile.patientLocation || profile.patient?.city || PATIENT.city,
    records: withVisitEhrFields(clone(profile.records || []), profile),
    vitalsHistory: clone(profile.vitalsHistory || []),
    appointments: clone(profile.appointments || APPOINTMENTS_DATA),
    prescriptions: clone(profile.prescriptions || []),
    labReports: clone(profile.labReports || []),
    imagingReports: clone(profile.imagingReports || []),
    dischargeSummaries: clone(profile.dischargeSummaries || []),
    chatbotSummary: clone(profile.chatbotSummary || {}),
    patientClinicalDecision: clone(profile.patientClinicalDecision || DEFAULT_PATIENT_CLINICAL_DECISION),
  };
}

function syncActiveRootToProfiles(baseData, profiles, previousState, activeProfileId) {
  if (!previousState || previousState.activePatientProfileId !== activeProfileId) {
    return profiles;
  }

  return profiles.map((profile) =>
    profile.id === activeProfileId
      ? {
          ...profile,
          patient: withEhrPatientFields(clone(baseData.patient || profile.patient), profile),
          patientLocation: baseData.patientLocation || profile.patientLocation,
          records: withVisitEhrFields(clone(baseData.records || profile.records || []), profile),
          vitalsHistory: clone(baseData.vitalsHistory || profile.vitalsHistory || []),
          appointments: clone(baseData.appointments || profile.appointments || []),
          prescriptions: clone(baseData.prescriptions || profile.prescriptions || []),
          labReports: clone(baseData.labReports || profile.labReports || []),
          imagingReports: clone(baseData.imagingReports || profile.imagingReports || buildImagingDefaults(profile)),
          dischargeSummaries: clone(baseData.dischargeSummaries || profile.dischargeSummaries || []),
          chatbotSummary: clone(baseData.chatbotSummary || profile.chatbotSummary || {}),
          patientClinicalDecision: {
            ...DEFAULT_PATIENT_CLINICAL_DECISION,
            ...(profile.patientClinicalDecision || {}),
            ...(baseData.patientClinicalDecision || {}),
            doctorDiagnosisSync:
              baseData.patientClinicalDecision?.doctorDiagnosisSync ||
              profile.patientClinicalDecision?.doctorDiagnosisSync ||
              null,
          },
        }
      : profile,
  );
}

// Canonical default domain snapshot used as fallback and schema guard.
const defaultData = {
  patient: PATIENT,
  patientLocation: PATIENT.city,
  records: RECORDS,
  vitalsHistory: VITALS_HISTORY,
  appointments: APPOINTMENTS_DATA,
  prescriptions: [
    { id: 1, date: '12 Mar 2026', doctor: 'Dr. A. Sharma', notes: 'Post-fever follow-up', file: 'prescription_mar26.pdf', fileUrl: '' },
    { id: 2, date: '05 Jan 2026', doctor: 'Dr. B. Mehta', notes: 'Asthma management', file: 'prescription_jan26.pdf', fileUrl: '' },
  ],
  labReports: [
    { id: 1, name: 'Complete Blood Count', date: '10 Mar 2026', file: 'cbc_mar26.pdf', fileUrl: '' },
    { id: 2, name: 'Chest X-Ray', date: '06 Jan 2026', file: 'xray_jan26.pdf', fileUrl: '' },
  ],
  imagingReports: [
    { id: 'img-1', type: 'X-ray Chest', reportUrl: '/reports/xray_jan26.pdf', date: '06 Jan 2026' },
    { id: 'img-2', type: 'CT Scan Chest', reportUrl: '/reports/ct_mar26.pdf', date: '18 Mar 2026' },
    { id: 'img-3', type: 'MRI Brain', reportUrl: '/reports/mri_feb26.pdf', date: '27 Feb 2026' },
  ],
  dischargeSummaries: [
    {
      id: 'DS-20260312',
      diagnosis: 'Viral Fever',
      doctor: 'A. Sharma',
      admissionDate: '10 Mar 2026',
      dischargeDate: '12 Mar 2026',
      conditionAtDischarge: 'Recovered and hemodynamically stable',
      dischargeAdvice: 'Paracetamol 500mg for 3 days, hydration, and rest',
      followUp: 'Review after 7 days',
      warningSigns: 'Return immediately if high fever, chest pain, or dehydration persists.',
    },
  ],
  chatbotSummary: {
    symptoms: 'Intermittent chest discomfort, mild breathlessness',
    severity: 'Moderate',
    causes: ['Acidity-related chest discomfort', 'Anxiety-related symptoms', 'Cardiac strain'],
    specialization: 'Cardiologist',
    summaryText:
      'Patient reported chest discomfort for 2 days, moderate severity, possible acidity or cardiac strain. Cardiologist consult advised.',
  },
  pharmacies: DEFAULT_PHARMACIES,
  ambulanceFleet: normalizeAmbulanceFleet(INITIAL_AMBULANCES),
  sosAlerts: [],
  activePharmacyId: 'PHARM-001',
  prescriptionRequests: [],
  doctorPrescriptionHistory: [],
  doctorDemoAppointmentStatuses: {},
  patientClinicalDecision: DEFAULT_PATIENT_CLINICAL_DECISION,
  patientProfiles: normalizePatientProfiles(PATIENT_PROFILES),
  activePatientProfileId: PATIENT_PROFILES[0]?.id || 'default-patient-profile',
};

// Defensive parse keeps storage corruption from crashing the app shell.
const safeParse = (raw) => {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

export function getDefaultHealthData() {
  // Deep clone to guarantee callers cannot mutate module-level defaults.
  return JSON.parse(
    JSON.stringify(
      applyProfileToRoot(defaultData, getActiveProfile(defaultData.patientProfiles, defaultData.activePatientProfileId)),
    ),
  );
}

function normalizePharmacies(pharmacies = []) {
  // Merge persisted values over current defaults so older payloads remain forward-compatible.
  const baseMap = new Map(DEFAULT_PHARMACIES.map((item) => [item.id, item]));
  const merged = (pharmacies.length ? pharmacies : DEFAULT_PHARMACIES).map((item) => {
    const base = baseMap.get(item.id) || {};
    return {
      ...base,
      ...item,
      inventory: {
        ...DEFAULT_PHARMACY_INVENTORY,
        ...(base.inventory || {}),
        ...(item.inventory || {}),
      },
      pricing: {
        ...DEFAULT_PHARMACY_PRICING,
        ...(base.pricing || {}),
        ...(item.pricing || {}),
      },
      distanceKm:
        typeof item.distanceKm === 'number'
          ? item.distanceKm
          : typeof base.distanceKm === 'number'
            ? base.distanceKm
            : 0,
    };
  });

  // Ensure default pharmacies remain available even if old storage missed them.
  for (const pharmacy of DEFAULT_PHARMACIES) {
    if (!merged.some((entry) => entry.id === pharmacy.id)) {
      merged.push(JSON.parse(JSON.stringify(pharmacy)));
    }
  }

  return merged;
}

function normalizeHealthData(input = {}, previousState = null) {
  // Schema normalization is intentionally permissive to support partial payloads,
  // stale localStorage snapshots, and gradual feature rollout.
  const defaults = getDefaultHealthData();
  const patientProfiles = syncActiveRootToProfiles(
    {
      ...defaults,
      ...input,
      patient: { ...defaults.patient, ...(input.patient || {}) },
      records: Array.isArray(input.records) ? input.records : defaults.records,
      vitalsHistory: Array.isArray(input.vitalsHistory) ? input.vitalsHistory : defaults.vitalsHistory,
      appointments: Array.isArray(input.appointments) ? input.appointments : defaults.appointments,
      prescriptions: Array.isArray(input.prescriptions) ? input.prescriptions : defaults.prescriptions,
      labReports: Array.isArray(input.labReports) ? input.labReports : defaults.labReports,
      dischargeSummaries: Array.isArray(input.dischargeSummaries) ? input.dischargeSummaries : defaults.dischargeSummaries,
      chatbotSummary: { ...defaults.chatbotSummary, ...(input.chatbotSummary || {}) },
      patientClinicalDecision: {
        ...defaults.patientClinicalDecision,
        ...(input.patientClinicalDecision || {}),
        doctorDiagnosisSync: input.patientClinicalDecision?.doctorDiagnosisSync || defaults.patientClinicalDecision.doctorDiagnosisSync,
      },
    },
    normalizePatientProfiles(Array.isArray(input.patientProfiles) ? input.patientProfiles : defaults.patientProfiles),
    previousState,
    input.activePatientProfileId || previousState?.activePatientProfileId || defaults.activePatientProfileId,
  );

  const activePatientProfileId =
    patientProfiles.some((profile) => profile.id === (input.activePatientProfileId || previousState?.activePatientProfileId))
      ? input.activePatientProfileId || previousState?.activePatientProfileId
      : patientProfiles[0]?.id || defaults.activePatientProfileId;

  const activeProfile = getActiveProfile(patientProfiles, activePatientProfileId);

  return applyProfileToRoot({
    ...defaults,
    ...input,
    activePharmacyId: input.activePharmacyId || defaults.activePharmacyId,
    prescriptionRequests: Array.isArray(input.prescriptionRequests) ? input.prescriptionRequests : defaults.prescriptionRequests,
    pharmacies: normalizePharmacies(Array.isArray(input.pharmacies) ? input.pharmacies : defaults.pharmacies),
    ambulanceFleet: normalizeAmbulanceFleet(Array.isArray(input.ambulanceFleet) ? input.ambulanceFleet : defaults.ambulanceFleet),
    sosAlerts: Array.isArray(input.sosAlerts) ? input.sosAlerts : defaults.sosAlerts,
    patientProfiles,
    activePatientProfileId,
  }, activeProfile);
}

export function getHealthData() {
  // Read-through with normalization keeps the rest of the app on a stable shape contract.
  const raw = localStorage.getItem(STORAGE_KEY);
  const parsed = raw ? safeParse(raw) : null;
  return parsed ? normalizeHealthData(parsed) : getDefaultHealthData();
}

export function saveHealthData(data, previousState = null) {
  // Custom event broadcasts updates within the same tab/process.
  const normalized = normalizeHealthData(data, previousState);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
  window.dispatchEvent(new CustomEvent(UPDATE_EVENT, { detail: normalized }));
  return normalized;
}

export function updateHealthData(updater) {
  // Functional update prevents stale writes when multiple components mutate state in sequence.
  const current = getHealthData();
  const next = updater(current);
  return saveHealthData(next, current);
}

export function updatePatientProfile(data, profileId, updater) {
  if (profileId === data.activePatientProfileId) return updater(data);

  return {
    ...data,
    patientProfiles: data.patientProfiles.map((profile) =>
      profile.id === profileId ? updater(profile) : profile,
    ),
  };
}

export function resetHealthData() {
  // Useful for demo reset and deterministic QA test setup.
  const defaults = getDefaultHealthData();
  saveHealthData(defaults);
  return defaults;
}

export function subscribeHealthData(listener) {
  // Dual subscription model:
  // - UPDATE_EVENT: intra-tab updates
  // - storage: cross-tab updates
  // This keeps all role dashboards eventually consistent.
  const onUpdate = (event) => listener(event.detail || getHealthData());
  const onStorage = (event) => {
    if (event.key === STORAGE_KEY) {
      listener(getHealthData());
    }
  };

  window.addEventListener(UPDATE_EVENT, onUpdate);
  window.addEventListener('storage', onStorage);

  return () => {
    window.removeEventListener(UPDATE_EVENT, onUpdate);
    window.removeEventListener('storage', onStorage);
  };
}

