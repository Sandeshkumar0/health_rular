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
  resourceType: 'Patient',
  name: 'Alex Johnson',
  age: 28,
  gender: 'Male',
  bloodGroup: 'O+',
  status: 'Stable Health Profile',
  abhaId: 'ALEXJ001-ABHA-01',
  allergies: {
    drugAllergies: ['Penicillin'],
    foodAllergies: ['Shellfish'],
    severity: 'Moderate',
  },
  insurance: {
    provider: 'Ayushman Bharat PM-JAY',
    policyNumber: 'PMJAY-AX-21901',
    coverageDetails: 'Outpatient consultation, diagnostics, and admitted emergency cover',
    claimStatus: 'Pending',
  },
  consent: {
    dataSharingConsentStatus: 'Granted',
    shared_with: ['MESYS EHR Cloud', 'Primary Physician'],
  },
  fhir: {
    resourceType: 'Patient',
    identifier: [
      { system: 'https://healthid.ndhm.gov.in', value: 'ALEXJ001-ABHA-01' },
      { system: 'https://mesys.local/patient-id', value: 'MESYS-ALEX-001' },
    ],
  },
};

const initialMedicalRecords = [
  {
    id: 'rec-1',
    date: '2026-03-20',
    symptoms: 'Mild fatigue and dizziness',
    diagnosis: 'Vitamin D deficiency',
    icd10Code: 'E55.9',
    medicines: ['Vitamin D3 60K weekly', 'Hydration salts'],
    summary:
      'Patient had fatigue due to low vitamin D. Advised sunlight exposure, oral supplements, and repeat bloodwork after 6 weeks.',
    admissionDetails: {
      admitted: false,
      wardType: 'OPD',
      icuRequired: false,
      dischargeSummaryReference: 'DS-OUT-20260320',
    },
  },
  {
    id: 'rec-2',
    date: '2026-02-11',
    symptoms: 'Persistent dry cough and throat irritation',
    diagnosis: 'Seasonal allergic bronchitis',
    icd10Code: 'J45.909',
    medicines: ['Levocetirizine', 'Steam inhalation', 'Cough syrup at night'],
    summary:
      'Likely seasonal allergy flare-up. Recommended anti-allergic course, warm fluids, and follow-up if no improvement in 5 days.',
    admissionDetails: {
      admitted: false,
      wardType: 'OPD',
      icuRequired: false,
      dischargeSummaryReference: 'DS-OUT-20260211',
    },
  },
  {
    id: 'rec-3',
    date: '2025-12-03',
    symptoms: 'Upper abdominal bloating after meals',
    diagnosis: 'Acid reflux / gastritis',
    icd10Code: 'K21.9',
    medicines: ['Pantoprazole 40 mg', 'Probiotic'],
    summary:
      'Gastritis management plan initiated with diet adjustments and antacid therapy. Avoid spicy and oily foods for 3 weeks.',
    admissionDetails: {
      admitted: false,
      wardType: 'OPD',
      icuRequired: false,
      dischargeSummaryReference: 'DS-OUT-20251203',
    },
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

const initialImagingReports = [
  {
    id: 'img-1',
    imagingType: 'X-ray Chest',
    reportUrl: '/rural-mvp.html',
    date: '2026-03-06',
  },
  {
    id: 'img-2',
    imagingType: 'MRI Brain',
    reportUrl: '/rural-mvp.html',
    date: '2026-02-14',
  },
  {
    id: 'img-3',
    imagingType: 'CT Scan Sinus',
    reportUrl: '/rural-mvp.html',
    date: '2026-01-12',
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

const escapeHtml = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const splitReportLine = (line) => {
  const text = String(line ?? '');
  const index = text.indexOf(':');
  if (index === -1) return { label: 'Details', value: text.trim() };
  return {
    label: text.slice(0, index).trim() || 'Details',
    value: text.slice(index + 1).trim() || '-',
  };
};

const loadImageDataUrl = (src) =>
  new Promise((resolve) => {
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = image.naturalWidth || image.width;
        canvas.height = image.naturalHeight || image.height;
        const context = canvas.getContext('2d');
        if (!context) {
          resolve(null);
          return;
        }
        context.drawImage(image, 0, 0);
        resolve(canvas.toDataURL('image/png'));
      } catch {
        resolve(null);
      }
    };
    image.onerror = () => resolve(null);
    image.src = src;
  });

const printFallback = (title, contentLines) => {
  const preview = window.open('', '_blank', 'noopener,noreferrer,width=900,height=700');
  if (!preview) return;

  const normalizedTitle = String(title || 'Medical Report')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const rows = contentLines.map(splitReportLine);
  const patientName = rows.find((row) => row.label.toLowerCase() === 'patient')?.value || 'Patient';
  const reportDate = rows.find((row) => row.label.toLowerCase() === 'date')?.value || new Date().toLocaleDateString('en-IN');
  const detailRows = rows.filter((row) => !['patient', 'date'].includes(row.label.toLowerCase()));

  preview.document.write(`
    <html>
      <head>
        <title>${escapeHtml(normalizedTitle)}</title>
        <style>
          @page { size: A4; margin: 14mm; }
          body {
            margin: 0;
            font-family: "Segoe UI", Arial, sans-serif;
            background: #f2f6fd;
            color: #1b2d4a;
          }
          .report-sheet {
            width: 100%;
            max-width: 820px;
            margin: 0 auto;
            background: #fff;
            border: 1px solid #dbe5f4;
            border-radius: 12px;
            overflow: hidden;
          }
          .report-head {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 16px 18px;
            background: linear-gradient(90deg, #1a4f9f 0%, #2b76cf 100%);
            color: #fff;
          }
          .brand {
            display: flex;
            align-items: center;
            gap: 10px;
          }
          .brand img {
            width: 40px;
            height: 40px;
            object-fit: contain;
            border-radius: 8px;
            background: rgba(255,255,255,0.12);
            padding: 4px;
          }
          .brand h1 {
            margin: 0;
            font-size: 18px;
            font-weight: 800;
          }
          .brand p {
            margin: 2px 0 0;
            font-size: 12px;
            opacity: 0.9;
          }
          .meta {
            text-align: right;
            font-size: 12px;
            line-height: 1.45;
          }
          .meta strong {
            display: block;
            font-size: 14px;
            margin-bottom: 2px;
          }
          .content {
            padding: 18px;
          }
          .summary {
            border: 1px solid #dce6f4;
            background: #f7faff;
            border-radius: 10px;
            padding: 12px 14px;
            margin-bottom: 14px;
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 8px 14px;
            font-size: 13px;
          }
          .summary-item b {
            color: #1f4f94;
          }
          .title {
            margin: 0 0 12px;
            font-size: 20px;
            color: #1a3f7e;
            letter-spacing: 0.2px;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            border: 1px solid #dbe5f4;
            border-radius: 10px;
            overflow: hidden;
          }
          th {
            text-align: left;
            background: #eef4ff;
            color: #1f4f94;
            font-size: 12px;
            letter-spacing: 0.4px;
            text-transform: uppercase;
            padding: 10px 12px;
          }
          td {
            padding: 10px 12px;
            font-size: 14px;
            border-top: 1px solid #e5edf9;
            vertical-align: top;
          }
          .footer {
            margin-top: 16px;
            border-top: 1px dashed #cfdcf0;
            padding-top: 10px;
            text-align: center;
            font-size: 11px;
            color: #6d7f9f;
          }
          @media print {
            body { background: #fff; }
            .report-sheet { border: 0; border-radius: 0; }
          }
        </style>
      </head>
      <body>
        <section class="report-sheet">
          <header class="report-head">
            <div class="brand">
              <img src="/logo.png" alt="MESYS" />
              <div>
                <h1>MESYS Healthcare</h1>
                <p>District Health Center, Rural Zone</p>
              </div>
            </div>
            <div class="meta">
              <strong>Medical Report</strong>
              <div>Date: ${escapeHtml(reportDate)}</div>
              <div>Generated: ${escapeHtml(new Date().toLocaleString('en-IN'))}</div>
            </div>
          </header>
          <div class="content">
            <h2 class="title">${escapeHtml(normalizedTitle)}</h2>
            <div class="summary">
              <div class="summary-item"><b>Patient:</b> ${escapeHtml(patientName)}</div>
              <div class="summary-item"><b>Reference:</b> MR-${Date.now().toString().slice(-6)}</div>
            </div>
            <table>
              <thead>
                <tr>
                  <th style="width: 34%">Field</th>
                  <th>Clinical Details</th>
                </tr>
              </thead>
              <tbody>
                ${detailRows.map((row) => `
                  <tr>
                    <td><b>${escapeHtml(row.label)}</b></td>
                    <td>${escapeHtml(row.value)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
            <div class="footer">
              This is a digitally generated hospital report and does not require manual signature.
            </div>
          </div>
        </section>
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
      const rows = contentLines.map(splitReportLine);
      const patientName = rows.find((row) => row.label.toLowerCase() === 'patient')?.value || 'Patient';
      const reportDate = rows.find((row) => row.label.toLowerCase() === 'date')?.value || new Date().toLocaleDateString('en-IN');
      const detailRows = rows.filter((row) => !['patient', 'date'].includes(row.label.toLowerCase()));
      const logoData = await loadImageDataUrl('/logo.png');

      doc.setFillColor(26, 79, 159);
      doc.rect(10, 10, 190, 22, 'F');
      if (logoData) {
        doc.addImage(logoData, 'PNG', 14, 13, 13, 13);
      }
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.text('MESYS Healthcare', 31, 19);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.text('District Health Center, Rural Zone', 31, 25);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.text(`Date: ${reportDate}`, 188, 19, { align: 'right' });
      doc.text('Medical Report', 188, 25, { align: 'right' });

      doc.setTextColor(26, 63, 126);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(15);
      doc.text(name.replace(/[-_]+/g, ' ').toUpperCase(), 14, 42);

      doc.setDrawColor(220, 230, 245);
      doc.setFillColor(247, 250, 255);
      doc.roundedRect(14, 46, 182, 14, 2, 2, 'FD');
      doc.setTextColor(31, 79, 148);
      doc.setFontSize(10);
      doc.text(`Patient: ${patientName}`, 18, 55);
      doc.text(`Ref: MR-${Date.now().toString().slice(-6)}`, 188, 55, { align: 'right' });

      doc.setFillColor(238, 244, 255);
      doc.rect(14, 64, 182, 10, 'F');
      doc.setTextColor(31, 79, 148);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.text('FIELD', 18, 70.5);
      doc.text('CLINICAL DETAILS', 74, 70.5);

      let currentY = 74;
      doc.setTextColor(24, 39, 66);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);

      detailRows.forEach((row) => {
        const label = `${row.label}:`;
        const valueLines = doc.splitTextToSize(row.value || '-', 118);
        const rowHeight = Math.max(8, valueLines.length * 5 + 3);

        if (currentY + rowHeight > 270) {
          doc.addPage();
          currentY = 20;
        }

        doc.setDrawColor(229, 236, 247);
        doc.rect(14, currentY, 182, rowHeight);
        doc.setFont('helvetica', 'bold');
        doc.text(label, 18, currentY + 5.8);
        doc.setFont('helvetica', 'normal');
        doc.text(valueLines, 74, currentY + 5.8);
        currentY += rowHeight;
      });

      doc.setTextColor(109, 127, 159);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.text(
        'This is a digitally generated hospital report and does not require manual signature.',
        105,
        286,
        { align: 'center' },
      );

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
  const [imagingReports] = useState(initialImagingReports);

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
    imagingReports,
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
