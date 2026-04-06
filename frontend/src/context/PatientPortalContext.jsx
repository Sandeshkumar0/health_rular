/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useMemo, useState } from 'react';

const PatientPortalContext = createContext(null);

const now = new Date();
const daysFromNow = (days, hour, minute) => {
  const date = new Date(now);
  date.setDate(date.getDate() + days);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
};

const initialPatientProfile = {
  name: 'Alex Johnson',
  age: 28,
  gender: 'Male',
  bloodGroup: 'O+',
  status: 'Stable Health Profile',
};

const initialMedicalRecords = [
  {
    id: 'rec-1',
    date: '2026-03-20',
    symptoms: 'Mild fatigue and dizziness',
    diagnosis: 'Vitamin D deficiency',
    medicines: ['Vitamin D3 60K weekly', 'Hydration salts'],
    summary:
      'Patient had fatigue due to low vitamin D. Advised sunlight exposure, oral supplements, and repeat bloodwork after 6 weeks.',
  },
  {
    id: 'rec-2',
    date: '2026-02-11',
    symptoms: 'Persistent dry cough and throat irritation',
    diagnosis: 'Seasonal allergic bronchitis',
    medicines: ['Levocetirizine', 'Steam inhalation', 'Cough syrup at night'],
    summary:
      'Likely seasonal allergy flare-up. Recommended anti-allergic course, warm fluids, and follow-up if no improvement in 5 days.',
  },
  {
    id: 'rec-3',
    date: '2025-12-03',
    symptoms: 'Upper abdominal bloating after meals',
    diagnosis: 'Acid reflux / gastritis',
    medicines: ['Pantoprazole 40 mg', 'Probiotic'],
    summary:
      'Gastritis management plan initiated with diet adjustments and antacid therapy. Avoid spicy and oily foods for 3 weeks.',
  },
];

const initialVitalsHistory = [
  {
    id: 'vital-1',
    date: '2026-03-21T09:00:00.000Z',
    heightCm: 176,
    weightKg: 69,
    bmi: 22.28,
    heartRate: 72,
    systolic: 120,
    diastolic: 79,
    temperature: 98.4,
    spo2: 98,
  },
  {
    id: 'vital-2',
    date: '2026-03-28T09:30:00.000Z',
    heightCm: 176,
    weightKg: 70,
    bmi: 22.6,
    heartRate: 74,
    systolic: 122,
    diastolic: 80,
    temperature: 98.5,
    spo2: 97,
  },
];

const initialDoctors = [
  { id: 'doc-1', name: 'Dr. Sarah Miller', specialization: 'General Physician', location: 'North Wing', fee: 500 },
  { id: 'doc-2', name: 'Dr. James Chen', specialization: 'Dermatologist', location: 'Suite 402', fee: 700 },
  { id: 'doc-3', name: 'Dr. Priyanka Sharma', specialization: 'Cardiologist', location: 'Heart Care Unit', fee: 900 },
  { id: 'doc-4', name: 'Dr. Rohit Menon', specialization: 'Gastroenterologist', location: 'Digestive Clinic', fee: 800 },
  { id: 'doc-5', name: 'Dr. Nisha Das', specialization: 'General Physician', location: 'OPD Block A', fee: 450 },
];

const initialAppointments = [
  {
    id: 'apt-1',
    doctorId: 'doc-1',
    doctorName: 'Dr. Sarah Miller',
    specialization: 'General Physician',
    dateTime: daysFromNow(2, 10, 30),
    symptoms: 'Routine follow-up and mild fatigue',
    status: 'Confirmed',
  },
  {
    id: 'apt-2',
    doctorId: 'doc-2',
    doctorName: 'Dr. James Chen',
    specialization: 'Dermatologist',
    dateTime: daysFromNow(-30, 15, 0),
    symptoms: 'Recurring skin allergy',
    status: 'Completed',
  },
];

const initialPrescriptions = [
  {
    id: 'pres-1',
    date: '2026-03-02',
    doctorName: 'Dr. Sarah Miller',
    notes: 'Continue medication for 2 weeks',
    fileName: 'prescription-follow-up.pdf',
    fileUrl: '/rural-mvp.html',
    fileType: 'application/pdf',
  },
];

const initialLabReports = [
  {
    id: 'lab-1',
    reportName: 'Complete Blood Count',
    date: '2026-03-05',
    fileName: 'cbc-report.pdf',
    fileUrl: '/rural-mvp.html',
    fileType: 'application/pdf',
  },
];

