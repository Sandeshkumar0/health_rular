export const ADMIN_DOCTOR_STAFF = [
  {
    id: 'DR-201',
    name: 'Dr. Rajesh Sharma',
    department: 'General Medicine',
    specialization: 'Internal Medicine',
    shift: '08:00 AM - 02:00 PM',
    availability: 'Available',
    leave: 'None',
    patientsHandled: 34,
    cancellations: 1,
  },
  {
    id: 'DR-202',
    name: 'Dr. Priya Mehta',
    department: 'Pediatrics',
    specialization: 'Pediatrician',
    shift: '02:00 PM - 08:00 PM',
    availability: 'Available',
    leave: 'None',
    patientsHandled: 29,
    cancellations: 2,
  },
  {
    id: 'DR-203',
    name: 'Dr. Sameer Khan',
    department: 'Emergency',
    specialization: 'Critical Care',
    shift: '08:00 PM - 08:00 AM',
    availability: 'On Leave',
    leave: '2 days',
    patientsHandled: 21,
    cancellations: 0,
  },
];

export const ADMIN_DEPARTMENTS = [
  {
    id: 'DEP-01',
    name: 'General Medicine',
    doctors: ['Dr. Rajesh Sharma'],
    capacity: 48,
    occupancy: 32,
    currentQueue: 18,
  },
  {
    id: 'DEP-02',
    name: 'Pediatrics',
    doctors: ['Dr. Priya Mehta'],
    capacity: 36,
    occupancy: 24,
    currentQueue: 14,
  },
  {
    id: 'DEP-03',
    name: 'Emergency',
    doctors: ['Dr. Sameer Khan'],
    capacity: 22,
    occupancy: 19,
    currentQueue: 17,
  },
];

export const ADMIN_PATIENT_FLOW = [
  {
    id: 'FLOW-01',
    patientName: 'Rahul Sharma',
    department: 'Emergency',
    status: 'In Consultation',
    waitMinutes: 9,
    bed: 'ICU-03',
  },
  {
    id: 'FLOW-02',
    patientName: 'Mina Devi',
    department: 'General Medicine',
    status: 'Waiting',
    waitMinutes: 27,
    bed: 'Ward-12',
  },
  {
    id: 'FLOW-03',
    patientName: 'Anil Verma',
    department: 'Pediatrics',
    status: 'Discharged',
    waitMinutes: 0,
    bed: 'Released',
  },
  {
    id: 'FLOW-04',
    patientName: 'Sita Nayak',
    department: 'Emergency',
    status: 'Waiting',
    waitMinutes: 33,
    bed: 'ICU-05',
  },
];

export const ADMIN_DISEASE_TRENDS = {
  weekly: [
    { label: 'Mon', fever: 18, hypertension: 9, diabetes: 5 },
    { label: 'Tue', fever: 22, hypertension: 11, diabetes: 6 },
    { label: 'Wed', fever: 31, hypertension: 10, diabetes: 5 },
    { label: 'Thu', fever: 24, hypertension: 13, diabetes: 8 },
    { label: 'Fri', fever: 20, hypertension: 12, diabetes: 7 },
  ],
  monthly: [
    { label: 'Week 1', fever: 112, hypertension: 51, diabetes: 24 },
    { label: 'Week 2', fever: 126, hypertension: 56, diabetes: 27 },
    { label: 'Week 3', fever: 141, hypertension: 62, diabetes: 29 },
    { label: 'Week 4', fever: 118, hypertension: 59, diabetes: 30 },
  ],
};

export const ADMIN_DOCTOR_PERFORMANCE = [
  { id: 'PERF-01', doctor: 'Dr. Rajesh Sharma', avgConsultationTime: '14 min', satisfactionScore: 4.8, casesHandled: 87 },
  { id: 'PERF-02', doctor: 'Dr. Priya Mehta', avgConsultationTime: '16 min', satisfactionScore: 4.7, casesHandled: 74 },
  { id: 'PERF-03', doctor: 'Dr. Sameer Khan', avgConsultationTime: '11 min', satisfactionScore: 4.5, casesHandled: 65 },
];

export const ADMIN_PATIENT_SATISFACTION = [
  { id: 'SAT-01', area: 'OPD', rating: 4.6, sentiment: 'Positive', feedback: 'Quick registration and smooth doctor consultation.' },
  { id: 'SAT-02', area: 'Emergency', rating: 4.1, sentiment: 'Neutral', feedback: 'Care was good but waiting time felt high.' },
  { id: 'SAT-03', area: 'Pediatrics', rating: 4.8, sentiment: 'Positive', feedback: 'Staff were supportive and clear.' },
];

export const ADMIN_BILLING_INSURANCE = [
  {
    id: 'BILL-01',
    patient: 'Rahul Sharma',
    doctor: 'Dr. Rajesh Sharma',
    department: 'Emergency',
    date: '12 Apr 2026',
    status: 'Insurance Claimed',
    amount: 14500,
    insuranceStatus: 'Pending',
  },
  {
    id: 'BILL-02',
    patient: 'Mina Devi',
    doctor: 'Dr. Priya Mehta',
    department: 'General Medicine',
    date: '11 Apr 2026',
    status: 'Paid',
    amount: 2300,
    insuranceStatus: 'Rejected',
  },
  {
    id: 'BILL-03',
    patient: 'Sita Nayak',
    doctor: 'Dr. Sameer Khan',
    department: 'Emergency',
    date: '10 Apr 2026',
    status: 'Pending',
    amount: 9200,
    insuranceStatus: 'Pending',
  },
];
