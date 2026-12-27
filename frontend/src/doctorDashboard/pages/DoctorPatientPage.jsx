import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import PatientTabs from '../components/route/PatientTabs';
import VitalsCard from '../components/route/VitalsCard';
import ReportsViewer from '../components/route/ReportsViewer';
import { getBookedPatient } from '../data/bookedAppointments';
import { updatePatientProfile } from '../../shared/healthStore';
import { DOCTOR_ROUTE_PATIENTS } from '../data/doctorRouteData';
import PrescriptionForm from '../components/route/PrescriptionForm';
import { DEFAULT_PRESCRIPTION_FORM } from '../data/doctorRouteData';
import VideoConsultationModal from '../components/VideoConsultationModal';
import DoctorRealtimeConsultationPanel from '../components/DoctorRealtimeConsultationPanel';
import { generatePrescriptionPdf } from '../services/doctorApi';
import { usePatientData } from '../../shared/usePatientData';
import { createPrescriptionRequest, getMedicineList } from '../../shared/pharmacyService';
import { createProfessionalPrescriptionPdfBlob } from '../../shared/pdfUtils';
import { DOCUMENT_ACCEPT, saveLocalDocument, previewLocalDocument } from '../../shared/localDocuments';
import { buildDoctorDiagnosisSync, mergePatientClinicalDecision } from '../../services/patientSymptomIcuApi';

export default function DoctorPatientPage({ defaultTab = 'Overview', onSavePrescription }) {
  const { id } = useParams();
  const { data, updateData } = usePatientData();
  const patient = getBookedPatient(data.patientProfiles, id) || DOCTOR_ROUTE_PATIENTS[id];
  const navigate = useNavigate();

  if (!patient?.id) {
    return (
      <section className="doctor-route-page">
        <h2>Patient case unavailable</h2>
        <button className="btn btn-primary" onClick={() => navigate('/doctor/appointments')}>Back to Appointments</button>
      </section>
    );
  }

  return (
    <DoctorPatientCase
      key={id + ':' + defaultTab}
      patient={patient}
      profile={data.patientProfiles.find((item) => item.id === patient.profileId)}
      updateData={updateData}
      defaultTab={defaultTab}
      onSavePrescription={onSavePrescription}
    />
  );
}

