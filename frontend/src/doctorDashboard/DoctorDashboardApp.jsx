import { useEffect, useMemo, useRef, useState } from 'react';
import { getHealthData, subscribeHealthData, updateHealthData } from '../shared/healthStore';
import AppointmentsBoard from './components/AppointmentsBoard';
import DashboardPrescriptionPanel from './components/DashboardPrescriptionPanel';
import DoctorActionPanel from './components/DoctorActionPanel';
import IcuPatientMonitoringSection from './components/IcuPatientMonitoringSection';
import DoctorTopNavbar from './components/DoctorTopNavbar';
import PatientCaseViewModular from './components/PatientCaseViewModular';
import VideoConsultationModal from './components/VideoConsultationModal';
import DashboardPage from './pages/DashboardPage';
import {
  DASHBOARD_ALERTS,
  DOCTOR_APPOINTMENTS,
  DOCTOR_PRESCRIPTIONS,
  DOCTOR_PROFILE,
  PATIENT_REGISTRY,
} from './data/doctorMockData';
import { buildAiDoctorInsights, fetchPatientCaseData, generatePrescriptionPdf } from './services/doctorApi';
import { createPrescriptionRequest } from '../shared/pharmacyService';
import { buildDoctorDiagnosisSync, mergePatientClinicalDecision } from '../services/patientSymptomIcuApi';
import './doctorDashboard.css';