const isNormal = {
  bmi: (value) => {
    if (value < 18.5) return 'Low';
    if (value > 24.9) return 'High';
    return 'Normal';
  },
  heartRate: (value) => {
    if (value < 60) return 'Low';
    if (value > 100) return 'High';
    return 'Normal';
  },
  bloodPressure: (systolic, diastolic) => {
    if (systolic < 90 || diastolic < 60) return 'Low';
    if (systolic > 130 || diastolic > 90) return 'High';
    return 'Normal';
  },
  temperature: (value) => {
    if (value < 97) return 'Low';
    if (value > 99.5) return 'High';
    return 'Normal';
  },
  spo2: (value) => {
    if (value < 95) return 'Low';
    if (value > 100) return 'High';
    return 'Normal';
  },
};

const calculateBmi = (heightCm, weightKg) => {
  const heightMeters = Number(heightCm) / 100;
  if (!heightMeters || !weightKg) return 0;
  return Number((Number(weightKg) / (heightMeters * heightMeters)).toFixed(2));
};

const sortedDescByDate = (items, key = 'dateTime') =>
  [...items].sort((a, b) => new Date(b[key]).getTime() - new Date(a[key]).getTime());

const loadScript = (src) =>
  new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      resolve();
      return;
    }

    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.onload = resolve;
    script.onerror = reject;
    document.head.appendChild(script);
  });

const printFallback = (title, contentLines) => {
  const preview = window.open('', '_blank', 'noopener,noreferrer,width=900,height=700');
  if (!preview) return;

  preview.document.write(`
    <html>
      <head>
        <title>${title}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 24px; line-height: 1.5; }
          h1 { font-size: 20px; margin-bottom: 18px; }
          p { margin: 8px 0; }
        </style>
      </head>
      <body>
        <h1>${title}</h1>
        ${contentLines.map((line) => `<p>${line}</p>`).join('')}
      </body>
    </html>
  `);
  preview.document.close();
  preview.focus();
  preview.print();
};

const makeReportDownload = async (name, contentLines) => {
  try {
    if (!window.jspdf?.jsPDF) {
      await loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
    }

    if (window.jspdf?.jsPDF) {
      const doc = new window.jspdf.jsPDF();
      let currentY = 14;
      doc.setFontSize(14);
      doc.text(name.replace(/-/g, ' ').toUpperCase(), 14, currentY);
      doc.setFontSize(11);
      currentY += 10;

      contentLines.forEach((line) => {
        const split = doc.splitTextToSize(line, 180);
        doc.text(split, 14, currentY);
        currentY += split.length * 6;

        if (currentY > 275) {
          doc.addPage();
          currentY = 16;
        }
      });

      doc.save(`${name}.pdf`);
      return;
    }
  } catch {
    // Fall through to browser print fallback.
  }

  printFallback(name, contentLines);
};