function DoctorPatientCase({ patient, profile, updateData, defaultTab, onSavePrescription }) {
  const MotionDiv = motion.div;
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [reports, setReports] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [notes, setNotes] = useState('');
  const [showVideo, setShowVideo] = useState(false);
  const [videoStream, setVideoStream] = useState(null);
  const [toast, setToast] = useState('');

  const initialReports = useMemo(() => patient.reports || [], [patient]);
  const mergedReports = useMemo(() => [...initialReports, ...reports], [initialReports, reports]);
  const aiInsight = profile ? null : {
    diagnosis: 'Cardiac strain vs anxiety overlap',
    riskLevel: 'Medium',
    riskScore: '53/100',
  };
  const pastPrescriptions = profile ? profile.prescriptions : [
    { id: 'pp-1', date: '2026-03-20', doctor: 'Dr. Rajesh Patel', medicine: 'Amlodipine 5mg, Metformin 500mg', notes: 'Morning dose after food' },
  ];

  const vitals = useMemo(
    () => [
      { label: 'BMI', value: patient.vitals.bmi, unit: '' },
      { label: 'Blood Pressure', value: patient.vitals.bloodPressure, unit: 'mmHg' },
      { label: 'Heart Rate', value: patient.vitals.heartRate, unit: 'bpm' },
      { label: 'Temperature', value: patient.vitals.temperature, unit: 'F' },
      { label: 'SpO2', value: patient.vitals.spo2, unit: '%' },
    ],
    [patient],
  );

  const handleReportUpload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const documentId = await saveLocalDocument(file, file.name);
      const entry = {
        id: documentId,
        documentId,
        name: file.name,
        type: 'Uploaded',
        date: new Date().toLocaleDateString('en-IN'),
        file: file.name,
      };
      if (profile) updateCaseProfile((current) => ({ ...current, labReports: [entry, ...current.labReports] }));
      else setReports((previous) => [entry, ...previous]);
      showToast(`Report uploaded: ${file.name}`);
    } catch (error) {
      showToast(error.message || 'Could not save the report.');
    }
  };

  const handlePrescriptionUpload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const documentId = await saveLocalDocument(file, file.name);
      const entry = {
        id: documentId,
        documentId,
        patientName: patient.name,
        medicine: file.name,
        date: new Date().toLocaleDateString('en-IN'),
        file: file.name,
        doctor: 'MESYS Doctor',
        notes: 'Uploaded from doctor consultation panel',
      };
      setPrescriptions((prev) => [entry, ...prev]);
      onSavePrescription?.(entry);
      updateCaseProfile((current) => ({
        ...current,
        prescriptions: [entry, ...current.prescriptions],
      }));
      showToast(`Prescription uploaded: ${file.name}`);
    } catch (error) {
      showToast(error.message || 'Could not save the prescription.');
    }
  };

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(''), 2200);
  };

  const updateCaseProfile = (updater) => {
    if (profile) updateData((current) => updatePatientProfile(current, profile.id, updater));
  };

  const sendToPharmacy = (prescriptionId, medicines, fileName) => {
    if (!profile || medicines.length === 0) return;
    createPrescriptionRequest({
      prescriptionId,
      patientId: String(profile.patient.id),
      patientName: profile.patient.name,
      patientLocation: profile.patientLocation || profile.patient.city || '',
      medicines,
      prescriptionFile: fileName,
    });
  };

  const buildMergedNotes = (formNotes = '', selectedTests = '') =>
    [notes.trim(), formNotes, selectedTests ? `Recommended tests: ${selectedTests}` : '']
      .filter(Boolean)
      .join(' | ');

  const createPrescriptionDocument = async ({ diagnosis, medicinesText, notesText, icdCode }) => {
    const fileName = `doctor-prescription-${Date.now()}.pdf`;
    const blob = createProfessionalPrescriptionPdfBlob({
      hospitalName: 'MESYS Hospital',
      hospitalTagline: 'District Health Center, Rural Zone - 562110',
      doctorName: 'Dr. MESYS Doctor',
      patientName: patient.name,
      patientId: profile?.patient.id || patient.id,
      date: new Date().toLocaleDateString('en-IN'),
      diagnosis: diagnosis || patient.problem,
      complaints: patient.problem,
      observations: notesText || '',
      investigations: 'As needed',
      medicines: medicinesText || 'General medication plan',
      vitals: {
        bp: patient.vitals.bloodPressure,
        pulse: patient.vitals.heartRate,
        temp: patient.vitals.temperature,
        spo2: patient.vitals.spo2,
        bmi: patient.vitals.bmi,
      },
      icdCode,
      signatureName: 'MESYS Doctor',
    });
    const documentId = await saveLocalDocument(blob, fileName);
    return { fileName, documentId };
  };

  const persistToPatientPortal = ({ diagnosis, medicinesText, notesText, fileName, documentId, icdCode, severity = 'Moderate' }) => {
    const now = new Date();
    const recordId = crypto.randomUUID();
    const nowLabel = now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

    updateCaseProfile((current) => ({
      ...current,
      records: [
        {
          id: recordId,
          date: nowLabel,
          symptoms: patient.problem,
          diagnosis: diagnosis || patient.problem,
          icd10Code: icdCode || current.patientClinicalDecision?.icd10Code || 'R69',
          medicines: medicinesText || 'No medicines listed',
          doctor: 'MESYS Doctor',
          severity: 'moderate',
        },
        ...(current.records || []),
      ],
      prescriptions: [
        {
          id: documentId,
          recordId,
          date: nowLabel,
          doctor: 'MESYS Doctor',
          notes: notesText || 'Doctor prescription',
          diagnosis,
          file: fileName,
          documentId,
        },
        ...(current.prescriptions || []),
      ],
      patientClinicalDecision: mergePatientClinicalDecision(
        current.patientClinicalDecision,
        buildDoctorDiagnosisSync({
          diagnosis: diagnosis || patient.problem,
          icd10Code: icdCode || current.patientClinicalDecision?.icd10Code || 'R69',
          severity,
          doctorName: 'MESYS Doctor',
          notes: notesText || '',
        }),
      ),
    }));
  };

  const handleStartVideo = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: { echoCancellation: true, noiseSuppression: true }
      });
      setVideoStream(stream);
      setShowVideo(true);
    } catch {
      showToast('Camera permission denied');
    }
  };

  const handleSavePrescription = async (form) => {
    const medicineList = getMedicineList(form.medicines || []);
    const medicinesText = medicineList.join(', ');
    const selectedTests = (form.recommendedTests || []).join(', ');
    const mergedNotes = buildMergedNotes(form.notes, selectedTests);
    const { fileName, documentId } = await createPrescriptionDocument({
      diagnosis: form.diagnosis,
      medicinesText,
      notesText: mergedNotes,
      icdCode: form.icdCode,
    });

    const entry = {
      id: documentId,
      diagnosis: form.diagnosis,
      patientName: patient.name,
      medicine: medicinesText || form.medicines?.[0]?.name || 'Prescription saved',
      date: new Date().toLocaleDateString('en-IN'),
      notes: mergedNotes,
      medicines: form.medicines || [],
      file: fileName,
      documentId,
    };
    setPrescriptions((prev) => [entry, ...prev]);
    if (onSavePrescription) onSavePrescription(entry);
    persistToPatientPortal({
      diagnosis: form.diagnosis,
      medicinesText,
      notesText: mergedNotes,
      fileName,
      documentId,
      icdCode: form.icdCode,
      severity: patient.chatbotSummary?.toLowerCase().includes('mild') ? 'Mild' : patient.chatbotSummary?.toLowerCase().includes('severe') ? 'Severe' : 'Moderate',
    });

    sendToPharmacy(`RX-${entry.id}`, medicineList, fileName);
    showToast(profile && medicineList.length ? 'Prescription saved and sent to nearby pharmacies' : 'Prescription saved');
  };

  const handleGeneratePrescription = async (form) => {
    const medicineText = (form.medicines || [])
      .map((item) => [item.name, item.dosage, item.frequency, item.duration].filter(Boolean).join(' '))
      .join(', ');
    const selectedTests = (form.recommendedTests || []).join(', ');
    const notesText = buildMergedNotes(form.notes, selectedTests);

    await generatePrescriptionPdf({
      doctorName: 'MESYS Doctor',
      patientName: patient.name,
      diagnosis: form.diagnosis || patient.problem,
      medicines: medicineText || 'No medicines listed',
      notes: notesText || 'No additional notes',
    });
    showToast('Prescription PDF generated');
  };

  const handleDraftPrescription = () => {
    showToast('Draft saved');
  };

  const handleVideoPrescription = async (payload) => {
    const medicines = getMedicineList(payload?.medicines || []);
    const medicinesText = medicines.join(', ');
    const mergedNotes = buildMergedNotes(payload?.notes || '', '');
    const { fileName, documentId } = await createPrescriptionDocument({
      diagnosis: payload?.diagnosis,
      medicinesText,
      notesText: mergedNotes || 'Generated from video consultation',
      icdCode: payload?.icdCode,
    });

    persistToPatientPortal({
      diagnosis: payload?.diagnosis,
      medicinesText,
      notesText: mergedNotes || 'Generated from video consultation',
      fileName,
      documentId,
      icdCode: payload?.icdCode,
      severity: patient.chatbotSummary?.toLowerCase().includes('mild') ? 'Mild' : patient.chatbotSummary?.toLowerCase().includes('severe') ? 'Severe' : 'Moderate',
    });

    const entry = {
      id: documentId,
      diagnosis: payload?.diagnosis,
      patientName: patient.name,
      medicine: medicinesText,
      date: new Date().toLocaleDateString('en-IN'),
      notes: mergedNotes,
      file: fileName,
      documentId,
    };
    setPrescriptions((previous) => [entry, ...previous]);
    onSavePrescription?.(entry);
    sendToPharmacy(`RX-VIDEO-${entry.id}`, medicines, fileName);
    showToast(profile && medicines.length ? 'Prescription sent to patient and pharmacies' : 'Prescription saved');
  };

  const handleViewReport = async (report) => {
    try {
      await previewLocalDocument(report);
    } catch (error) {
      showToast(error.message);
    }
  };

  const handlePreviewReport = (report) => {
    handleViewReport(report);
  };

  return (
    <MotionDiv className="doctor-route-page" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
      <div className="doctor-route-header">
        <h2>Patient Case</h2>
        <p>Complete patient profile and consultation notes.</p>
      </div>

      <div className="doctor-breadcrumb">
        <button className="doctor-link" onClick={() => navigate('/doctor/appointments')}>Appointments</button>
        <span>/</span>
        <span>Patient Case</span>
      </div>

      <section className="doctor-patient-card doctor-patient-card--premium">
        <div className="doctor-patient-card__identity">
          <div className="doctor-patient-card__name">{patient.name}</div>
          <div className="doctor-patient-card__meta">{patient.age} - {patient.gender}</div>
          <div className="doctor-patient-card__problem">Problem: {patient.problem}</div>
          <p className="doctor-patient-card__summary">{patient.chatbotSummary}</p>
        </div>
        <div className="doctor-patient-card__actions">
          <span className="severity-badge sev-moderate">{patient.severity || "Demo case"}</span>
          <button className="btn btn-primary doctor-action-btn" onClick={() => setActiveTab('Consultation')}>Start Consultation</button>
          <button className="btn btn-outline doctor-action-btn doctor-action-btn--ghost" onClick={() => navigate('/doctor/appointments')}>Back to Appointments</button>
        </div>
      </section>

      <PatientTabs activeTab={activeTab} onChange={setActiveTab} />

      {activeTab === 'Overview' && (
        <div className="doctor-tab-panel">
          {aiInsight && <section className="doctor-content-card doctor-ai-card doctor-overview-metrics">
            <div>
              <div className="doctor-ai-label">Possible Diagnosis</div>
              <div className="doctor-ai-value">{aiInsight.diagnosis}</div>
            </div>
            <div>
              <div className="doctor-ai-label">Risk Level</div>
              <div className="doctor-ai-value">{aiInsight.riskLevel}</div>
            </div>
            <div>
              <div className="doctor-ai-label">Risk Score</div>
              <div className="doctor-ai-value">{aiInsight.riskScore}</div>
            </div>
          </section>}

          <section className="doctor-content-card doctor-overview-summary">
            <h3>Chatbot Summary</h3>
            <p className="doctor-overview-summary__text">{patient.chatbotSummary}</p>
          </section>
        </div>
      )}

      {activeTab === 'Vitals' && (
        <div className="doctor-tab-panel">
          <section className="doctor-vitals-grid">
            {vitals.map((vital) => (
              <VitalsCard key={vital.label} label={vital.label} value={vital.value} unit={vital.unit} />
            ))}
          </section>
          <div className="doctor-vitals-trend">
            <div className="doctor-vitals-trend__line" />
            <div className="doctor-vitals-trend__label">Vitals trend (last 7 days)</div>
          </div>
        </div>
      )}

      {activeTab === 'Reports' && (
        <section className="doctor-content-card doctor-tab-panel">
          <div className="doctor-section-header">
            <h3>Lab Reports</h3>
            <label className="doctor-upload">
              Upload Report
              <input type="file" accept={DOCUMENT_ACCEPT} onChange={handleReportUpload} />
            </label>
          </div>
          <ReportsViewer reports={mergedReports} onView={handleViewReport} onPreview={handlePreviewReport} />
        </section>
      )}

      {activeTab === 'Prescriptions' && (
        <div className="doctor-tab-panel">
          <section className="doctor-content-card doctor-prescription-current-card">
            <h3>Current Prescription</h3>
            {prescriptions[0] ? (
              <div className="doctor-prescription-current">
                <div className="doctor-prescription-title">{prescriptions[0].medicine}</div>
                <div className="doctor-prescription-note">{prescriptions[0].notes || 'No doctor notes added.'}</div>
              </div>
            ) : (
              <div className="doctor-empty">No prescription saved yet.</div>
            )}
          </section>

          <section className="doctor-content-card doctor-prescription-history-card">
            <h3>Past Prescriptions</h3>
            <div className="doctor-prescription-history">
              {pastPrescriptions.map((item) => (
                <div key={item.id} className="doctor-prescription-item">
                  <div>
                    <div className="doctor-prescription-title">{item.medicine || item.diagnosis || item.file}</div>
                    <div className="doctor-prescription-meta">{item.date} - {item.doctor}</div>
                  </div>
                  <div className="doctor-prescription-note">{item.notes}</div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {activeTab === 'History' && (
        <section className="doctor-content-card doctor-tab-panel">
          <h3>Patient History</h3>
          <div className="doctor-history-item">Past Issue: {patient.history.issue}</div>
          <div className="doctor-history-item">Medicines: {patient.history.medicines}</div>
          <div className="doctor-history-item">Last Visit: {patient.history.lastVisit}</div>
        </section>
      )}

      {activeTab === 'Consultation' && (
        <section className="doctor-consultation-stack doctor-tab-panel">
          <DoctorRealtimeConsultationPanel
            patient={patient}
            onStartVideo={handleStartVideo}
            doctorNotes={notes}
            onDoctorNotesChange={setNotes}
          />

          <div className="doctor-content-card">
            <div className="doctor-section-header">
              <h3>Prescription</h3>
              <label className="doctor-upload">
                Upload Prescription
                <input type="file" accept={DOCUMENT_ACCEPT} onChange={handlePrescriptionUpload} />
              </label>
            </div>
            <PrescriptionForm
              initialValues={DEFAULT_PRESCRIPTION_FORM}
              onGenerate={handleGeneratePrescription}
              onSaveDraft={handleDraftPrescription}
              onSave={handleSavePrescription}
            />
          </div>
        </section>
      )}

      {toast && <div className="doctor-toast">{toast}</div>}

      {showVideo && (
        <VideoConsultationModal
          patientName={patient.name}
          initialStream={videoStream}
          onSendPrescription={handleVideoPrescription}
          onClose={() => setShowVideo(false)}
        />
      )}
    </MotionDiv>
  );
}