function formatDateForPatient(date) {
  return new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function toMin(time = '') {
  const [clock, period] = time.split(' ');
  if (!clock || !period) return 0;
  const [h, m] = clock.split(':').map(Number);
  const hour = period === 'PM' && h < 12 ? h + 12 : period === 'AM' && h === 12 ? 0 : h;
  return hour * 60 + (m || 0);
}

function badge(status) {
  if (status === 'accepted') return 'badge-blue';
  if (status === 'completed') return 'badge-green';
  if (status === 'pending') return 'badge-amber';
  return 'badge-gray';
}

export default function DoctorDashboardApp({ onLogout }) {
  const [activeMenu, setActiveMenu] = useState('dashboard');
  const [appointments, setAppointments] = useState(DOCTOR_APPOINTMENTS);
  const [prescriptions, setPrescriptions] = useState(DOCTOR_PRESCRIPTIONS);
  const [shared, setShared] = useState(getHealthData());
  const [apptTab, setApptTab] = useState('all');
  const [patientsView, setPatientsView] = useState('list');
  const [patientQuery, setPatientQuery] = useState('');
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [patientCase, setPatientCase] = useState(null);
  const [loadingCase, setLoadingCase] = useState(false);
  const [showVideoConsult, setShowVideoConsult] = useState(false);
  const [videoPatient, setVideoPatient] = useState(null);
  const [recordingState, setRecordingState] = useState('Not recording');
  const [voiceNotes, setVoiceNotes] = useState([]);
  const [toast, setToast] = useState('');
  const [showInlinePatientCase, setShowInlinePatientCase] = useState(false);
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const toastTimer = useRef(null);

  useEffect(() => subscribeHealthData(setShared), []);
  useEffect(() => () => toastTimer.current && clearTimeout(toastTimer.current), []);

  const notify = (text) => {
    setToast(text);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 2500);
  };

  const pending = useMemo(() => appointments.filter((x) => x.status === 'pending'), [appointments]);
  const accepted = useMemo(() => appointments.filter((x) => x.status === 'accepted'), [appointments]);
  const completed = useMemo(() => appointments.filter((x) => x.status === 'completed'), [appointments]);
  const filteredPatients = useMemo(() => {
    const q = patientQuery.toLowerCase().trim();
    if (!q) return PATIENT_REGISTRY;
    return PATIENT_REGISTRY.filter((p) => p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q) || p.condition.toLowerCase().includes(q));
  }, [patientQuery]);

  const alerts = useMemo(() => {
    if (!patientCase) return [];
    const list = [];
    const v = patientCase.vitals || {};
    if ((patientCase.chatbotSummary?.severity || '').toLowerCase() === 'severe') list.push('Severe chatbot classification detected.');
    if (Number(v.sbp) >= 140 || Number(v.dbp) >= 90) list.push('Abnormal blood pressure detected.');
    if (Number(v.spo2) < 94) list.push('Low oxygen saturation detected.');
    if (!patientCase.labs?.length) list.push('Missing lab reports.');
    return list;
  }, [patientCase]);

  const aiInsights = useMemo(() => (patientCase ? buildAiDoctorInsights(patientCase) : {
    possibleDiagnosis: '-', riskAlerts: [], suggestedTests: [], trendAnalysis: { bloodPressure: 'Stable', weight: 'Stable' }, riskScore: 0, emergency: false,
  }), [patientCase]);

  const allAlerts = useMemo(() => {
    const severe = pending.filter((x) => (x.chatbotSeverity || '').toLowerCase() === 'severe').map((x) => ({
      id: `p-${x.id}`, patientName: x.patientName, patientId: x.patientId, text: `Severe AI symptom classification for ${x.patientName}.`, tone: 'danger',
    }));
    return [...DASHBOARD_ALERTS, ...severe];
  }, [pending]);

  const sidebarCounts = {
    pending: pending.length,
    missingReports: allAlerts.filter((x) => x.tone === 'warning').length,
  };

  const dashboardPatients = useMemo(() => {
    const map = new Map();
    appointments.forEach((item) => {
      if (!map.has(item.patientId)) {
        map.set(item.patientId, item);
      }
    });
    return Array.from(map.values());
  }, [appointments]);

  const openCase = async (appointment, allowPending = false, inline = true) => {
    if (!appointment) return;
    if (appointment.status === 'pending' && !allowPending) {
      notify('Accept appointment first to open patient case.');
      return;
    }
    setLoadingCase(true);
    setSelectedAppointment(appointment);
    try {
      const data = await fetchPatientCaseData(appointment);
      setPatientCase(data);
      if (inline) {
        setShowInlinePatientCase(true);
      } else {
        setPatientsView('case');
        setActiveMenu('patients');
      }
      notify(`Opened case: ${appointment.patientName}`);
    } catch {
      notify('Could not load patient case details.');
    } finally {
      setLoadingCase(false);
    }
  };

  const acceptAppointment = async (appointment) => {
    setAppointments((prev) => prev.map((x) => (x.id === appointment.id ? { ...x, status: 'accepted' } : x)));
    await openCase({ ...appointment, status: 'accepted' }, true, true);
  };

  const saveConsultation = (form) => {
    if (!selectedAppointment || !patientCase) return notify('Open a patient case before saving.');
    const createdAt = Date.now();
    const createdDate = formatDateForPatient(new Date());
    const prescriptionFileName = `doctor-prescription-${createdAt}.pdf`;

    updateHealthData((current) => {
      const next = { ...current };
      next.records = [
        {
          id: createdAt,
          date: createdDate,
          symptoms: selectedAppointment.reason,
          diagnosis: form.diagnosis || 'Doctor review completed',
          medicines: form.medicines || 'Refer prescription',
          doctor: DOCTOR_PROFILE.name,
          severity: (patientCase.chatbotSummary?.severity || 'mild').toLowerCase(),
        },
        ...current.records,
      ];
      if (form.followUpDate && form.followUpTime) {
        const d = new Date(form.followUpDate);
        next.appointments = [
          ...current.appointments,
          {
            id: createdAt + 1,
            doctor: DOCTOR_PROFILE.name,
            spec: DOCTOR_PROFILE.specialization,
            date: String(d.getDate()),
            month: d.toLocaleString('en', { month: 'short' }),
            time: form.followUpTime,
            type: 'Follow-up',
            status: 'pending',
            reason: 'Doctor follow-up',
          },
        ];
      }
      if (form.medicines) {
        next.prescriptions = [
          {
            id: createdAt + 2,
            date: createdDate,
            doctor: DOCTOR_PROFILE.name,
            notes: form.notes || form.lifestyle || 'Clinical follow-up advice',
            file: prescriptionFileName,
            fileUrl: '',
          },
          ...current.prescriptions,
        ];
      }
      next.patientClinicalDecision = mergePatientClinicalDecision(
        current.patientClinicalDecision,
        buildDoctorDiagnosisSync({
          diagnosis: form.diagnosis || 'Doctor review completed',
          icdCode: form.icdCode || current.patientClinicalDecision?.icd10Code || 'R69',
          severity: patientCase.chatbotSummary?.severity || 'Moderate',
          doctorName: DOCTOR_PROFILE.name,
          notes: form.notes || form.lifestyle || '',
        }),
      );
      if (form.suggestedTests) {
        next.labReports = [
          {
            id: createdAt + 3,
            name: `Suggested Tests: ${form.suggestedTests}`,
            date: createdDate,
            file: 'doctor-test-recommendation.pdf',
            fileUrl: '',
          },
          ...current.labReports,
        ];
      }
      return next;
    });

    if (form.medicines) {
      createPrescriptionRequest({
        prescriptionId: `RX-${createdAt}`,
        patientId: selectedAppointment.patientId,
        patientName: selectedAppointment.patientName,
        patientLocation: shared.patientLocation || selectedAppointment.reason || '',
        medicines: form.medicines,
        prescriptionFile: prescriptionFileName,
      });
      notify('Consultation saved and prescription forwarded to nearby pharmacy.');
      return;
    }

    notify('Consultation saved and synced to patient dashboard.');
  };

  const sendQuickPrescription = (form) => {
    if (!selectedAppointment || !patientCase) return notify('Open a patient case before sending prescription.');
    
    const createdAt = Date.now();
    const createdDate = formatDateForPatient(new Date());
    const prescriptionFileName = `quick-prescription-${createdAt}.pdf`;

    updateHealthData((current) => {
      const next = { ...current };
      
      // Add to records for history
      next.records = [
        {
          id: createdAt,
          date: createdDate,
          symptoms: selectedAppointment.reason,
          diagnosis: form.diagnosis,
          medicines: form.medicines,
          doctor: DOCTOR_PROFILE.name,
          severity: (patientCase.chatbotSummary?.severity || 'mild').toLowerCase(),
        },
        ...current.records,
      ];

      // Add to prescriptions (visible in patient Records page)
      next.prescriptions = [
        {
          id: createdAt + 1,
          date: createdDate,
          doctor: DOCTOR_PROFILE.name,
          notes: form.notes || 'Quick prescription from consultation',
          file: prescriptionFileName,
          fileUrl: '',
        },
        ...current.prescriptions,
      ];
      next.patientClinicalDecision = mergePatientClinicalDecision(
        current.patientClinicalDecision,
        buildDoctorDiagnosisSync({
          diagnosis: form.diagnosis,
          icdCode: form.icdCode || current.patientClinicalDecision?.icd10Code || 'R69',
          severity: patientCase.chatbotSummary?.severity || 'Moderate',
          doctorName: DOCTOR_PROFILE.name,
          notes: form.notes || '',
        }),
      );

      return next;
    });

    // Forward to pharmacy
    createPrescriptionRequest({
      prescriptionId: `RX-${createdAt}`,
      patientId: selectedAppointment.patientId,
      patientName: selectedAppointment.patientName,
      patientLocation: shared.patientLocation || selectedAppointment.reason || '',
      medicines: form.medicines,
      prescriptionFile: prescriptionFileName,
    });

    notify(`✓ Quick prescription sent to ${selectedAppointment.patientName} and nearby pharmacies.`);
  };

  const saveDashboardPrescription = (form) => {
    if (!form.patientId) return notify('Please select a patient first.');
    if (!form.diagnosis.trim()) return notify('Diagnosis is required.');
    if (!form.medicines.trim()) return notify('Add at least one medicine.');

    const createdAt = Date.now();
    const createdDate = formatDateForPatient(new Date());
    const prescriptionFileName = `manual-prescription-${createdAt}.pdf`;
    const target = appointments.find((item) => String(item.patientId) === String(form.patientId));
    const patientName = form.patientName || target?.patientName || 'Patient';
    const severity = (target?.chatbotSeverity || 'mild').toLowerCase();

    updateHealthData((current) => {
      const next = { ...current };
      next.records = [
        {
          id: createdAt,
          date: createdDate,
          symptoms: form.reason || target?.reason || 'Doctor manual entry',
          diagnosis: form.diagnosis,
          medicines: form.medicines,
          doctor: DOCTOR_PROFILE.name,
          severity,
        },
        ...current.records,
      ];

      next.prescriptions = [
        {
          id: createdAt + 1,
          date: createdDate,
          doctor: DOCTOR_PROFILE.name,
          notes: form.notes || form.lifestyle || 'Manual dashboard prescription',
          file: prescriptionFileName,
          fileUrl: '',
        },
        ...current.prescriptions,
      ];
      next.patientClinicalDecision = mergePatientClinicalDecision(
        current.patientClinicalDecision,
        buildDoctorDiagnosisSync({
          diagnosis: form.diagnosis,
          icdCode: form.icdCode || current.patientClinicalDecision?.icd10Code || 'R69',
          severity,
          doctorName: DOCTOR_PROFILE.name,
          notes: form.notes || form.lifestyle || '',
        }),
      );

      if (form.suggestedTests) {
        next.labReports = [
          {
            id: createdAt + 2,
            name: `Suggested Tests: ${form.suggestedTests}`,
            date: createdDate,
            file: `tests-${createdAt}.pdf`,
            fileUrl: '',
          },
          ...current.labReports,
        ];
      }

      return next;
    });

    setPrescriptions((prev) => [
      {
        id: createdAt + 3,
        patientName,
        rxNo: `RX-${String(createdAt).slice(-4)}`,
        details: `${form.diagnosis} · ${form.medicines}`,
        status: 'Pending send',
      },
      ...prev,
    ]);

    createPrescriptionRequest({
      prescriptionId: `RX-${createdAt}`,
      patientId: form.patientId,
      patientName,
      patientLocation: shared.patientLocation || '',
      medicines: form.medicines,
      prescriptionFile: prescriptionFileName,
    });

    notify(`Prescription saved and forwarded for ${patientName}.`);
  };

  const generateDashboardPrescription = async (form) => {
    if (!form.patientId) return notify('Select patient before generating PDF.');
    if (!form.diagnosis.trim()) return notify('Diagnosis is required for PDF.');
    if (!form.medicines.trim()) return notify('Add medicines for PDF.');

    await generatePrescriptionPdf({
      doctorName: DOCTOR_PROFILE.name,
      patientName: form.patientName || 'Patient',
      diagnosis: form.diagnosis,
      medicines: form.medicines,
      notes: form.notes,
    });
    notify('Prescription file generated.');
  };

  const openVideoConsultation = (appointment) => {
    setVideoPatient(appointment);
    setShowVideoConsult(true);
  };

  const sendVideoPrescription = (form) => {
    if (!videoPatient) return notify('No patient selected for video consultation.');
    
    const createdAt = Date.now();
    const createdDate = formatDateForPatient(new Date());
    const prescriptionFileName = `video-prescription-${createdAt}.pdf`;

    updateHealthData((current) => {
      const next = { ...current };
      
      // Add to records
      next.records = [
        {
          id: createdAt,
          date: createdDate,
          symptoms: videoPatient.reason || 'Video consultation',
          diagnosis: form.diagnosis,
          medicines: form.medicines,
          doctor: DOCTOR_PROFILE.name,
          severity: (videoPatient.chatbotSeverity || 'mild').toLowerCase(),
        },
        ...current.records,
      ];

      // Add to prescriptions
      next.prescriptions = [
        {
          id: createdAt + 1,
          date: createdDate,
          doctor: DOCTOR_PROFILE.name,
          notes: form.notes || 'Video consultation prescription',
          file: prescriptionFileName,
          fileUrl: '',
        },
        ...current.prescriptions,
      ];
      next.patientClinicalDecision = mergePatientClinicalDecision(
        current.patientClinicalDecision,
        buildDoctorDiagnosisSync({
          diagnosis: form.diagnosis,
          icdCode: form.icdCode || current.patientClinicalDecision?.icd10Code || 'R69',
          severity: videoPatient.chatbotSeverity || 'Moderate',
          doctorName: DOCTOR_PROFILE.name,
          notes: form.notes || '',
        }),
      );

      return next;
    });

    // Forward to pharmacy
    createPrescriptionRequest({
      prescriptionId: `RX-VIDEO-${createdAt}`,
      patientId: videoPatient.patientId,
      patientName: videoPatient.patientName,
      patientLocation: shared.patientLocation || videoPatient.reason || '',
      medicines: form.medicines,
      prescriptionFile: prescriptionFileName,
    });

    notify(`✓ Prescription from video consultation sent to ${videoPatient.patientName}`);
    setShowVideoConsult(false);
    setVideoPatient(null);
  };

  const completeConsultation = () => {
    if (!selectedAppointment) return notify('No active case.');
    setAppointments((prev) => prev.map((x) => (x.id === selectedAppointment.id ? { ...x, status: 'completed' } : x)));
    setSelectedAppointment((prev) => (prev ? { ...prev, status: 'completed' } : prev));
    notify('Consultation marked as completed.');
  };

  const attachPrescriptionFile = (file) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    updateHealthData((current) => ({
      ...current,
      prescriptions: [{ id: Date.now(), date: formatDateForPatient(new Date()), doctor: DOCTOR_PROFILE.name, notes: 'Uploaded by doctor', file: file.name, fileUrl: url }, ...current.prescriptions],
    }));
    notify(`Prescription uploaded: ${file.name}`);
  };

  const openFromRegistry = async (patient) => {
    const exists = appointments.find((x) => x.patientId === patient.id && x.status === 'accepted') || appointments.find((x) => x.patientId === patient.id && x.status === 'completed');
    if (exists) return openCase(exists, true);
    const pendingAppt = appointments.find((x) => x.patientId === patient.id && x.status === 'pending');
    if (pendingAppt) return acceptAppointment(pendingAppt);
    const virtual = { id: Date.now(), patientId: patient.id, patientName: patient.name, age: Number(patient.ageGender) || 35, gender: patient.ageGender.includes('F') ? 'Female' : 'Male', reason: patient.condition, date: new Date().toISOString().slice(0, 10), time: '12:00 PM', status: 'accepted', chatbotSeverity: patient.risk.includes('High') ? 'Severe' : patient.risk.includes('Medium') ? 'Moderate' : 'Mild', urgency: 'Registry' };
    setAppointments((prev) => [virtual, ...prev]);
    await openCase(virtual, true);
  };

  const startVoiceRecording = async () => {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') return setRecordingState('Voice notes unavailable in this browser');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => e.data.size > 0 && chunksRef.current.push(e.data);
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setVoiceNotes((prev) => [{ id: Date.now(), url: URL.createObjectURL(blob), label: `Voice note ${prev.length + 1}` }, ...prev]);
        setRecordingState('Voice note captured');
      };
      recorder.start();
      recorderRef.current = recorder;
      setRecordingState('Recording... click stop to save');
    } catch {
      setRecordingState('Microphone access denied');
    }
  };

  const stopVoiceRecording = () => {
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      recorder.stop();
      setRecordingState('Saving voice note...');
      return;
    }
    setRecordingState('Not recording');
  };

  const sendPrescription = (id) => {
    setPrescriptions((prev) => prev.map((x) => (x.id === id ? { ...x, status: 'Sent' } : x)));
    notify('Prescription sent to patient.');
  };

  const schedule = appointments.filter((x) => x.status !== 'completed').sort((a, b) => toMin(a.time) - toMin(b.time)).slice(0, 6);
  const avgBmi = (shared.vitalsHistory || []).length ? (shared.vitalsHistory.reduce((s, x) => s + Number(x.bmi || 0), 0) / shared.vitalsHistory.length).toFixed(1) : '0';
  const avgBp = (shared.vitalsHistory || []).length ? Math.round(shared.vitalsHistory.reduce((s, x) => s + Number(x.sbp || 0), 0) / shared.vitalsHistory.length) : 0;

  return (
    <div className="doctor-shell">
      <DoctorTopNavbar active={activeMenu} setActive={(menu) => { setActiveMenu(menu); if (menu !== 'patients') setPatientsView('list'); }} counts={sidebarCounts} doctorName={DOCTOR_PROFILE.name} onLogout={onLogout} />
      {toast ? <div className="doctor-notif show">{toast}</div> : null}

      <main className="doctor-main-with-nav">
          {showInlinePatientCase && patientCase ? (
            <div className="doctor-inline-patient-case">
              <div className="doctor-inline-case-header">
                <button className="btn btn-outline" onClick={() => { setShowInlinePatientCase(false); setPatientCase(null); }}>← Back to Appointments</button>
              </div>
              <PatientCaseViewModular 
                patientCase={patientCase} 
                aiInsights={aiInsights} 
                alerts={alerts} 
                actionPanel={<DoctorActionPanel onSaveConsultation={saveConsultation} onGeneratePrescription={async (form) => { if (!patientCase) return notify('Open a patient case first.'); await generatePrescriptionPdf({ doctorName: DOCTOR_PROFILE.name, patientName: patientCase.basicInfo.name, diagnosis: form.diagnosis, medicines: form.medicines, notes: form.notes }); notify('Prescription file generated.'); }} onAttachFile={attachPrescriptionFile} recordingState={recordingState} onDraft={() => notify('Draft saved.')} onCompleteCase={completeConsultation} />} 
                onBack={() => { setShowInlinePatientCase(false); setPatientCase(null); }} 
                onEmergency={() => notify('Emergency alert sent to hospital response team.')}
                onQuickPrescribe={sendQuickPrescription}
                onVideoStart={openVideoConsultation}
              />
            </div>
          ) : activeMenu === 'dashboard' ? <DashboardPage appointments={appointments} onViewAppointment={openCase} onAccept={acceptAppointment} /> : null}

          {activeMenu === 'appointments' ? <section className="card"><div className="doctor-page-head compact"><div><h2>Appointments</h2><p>Accept, review and complete consultations.</p></div></div><div className="doctor-chip-tabs">{[{ id: 'all', label: `All (${appointments.length})` }, { id: 'pending', label: `Pending (${pending.length})` }, { id: 'accepted', label: `Accepted (${accepted.length})` }, { id: 'completed', label: `Completed (${completed.length})` }].map((t) => <button key={t.id} className={`doctor-chip-tab ${apptTab === t.id ? 'active' : ''}`} onClick={() => setApptTab(t.id)}>{t.label}</button>)}</div><AppointmentsBoard appointments={appointments} onAccept={acceptAppointment} onOpen={openCase} onVideoStart={openVideoConsultation} mode="list" statusFilter={apptTab} /></section> : null}

          {activeMenu === 'patients' ? loadingCase ? <section className="card"><div className="empty-state"><div className="empty-text">Loading patient case...</div></div></section> : patientsView === 'case' ? <>
            <PatientCaseViewModular 
              patientCase={patientCase} 
              aiInsights={aiInsights} 
              alerts={alerts} 
              actionPanel={<DoctorActionPanel onSaveConsultation={saveConsultation} onGeneratePrescription={async (form) => { if (!patientCase) return notify('Open a patient case first.'); await generatePrescriptionPdf({ doctorName: DOCTOR_PROFILE.name, patientName: patientCase.basicInfo.name, diagnosis: form.diagnosis, medicines: form.medicines, notes: form.notes }); notify('Prescription file generated.'); }} onAttachFile={attachPrescriptionFile} recordingState={recordingState} onDraft={() => notify('Draft saved.')} onCompleteCase={completeConsultation} />} 
              onBack={() => setPatientsView('list')} 
              onEmergency={() => notify('Emergency alert sent to hospital response team.')}
              onQuickPrescribe={sendQuickPrescription}
              onVideoStart={openVideoConsultation}
            />
            {voiceNotes.length ? <section className="card"><div className="card-title">Voice Notes</div><div className="doctor-voice-list">{voiceNotes.map((n) => <div key={n.id} className="doctor-voice-item"><span>{n.label}</span><audio controls src={n.url} /></div>)}</div></section> : null}
          </> : <section className="card"><div className="doctor-page-head compact"><div><h2>Patients Registry</h2><p>Open complete patient case after appointment acceptance.</p></div><input className="form-input doctor-patient-search" placeholder="Search patient" value={patientQuery} onChange={(e) => setPatientQuery(e.target.value)} /></div><div className="doctor-table-wrap"><table className="doctor-patient-table"><thead><tr><th>Patient</th><th>ID</th><th>Age/Gender</th><th>Condition</th><th>Risk</th><th>Action</th></tr></thead><tbody>{filteredPatients.map((p) => <tr key={p.id}><td>{p.name}</td><td>{p.id}</td><td>{p.ageGender}</td><td>{p.condition}</td><td><span className={`badge ${p.risk.includes('High') ? 'badge-red' : p.risk.includes('Medium') ? 'badge-amber' : 'badge-green'}`}>{p.risk}</span></td><td><button className="btn btn-view" onClick={() => openFromRegistry(p)}>Open Case</button></td></tr>)}</tbody></table></div></section> : null}

          {activeMenu === 'analytics' ? <><section className="card doctor-page-head compact"><div><h2>Health Trend Analysis</h2><p>Risk-focused metrics from patient vitals and records.</p></div></section><section className="three-col"><article className="card"><div className="card-title">Average BMI</div><div className="doctor-metric-value">{avgBmi}</div><div className="doctor-metric-sub">Vitals history</div></article><article className="card"><div className="card-title">Average Systolic BP</div><div className="doctor-metric-value">{avgBp}</div><div className="doctor-metric-sub">BP trend</div></article><article className="card"><div className="card-title">Critical Queue</div><div className="doctor-metric-value">{pending.filter((x) => (x.chatbotSeverity || '').toLowerCase() === 'severe').length}</div><div className="doctor-metric-sub">Needs immediate review</div></article></section><section className="card"><div className="card-title">Trend Signals</div><div className="doctor-trend-row"><span>Blood Pressure</span><div className="doctor-trend-bar-bg"><div className="doctor-trend-bar-fill red" style={{ width: '72%' }} /></div><strong>{aiInsights.trendAnalysis.bloodPressure || 'Stable'}</strong></div><div className="doctor-trend-row"><span>Weight</span><div className="doctor-trend-bar-bg"><div className="doctor-trend-bar-fill amber" style={{ width: '64%' }} /></div><strong>{aiInsights.trendAnalysis.weight || 'Stable'}</strong></div><div className="doctor-trend-row"><span>Patient Risk Score</span><div className="doctor-trend-bar-bg"><div className="doctor-trend-bar-fill blue" style={{ width: `${Math.max(25, aiInsights.riskScore || 35)}%` }} /></div><strong>{aiInsights.riskScore || 35}</strong></div></section></> : null}

          {activeMenu === 'prescriptions' ? <section className="card"><div className="doctor-page-head compact"><div><h2>Prescription Tracking</h2><p>Track generated and sent prescriptions.</p></div></div>{patientCase ? (patientCase.records?.length ? <div className="doctor-prescription-grid">{patientCase.records.map((r) => <article key={r.id} className="doctor-prescription-card"><div className="doctor-prescription-head"><div><div className="name">{patientCase.name}</div><div className="meta">Date: {r.date}</div></div><span className="badge badge-green">Sent</span></div><div className="doctor-prescription-body">{r.diagnosis} · {r.medicines?.join(', ') || 'No medicines'}</div><div className="doctor-prescription-actions"><button className="btn btn-secondary" onClick={() => notify(`Preview: ${r.diagnosis}`)}>Preview</button></div></article>)}</div> : <div className="empty-state"><div className="empty-text">No prescriptions for this patient yet.</div></div>) : <div className="empty-state"><div className="empty-text">Open a patient case to view prescriptions.</div></div>}</section> : null}

          {activeMenu === 'reports' ? <section className="card"><div className="doctor-page-head compact"><div><h2>Lab Reports</h2><p>Preview and download uploaded reports.</p></div></div>{patientCase ? (patientCase.labs?.length ? <div className="doctor-table-wrap"><table className="doctor-patient-table"><thead><tr><th>Report</th><th>Date</th><th>File</th><th>Actions</th></tr></thead><tbody>{patientCase.labs.map((l) => <tr key={l.id}><td>{l.name}</td><td>{l.date}</td><td>{l.file}</td><td className="doctor-actions-cell"><button className="btn btn-secondary" onClick={() => notify(`Preview: ${l.name}`)}>Preview</button><a className="btn btn-view" href={l.fileUrl || '#'} download={l.file}>Download</a></td></tr>)}</tbody></table></div> : <div className="empty-state"><div className="empty-text">No lab reports for this patient.</div></div>) : <div className="empty-state"><div className="empty-text">Open a patient case to view lab reports.</div></div>}</section> : null}

          {activeMenu === 'icu-monitoring' ? <IcuPatientMonitoringSection /> : null}

          {showVideoConsult && videoPatient ? (
            <VideoConsultationModal
              patientName={videoPatient.patientName}
              onClose={() => setShowVideoConsult(false)}
              onSendPrescription={sendVideoPrescription}
            />
          ) : null}
      </main>
    </div>
  );
}



