export const PATIENT = {
  name: 'Rajesh Kumar',
  age: 42,
  gender: 'Male',
  blood: 'B+',
  phone: '9876543210',
  city: 'Bhubaneswar, Odisha',
  id: 'MESY-2024-0042',
};

export const RECORDS = [
  {
    id: 1,
    date: '12 Mar 2026',
    symptoms: 'Fever, body ache, headache',
    diagnosis: 'Viral Fever',
    medicines: 'Paracetamol 500mg, ORS, Rest',
    doctor: 'Dr. A. Sharma',
    severity: 'mild',
  },
  {
    id: 2,
    date: '05 Jan 2026',
    symptoms: 'Chest tightness, shortness of breath',
    diagnosis: 'Mild Asthma Episode',
    medicines: 'Salbutamol inhaler, Montelukast',
    doctor: 'Dr. B. Mehta',
    severity: 'moderate',
  },
  {
    id: 3,
    date: '18 Nov 2025',
    symptoms: 'Stomach pain, nausea, loose stools',
    diagnosis: 'Gastroenteritis',
    medicines: 'ORS, Norflox-TZ, Rantac',
    doctor: 'Dr. C. Gupta',
    severity: 'mild',
  },
];

export const VITALS_HISTORY = [
  { date: '04 Apr 2026', height: 172, weight: 78, bmi: 26.4, hr: 78, sbp: 122, dbp: 80, temp: 98.4, spo2: 98 },
  { date: '10 Mar 2026', height: 172, weight: 80, bmi: 27.0, hr: 82, sbp: 128, dbp: 84, temp: 99.1, spo2: 97 },
  { date: '05 Feb 2026', height: 172, weight: 76, bmi: 25.7, hr: 74, sbp: 118, dbp: 76, temp: 98.2, spo2: 99 },
];

export const DOCTORS = [
  { id: 1, name: 'Dr. Anjali Sharma', spec: 'General Physician', exp: '12 yrs', rating: 4.8, avail: 'Today 3PM', init: 'AS' },
  { id: 2, name: 'Dr. Rohit Mehta', spec: 'Cardiologist', exp: '15 yrs', rating: 4.9, avail: 'Tomorrow 10AM', init: 'RM' },
  { id: 3, name: 'Dr. Priya Gupta', spec: 'Gastroenterologist', exp: '10 yrs', rating: 4.7, avail: 'Today 5PM', init: 'PG' },
  { id: 4, name: 'Dr. Suresh Nair', spec: 'Dermatologist', exp: '8 yrs', rating: 4.6, avail: 'Mon 11AM', init: 'SN' },
  { id: 5, name: 'Dr. Kavita Joshi', spec: 'Pulmonologist', exp: '11 yrs', rating: 4.8, avail: 'Wed 2PM', init: 'KJ' },
  { id: 6, name: 'Dr. Arjun Das', spec: 'Neurologist', exp: '14 yrs', rating: 4.9, avail: 'Thu 9AM', init: 'AD' },
];

export const SYMPTOM_MAP = {
  chest: ['Cardiologist', 'Pulmonologist'],
  heart: ['Cardiologist'],
  stomach: ['Gastroenterologist'],
  headache: ['Neurologist'],
  skin: ['Dermatologist'],
  breathing: ['Pulmonologist'],
  fever: ['General Physician'],
  cold: ['General Physician'],
  pain: ['General Physician'],
};

export const APPOINTMENTS_DATA = [
  {
    id: 1,
    doctor: 'Dr. A. Sharma',
    spec: 'General Physician',
    date: '10',
    month: 'Apr',
    time: '10:00 AM',
    type: 'Follow-up',
    status: 'accepted',
  },
  {
    id: 2,
    doctor: 'Dr. B. Mehta',
    spec: 'Cardiologist',
    date: '20',
    month: 'Apr',
    time: '2:30 PM',
    type: 'Consultation',
    status: 'pending',
  },
  {
    id: 3,
    doctor: 'Dr. C. Gupta',
    spec: 'Gastroenterologist',
    date: '12',
    month: 'Mar',
    time: '11:00 AM',
    type: 'Check-up',
    status: 'completed',
  },
];

export const CHAT_FLOWS = {
  'stomach pain': [
    { bot: 'I understand you have stomach pain. How long have you been experiencing this? (e.g., few hours, 1-2 days, week+)' },
    { bot: 'Is the pain accompanied by nausea, vomiting, or loose stools?' },
    { bot: 'On a scale of 1-10, how severe is the pain?' },
  ],
  'chest pain': [
    { bot: 'Chest pain can have various causes. Is the pain sharp or dull/pressure-like?' },
    { bot: 'Does the pain radiate to your arm, jaw, or back?' },
    { bot: 'Are you experiencing shortness of breath or dizziness along with it?' },
  ],
  fever: [
    { bot: 'How high is your temperature? (Normal is 98.6°F / 37°C)' },
    { bot: 'How many days have you had the fever? Any chills or body ache?' },
    { bot: 'Any other symptoms — cold, cough, or rash?' },
  ],
};
