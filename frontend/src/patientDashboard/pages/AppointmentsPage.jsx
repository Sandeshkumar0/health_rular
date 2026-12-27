import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Mic, MicOff, Sparkles } from 'lucide-react';
import MesysLogo from '../components/common/MesysLogo';
import { DOCTORS, SYMPTOM_MAP } from '../data/mockData';
import { usePatientData } from '../../shared/usePatientData';

const TRIAGE_EMERGENCY_KEYWORDS = [
  'chest pain',
  'breathless',
  'breathing issue',
  'faint',
  'unconscious',
  'stroke',
  'bleeding',
  'severe',
];

function getSpeechRecognition() {
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

function mapSpecializations(symptomText) {
  const keyword = symptomText.toLowerCase();
  return Object.entries(SYMPTOM_MAP)
    .filter(([entry]) => keyword.includes(entry))
    .flatMap(([, value]) => value);
}

function buildTriage(symptomText, doctors) {
  const specializations = mapSpecializations(symptomText);
  const emergency = TRIAGE_EMERGENCY_KEYWORDS.some((keyword) =>
    symptomText.toLowerCase().includes(keyword),
  );

  const severity = emergency
    ? 'High Risk'
    : specializations.length > 1
      ? 'Moderate'
      : 'Low';

  const assignedDoctor =
    doctors.find((doctor) =>
      specializations.some((spec) =>
        doctor.spec.toLowerCase().includes(spec.toLowerCase()),
      ),
    ) || doctors[0] || null;

  return {
    severity,
    emergency,
    specializations,
    assignedDoctor,
    eta: emergency ? 'Immediate triage' : 'Within 15-20 minutes',
  };
}

export default function AppointmentsPage() {
  const [sub, setSub] = useState('upcoming');
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [reschedulingId, setReschedulingId] = useState(null);
  const [bookDate, setBookDate] = useState('');
  const [bookTime, setBookTime] = useState('');
  const [symptomFilter, setSymptomFilter] = useState('');
  const [booked, setBooked] = useState(false);
  const [actionMessage, setActionMessage] = useState('');
  const [triageResult, setTriageResult] = useState(null);
  const [triageLoading, setTriageLoading] = useState(false);
  const [voiceListening, setVoiceListening] = useState(false);
  const { data, updateData } = usePatientData();
  const recognitionRef = useRef(null);
  const triageTimerRef = useRef(null);

  const appointments = data.appointments;

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      }
      if (triageTimerRef.current) {
        clearTimeout(triageTimerRef.current);
      }
    };
  }, []);

  const filteredDocs = symptomFilter
    ? DOCTORS.filter((doctor) => {
        const specs = mapSpecializations(symptomFilter);
        return specs.length === 0 || specs.some((spec) => doctor.spec.toLowerCase().includes(spec.toLowerCase()));
      })
    : DOCTORS;

  const showMessage = (message) => {
    setActionMessage(message);
    setTimeout(() => setActionMessage(''), 2200);
  };

  const confirmBooking = () => {
    if (!selectedDoc || !bookDate || !bookTime) {
      showMessage('Please select doctor, date and time.');
      return;
    }

    const dateObject = new Date(bookDate + 'T00:00:00');
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (dateObject < today) {
      showMessage('Choose today or a future date.');
      return;
    }
    const entry = {
      id: reschedulingId ?? crypto.randomUUID(),
      appointmentDate: bookDate,
      doctor: selectedDoc.name,
      spec: selectedDoc.spec,
      date: dateObject.getDate().toString(),
      month: dateObject.toLocaleString('en', { month: 'short' }),
      time: bookTime,
      type: 'Consultation',
      status: 'pending',
      reason: symptomFilter || 'General consultation',
    };

    updateData((current) => ({
      ...current,
      appointments: reschedulingId === null
        ? [...current.appointments, entry]
        : current.appointments.map((appointment) => appointment.id === reschedulingId ? entry : appointment),
    }));

    setBooked(true);
    setSelectedDoc(null);
    setReschedulingId(null);
    setBookDate('');
    setBookTime('');

    setTimeout(() => {
      setBooked(false);
      setSub('upcoming');
    }, 2000);

    showMessage('Appointment booked successfully.');
  };

  const cancelAppointment = (appointmentId) => {
    updateData((current) => ({
      ...current,
      appointments: current.appointments.map((item) => (item.id === appointmentId ? { ...item, status: 'cancelled' } : item)),
    }));
    showMessage('Appointment marked as cancelled.');
  };

  const rescheduleAppointment = (appointment) => {
    const matchingDoctor =
      DOCTORS.find((doctor) => appointment.doctor.includes(doctor.name.replace('Dr. ', ''))) || null;
    setSelectedDoc(matchingDoctor);
    setReschedulingId(appointment.id);
    setSymptomFilter(appointment.reason || appointment.problem || '');
    setBookDate(appointment.appointmentDate || '');
    setBookTime(appointment.time || '');
    setSub('book');
    showMessage('Choose new date/time and confirm booking.');
  };

  const viewSummary = (appointment) => {
    showMessage(`Summary: ${appointment.doctor} consultation for ${appointment.type}.`);
  };

  const runSmartTriage = () => {
    if (!symptomFilter.trim()) {
      showMessage('Add symptoms first to run smart triage.');
      return;
    }

    if (triageTimerRef.current) {
      clearTimeout(triageTimerRef.current);
    }

    setTriageLoading(true);
    setTriageResult(null);

    triageTimerRef.current = setTimeout(() => {
      const result = buildTriage(symptomFilter, filteredDocs.length ? filteredDocs : DOCTORS);
      setTriageResult(result);
      setTriageLoading(false);

      if (!selectedDoc && result.assignedDoctor) {
        setSelectedDoc(result.assignedDoctor);
      }

      showMessage(
        result.emergency
          ? 'Emergency flag detected. Please book earliest slot.'
          : 'AI triage completed. Doctor assignment is ready.',
      );
    }, 1300);
  };

  const toggleVoiceInput = () => {
    if (voiceListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setVoiceListening(false);
      return;
    }

    const SpeechRecognition = getSpeechRecognition();
    if (!SpeechRecognition) {
      showMessage('Voice input is not supported in this browser.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      if (!transcript) return;
      setSymptomFilter((prev) => (prev ? `${prev}, ${transcript}` : transcript));
      showMessage('Voice note captured into symptom field.');
    };

    recognition.onerror = () => {
      showMessage('Microphone permission is required for voice input.');
      setVoiceListening(false);
    };

    recognition.onend = () => {
      setVoiceListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
    setVoiceListening(true);
  };

  return (
    <div className="page">
      <div className="page-hero">
        <div className="page-hero-content">

          <h1>Appointments</h1>
          <p>Manage your doctor visits, past and upcoming</p>
        </div>
        <div className="page-hero-badge">Smart Doctor Mapping</div>
      </div>

      {booked ? <div className="alert-strip alert-success mb-16">Appointment booked successfully</div> : null}
      {actionMessage ? <div className="alert-strip alert-info mb-16">{actionMessage}</div> : null}

      <div className="sub-tabs">
        {[
          { id: 'upcoming', label: 'Upcoming' },
          { id: 'past', label: 'Past' },
          { id: 'book', label: 'Book New' },
        ].map((tab) => (
          <button key={tab.id} className={`sub-tab${sub === tab.id ? ' active' : ''}`} onClick={() => setSub(tab.id)}>
            {tab.label}
          </button>
        ))}
      </div>

      {sub === 'upcoming' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="alert-strip alert-info">New requests appear in the doctor portal on this browser.</div>
          {appointments
            .filter((item) => item.status !== 'completed')
            .map((item) => (
              <div key={item.id} className="appt-card">
                <div className="appt-cal">
                  <div className="appt-cal-top">{item.month}</div>
                  <div className="appt-cal-day">{item.date}</div>
                  <div className="appt-cal-mo">{item.appointmentDate?.slice(0, 4)}</div>
                </div>

                <div className="appt-body">
                  <div className="appt-doc">{item.doctor}</div>
                  <div className="appt-spec">{item.spec}</div>
                  <div className="appt-meta">{item.time} · {item.type}</div>
                  <div className="appt-footer">
                    <span className={`badge badge-${item.status === 'accepted' ? 'green' : 'amber'}`}>
                      {{ accepted: 'Confirmed', rejected: 'Declined', cancelled: 'Cancelled' }[item.status] || 'Pending'}
                    </span>
                    <button className="btn btn-ghost btn-xs" onClick={() => rescheduleAppointment(item)}>
                      Reschedule
                    </button>
                    <button className="btn btn-danger btn-xs" disabled={['rejected', 'cancelled'].includes(item.status)} onClick={() => cancelAppointment(item.id)}>
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            ))}
        </div>
      ) : null}

      {sub === 'past' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {appointments
            .filter((item) => item.status === 'completed')
            .map((item) => (
              <div key={item.id} className="appt-card">
                <div className="appt-cal">
                  <div className="appt-cal-top">{item.month}</div>
                  <div className="appt-cal-day">{item.date}</div>
                  <div className="appt-cal-mo">2026</div>
                </div>

                <div className="appt-body">
                  <div className="appt-doc">{item.doctor}</div>
                  <div className="appt-spec">{item.spec}</div>
                  <div className="appt-meta">{item.time} · {item.type}</div>
                  <div className="appt-footer">
                    <span className="badge badge-blue">Completed</span>
                    <button className="btn btn-ghost btn-xs" onClick={() => viewSummary(item)}>
                      View Summary
                    </button>
                  </div>
                </div>
              </div>
            ))}
        </div>
      ) : null}

      {sub === 'book' ? (
        <div>
          <div className="card mb-16">
            <div className="card-title">
              <div className="card-title-icon">Find</div>
              Smart Doctor Finder
            </div>

            <div className="form-group mb-16">
              <label className="form-label">Describe your symptoms (auto-suggests specialist)</label>
              <input
                className="form-input"
                value={symptomFilter}
                onChange={(event) => setSymptomFilter(event.target.value)}
                placeholder="e.g. chest pain, stomach ache, skin rash..."
              />

              <div className="patient-enh-actions-row">
                <button
                  type="button"
                  className="btn btn-outline btn-sm patient-enh-voice-btn"
                  onClick={toggleVoiceInput}
                >
                  {voiceListening ? <MicOff size={14} /> : <Mic size={14} />}
                  {voiceListening ? 'Stop Voice Input' : 'Voice Input'}
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm patient-enh-triage-btn"
                  onClick={runSmartTriage}
                >
                  <Sparkles size={14} />
                  Run AI Triage
                </button>
              </div>
            </div>

            {triageLoading ? (
              <div className="patient-triage-card patient-triage-card--loading">
                <div className="patient-triage-loader" />
                <div>
                  <div className="patient-triage-title">AI Triage in progress</div>
                  <p>Analyzing symptoms and assigning doctor...</p>
                </div>
              </div>
            ) : null}

            {triageResult ? (
              <div className="patient-triage-card">
                <div className="patient-triage-head">
                  <div>
                    <div className="patient-triage-title">Smart Triage Result</div>
                    <p>Doctor assignment and emergency assessment based on symptom summary.</p>
                  </div>
                  <span className={`badge ${triageResult.emergency ? 'badge-red' : triageResult.severity === 'Moderate' ? 'badge-amber' : 'badge-green'}`}>
                    {triageResult.severity}
                  </span>
                </div>

                <div className="patient-triage-grid">
                  <div>
                    <span className="record-key">Assigned Doctor</span>
                    <strong>{triageResult.assignedDoctor?.name || 'General Physician'}</strong>
                    <p>{triageResult.assignedDoctor?.spec || 'General Medicine'}</p>
                  </div>
                  <div>
                    <span className="record-key">Recommended Specialization</span>
                    <strong>
                      {triageResult.specializations.length
                        ? triageResult.specializations.join(', ')
                        : 'General Medicine'}
                    </strong>
                    <p>Expected response: {triageResult.eta}</p>
                  </div>
                </div>

                {triageResult.emergency ? (
                  <div className="patient-triage-emergency">
                    <AlertTriangle size={15} />
                    Emergency signal detected. Book earliest available slot and keep emergency contact ready.
                  </div>
                ) : null}
              </div>
            ) : null}

            {symptomFilter ? (
              <div className="alert-strip alert-info mb-12">
                Showing recommended specialists for: <strong>{symptomFilter}</strong>
              </div>
            ) : null}

            <div className="grid-3" style={{ gap: 10 }}>
              {filteredDocs.map((doctor) => (
                <div key={doctor.id} className={`doc-card${selectedDoc?.id === doctor.id ? ' selected' : ''}`} onClick={() => setSelectedDoc(doctor)}>
                  <div className="doc-avatar">{doctor.init}</div>
                  <div className="doc-name">{doctor.name}</div>
                  <div className="doc-spec">{doctor.spec}</div>
                  <div className="doc-rating">
                    Rating {doctor.rating} · {doctor.exp}
                  </div>
                  <div style={{ fontSize: 11, color: '#1D9E75', marginTop: 4, fontWeight: 600 }}>Available: {doctor.avail}</div>
                </div>
              ))}
            </div>
          </div>

          {selectedDoc ? (
            <div className="card">
              <div className="card-title">
                <div className="card-title-icon">Slot</div>
                Book with {selectedDoc.name}
              </div>

              <div className="form-row mb-16">
                <div className="form-group">
                  <label className="form-label">Select Date</label>
                  <input
                    type="date"
                    className="form-input"
                    value={bookDate}
                    onChange={(event) => setBookDate(event.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Select Time</label>
                  <select className="form-input" value={bookTime} onChange={(event) => setBookTime(event.target.value)}>
                    <option value="">Choose time slot</option>
                    {['9:00 AM', '10:00 AM', '11:00 AM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM'].map((slot) => (
                      <option key={slot}>{slot}</option>
                    ))}
                  </select>
                </div>
              </div>

              <button className="btn btn-primary" onClick={confirmBooking}>
                Confirm Appointment
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