export function PatientPortalProvider({ children }) {
  const [patientProfile] = useState(initialPatientProfile);
  const [medicalRecords] = useState(initialMedicalRecords);
  const [vitalsHistory, setVitalsHistory] = useState(initialVitalsHistory);
  const [appointments, setAppointments] = useState(initialAppointments);
  const [doctors] = useState(initialDoctors);
  const [oldPrescriptions, setOldPrescriptions] = useState(initialPrescriptions);
  const [labReports, setLabReports] = useState(initialLabReports);

  const latestVitals = vitalsHistory.at(-1) ?? null;

  const latestVitalStatuses = useMemo(() => {
    if (!latestVitals) return null;
    return {
      bmi: isNormal.bmi(latestVitals.bmi),
      heartRate: isNormal.heartRate(latestVitals.heartRate),
      bloodPressure: isNormal.bloodPressure(latestVitals.systolic, latestVitals.diastolic),
      temperature: isNormal.temperature(latestVitals.temperature),
      spo2: isNormal.spo2(latestVitals.spo2),
    };
  }, [latestVitals]);

  const upcomingAppointments = useMemo(() => {
    const current = new Date();
    return sortedDescByDate(
      appointments.filter((appointment) => new Date(appointment.dateTime).getTime() >= current.getTime()),
      'dateTime',
    ).reverse();
  }, [appointments]);

  const pastAppointments = useMemo(() => {
    const current = new Date();
    return sortedDescByDate(
      appointments.filter((appointment) => new Date(appointment.dateTime).getTime() < current.getTime()),
      'dateTime',
    );
  }, [appointments]);

  const healthSummary = useMemo(() => {
    const recentDiagnosis = medicalRecords[0]?.diagnosis ?? 'No diagnosis yet';
    const diagnosisFrequencyMap = medicalRecords.reduce((acc, record) => {
      acc[record.diagnosis] = (acc[record.diagnosis] ?? 0) + 1;
      return acc;
    }, {});

    const frequentIssues = Object.entries(diagnosisFrequencyMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([diagnosis, count]) => `${diagnosis} (${count})`);

    return {
      recentDiagnosis,
      frequentIssues,
      vitalsSummary: latestVitals
        ? `BMI ${latestVitals.bmi}, BP ${latestVitals.systolic}/${latestVitals.diastolic}, SpO2 ${latestVitals.spo2}%`
        : 'No vitals recorded yet',
    };
  }, [medicalRecords, latestVitals]);

  const addVitals = (formValues) => {
    const entry = {
      id: `vital-${Date.now()}`,
      date: new Date().toISOString(),
      heightCm: Number(formValues.heightCm),
      weightKg: Number(formValues.weightKg),
      bmi: calculateBmi(formValues.heightCm, formValues.weightKg),
      heartRate: Number(formValues.heartRate),
      systolic: Number(formValues.systolic),
      diastolic: Number(formValues.diastolic),
      temperature: Number(formValues.temperature),
      spo2: Number(formValues.spo2),
    };

    setVitalsHistory((previous) => [...previous, entry]);
    return entry;
  };

  const addOldPrescription = ({ file, doctorName, notes, date }) => {
    const fileUrl = URL.createObjectURL(file);
    setOldPrescriptions((previous) => [
      {
        id: `pres-${Date.now()}`,
        date,
        doctorName,
        notes,
        fileName: file.name,
        fileType: file.type,
        fileUrl,
      },
      ...previous,
    ]);
  };

  const addLabReport = ({ file, reportName, date }) => {
    const fileUrl = URL.createObjectURL(file);
    setLabReports((previous) => [
      {
        id: `lab-${Date.now()}`,
        reportName,
        date,
        fileName: file.name,
        fileType: file.type,
        fileUrl,
      },
      ...previous,
    ]);
  };

  const bookAppointment = ({ doctorId, date, time, symptoms, specialization, severity }) => {
    const doctor = doctors.find((item) => item.id === doctorId);
    if (!doctor) return null;

    const dateTime = new Date(`${date}T${time}`);
    const appointment = {
      id: `apt-${Date.now()}`,
      doctorId,
      doctorName: doctor.name,
      specialization: specialization || doctor.specialization,
      dateTime: dateTime.toISOString(),
      symptoms,
      severity,
      status: 'Confirmed',
    };

    setAppointments((previous) => [appointment, ...previous]);
    return appointment;
  };

  const downloadMedicalReport = async (record) => {
    const lines = [
      `Patient: ${patientProfile.name}`,
      `Date: ${record.date}`,
      `Symptoms: ${record.symptoms}`,
      `Diagnosis: ${record.diagnosis}`,
      `Medicines: ${record.medicines.join(', ')}`,
      `Summary: ${record.summary}`,
    ];

    await makeReportDownload(`medical-report-${record.id}`, lines);
  };

  const downloadHealthSummary = async () => {
    const lines = [
      `Patient: ${patientProfile.name}`,
      `Recent diagnosis: ${healthSummary.recentDiagnosis}`,
      `Frequent issues: ${healthSummary.frequentIssues.join(', ') || 'None'}`,
      `Vitals summary: ${healthSummary.vitalsSummary}`,
      `Upcoming appointments: ${upcomingAppointments.length}`,
      `Past appointments: ${pastAppointments.length}`,
    ];

    await makeReportDownload('health-insights-summary', lines);
  };

  const value = {
    patientProfile,
    medicalRecords,
    vitalsHistory,
    latestVitals,
    latestVitalStatuses,
    oldPrescriptions,
    labReports,
    doctors,
    appointments,
    upcomingAppointments,
    pastAppointments,
    healthSummary,
    addVitals,
    addOldPrescription,
    addLabReport,
    bookAppointment,
    downloadMedicalReport,
    downloadHealthSummary,
    calculateBmi,
  };

  return <PatientPortalContext.Provider value={value}>{children}</PatientPortalContext.Provider>;
}

export function usePatientPortal() {
  const context = useContext(PatientPortalContext);
  if (!context) {
    throw new Error('usePatientPortal must be used within PatientPortalProvider');
  }
  return context;
}
