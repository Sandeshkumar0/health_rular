import { APPOINTMENTS_DATA, PATIENT, RECORDS, VITALS_HISTORY } from '../patientDashboard/data/mockData';

const STORAGE_KEY = 'mesys_health_data_v1';
const UPDATE_EVENT = 'mesys-health-data-updated';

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
  chatbotSummary: {
    symptoms: 'Intermittent chest discomfort, mild breathlessness',
    severity: 'Moderate',
    causes: ['Acidity-related chest discomfort', 'Anxiety-related symptoms', 'Cardiac strain'],
    specialization: 'Cardiologist',
    summaryText:
      'Patient reported chest discomfort for 2 days, moderate severity, possible acidity or cardiac strain. Cardiologist consult advised.',
  },
  pharmacies: DEFAULT_PHARMACIES,
  activePharmacyId: 'PHARM-001',
  prescriptionRequests: [],
};

const safeParse = (raw) => {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

export function getDefaultHealthData() {
  return JSON.parse(JSON.stringify(defaultData));
}

function normalizePharmacies(pharmacies = []) {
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

function normalizeHealthData(input = {}) {
  const defaults = getDefaultHealthData();
  return {
    ...defaults,
    ...input,
    patient: { ...defaults.patient, ...(input.patient || {}) },
    records: Array.isArray(input.records) ? input.records : defaults.records,
    vitalsHistory: Array.isArray(input.vitalsHistory) ? input.vitalsHistory : defaults.vitalsHistory,
    appointments: Array.isArray(input.appointments) ? input.appointments : defaults.appointments,
    prescriptions: Array.isArray(input.prescriptions) ? input.prescriptions : defaults.prescriptions,
    labReports: Array.isArray(input.labReports) ? input.labReports : defaults.labReports,
    activePharmacyId: input.activePharmacyId || defaults.activePharmacyId,
    prescriptionRequests: Array.isArray(input.prescriptionRequests) ? input.prescriptionRequests : defaults.prescriptionRequests,
    pharmacies: normalizePharmacies(Array.isArray(input.pharmacies) ? input.pharmacies : defaults.pharmacies),
  };
}

export function getHealthData() {
  const raw = localStorage.getItem(STORAGE_KEY);
  const parsed = raw ? safeParse(raw) : null;
  return parsed ? normalizeHealthData(parsed) : getDefaultHealthData();
}

export function saveHealthData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  window.dispatchEvent(new CustomEvent(UPDATE_EVENT, { detail: data }));
}

export function updateHealthData(updater) {
  const current = getHealthData();
  const next = updater(current);
  saveHealthData(next);
  return next;
}

export function resetHealthData() {
  const defaults = getDefaultHealthData();
  saveHealthData(defaults);
  return defaults;
}

export function subscribeHealthData(listener) {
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
