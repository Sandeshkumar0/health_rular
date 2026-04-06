export const DOCTOR_ROUTE_STATS = {
  totalAppointmentsToday: 5,
  pendingRequests: 2,
  completedConsultations: 10,
  alerts: '2 high priority patients (Chest Pain, High BP)',
};

export const DOCTOR_ROUTE_APPOINTMENTS = [
  {
    id: '1',
    patientName: 'Rahul Sharma',
    time: '5:00 PM',
    problem: 'Chest Pain',
    severity: 'Moderate',
  },
  {
    id: '2',
    patientName: 'Priya Verma',
    time: '6:00 PM',
    problem: 'Fever',
    severity: 'Mild',
  },
];

export const DOCTOR_ROUTE_PATIENTS = {
  '1': {
    id: '1',
    name: 'Rahul Sharma',
    age: 28,
    gender: 'Male',
    problem: 'Chest Pain',
    chatbotSummary: 'Patient has chest pain for 2 days, moderate severity, possible cardiac stress',
    vitals: {
      bmi: 24,
      bloodPressure: '140/90',
      heartRate: 95,
      temperature: 98.6,
      spo2: 97,
    },
    reports: [
      { id: 'r1', name: 'Blood Test Report', type: 'PDF' },
      { id: 'r2', name: 'X-Ray Chest', type: 'Image' },
      { id: 'r3', name: 'Old Prescription', type: 'Document' },
    ],
    history: {
      issue: 'Acidity',
      medicines: 'Antacid',
      lastVisit: '1 month ago',
    },
  },
  '2': {
    id: '2',
    name: 'Priya Verma',
    age: 31,
    gender: 'Female',
    problem: 'Fever',
    chatbotSummary: 'Patient has intermittent fever, likely viral, mild severity',
    vitals: {
      bmi: 22,
      bloodPressure: '120/80',
      heartRate: 88,
      temperature: 100.1,
      spo2: 98,
    },
    reports: [
      { id: 'r4', name: 'CBC Report', type: 'PDF' },
    ],
    history: {
      issue: 'Seasonal cold',
      medicines: 'Antihistamine',
      lastVisit: '2 months ago',
    },
  },
};

export const DOCTOR_ROUTE_PRESCRIPTIONS = [
  {
    id: 'p1',
    patientName: 'Rahul Sharma',
    medicine: 'Aspirin',
    date: 'Today',
  },
  {
    id: 'p2',
    patientName: 'Priya Verma',
    medicine: 'Paracetamol',
    date: 'Yesterday',
  },
];

export const DEFAULT_PRESCRIPTION_FORM = {
  medicineName: 'Aspirin',
  dosage: '75mg',
  frequency: 'Once a day',
  duration: '5 days',
  instructions: 'After food',
  recommendedTests: ['ECG', 'Troponin I', 'Chest X-ray'],
};
