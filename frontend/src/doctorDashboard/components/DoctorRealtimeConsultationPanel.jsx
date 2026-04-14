import { useEffect, useMemo, useRef, useState } from 'react';
import { Bot, MessageSquare, Send, UserRound, Video } from 'lucide-react';
import '../doctorRealtimeConsultation.css';

function formatTimeLabel(timestamp = Date.now()) {
  return new Date(timestamp).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function createMessage(role, text) {
  return {
    id: `${role}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    role,
    text,
    time: formatTimeLabel(),
    createdAt: Date.now(),
  };
}

function createAutoMessage(role, text) {
  return {
    ...createMessage(role, text),
    isAutoDraft: true,
  };
}

function buildInitialMessages(patient) {
  return [
    createMessage(
      'patient',
      `Hello doctor, I am facing ${String(patient?.problem || 'health discomfort').toLowerCase()} and need guidance.`,
    ),
    createMessage(
      'doctor',
      'I am reviewing your case. Please describe your symptoms, duration, and any warning signs in detail.',
    ),
  ];
}

function getStorageKey(patientId) {
  return `mesys-doctor-consult-chat-${patientId}`;
}

function loadStoredMessages(patient) {
  if (typeof window === 'undefined') return buildInitialMessages(patient);
  try {
    const saved = window.localStorage.getItem(getStorageKey(patient?.id || 'default'));
    if (!saved) return buildInitialMessages(patient);
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) && parsed.length ? parsed : buildInitialMessages(patient);
  } catch {
    return buildInitialMessages(patient);
  }
}

function buildAiSupport(text = '', patient) {
  const lowered = String(text || '').toLowerCase();
  const severityHint = String(patient?.chatbotSummary || '').toLowerCase();
  const suggestions = [];
  let currentCondition = 'Continue symptom clarification and correlate with vitals.';
  let survivalOutlook = 'Stable for now, but continue close assessment.';

  if (lowered.includes('chest pain') || lowered.includes('pressure') || lowered.includes('heart')) {
    currentCondition = 'Possible cardiac stress or acute coronary warning signs.';
    survivalOutlook = 'Guarded outlook if symptoms intensify; urgent evaluation improves survival chances.';
    suggestions.push('Ask about radiation of pain, sweating, breathlessness, and onset time.');
    suggestions.push('Consider ECG, Troponin, and repeat vitals immediately.');
  }

  if (lowered.includes('breath') || lowered.includes('breathless') || lowered.includes('spo2')) {
    currentCondition = 'Respiratory compromise needs active monitoring.';
    survivalOutlook = 'Can improve with rapid oxygenation support and escalation if saturation drops.';
    suggestions.push('Check SpO2 trend, respiratory rate, and accessory muscle use.');
  }

  if (lowered.includes('fever') || lowered.includes('cough') || lowered.includes('viral')) {
    currentCondition = 'Likely infectious presentation; clinical correlation required.';
    survivalOutlook = 'Generally favorable if hydration, monitoring, and infection workup are timely.';
    suggestions.push('Ask about duration of fever, chills, cough, travel history, and fluid intake.');
  }

  if (lowered.includes('dizzy') || lowered.includes('weakness') || lowered.includes('faint')) {
    suggestions.push('Screen for dehydration, low BP, anemia, and recent medication use.');
  }

  if (severityHint.includes('severe')) {
    suggestions.push('Existing dashboard severity is severe; keep escalation threshold low.');
  }

  if (!suggestions.length) {
    suggestions.push('Clarify symptom duration, severity, associated history, and red-flag symptoms.');
    suggestions.push('Review vitals, previous diagnosis, and medicine adherence before concluding.');
  }

  const suggestedReply = lowered.includes('pain')
    ? 'Please tell me where the pain is, when it started, and whether it is getting worse.'
    : lowered.includes('fever')
      ? 'Please share your temperature trend, body ache, cough, and whether you are able to eat and drink.'
      : 'Please describe the symptom pattern, duration, and anything that makes it better or worse.';

  return {
    currentCondition,
    survivalOutlook,
    suggestions,
    suggestedReply,
  };
}

export default function DoctorRealtimeConsultationPanel({
  patient,
  onStartVideo,
  doctorNotes = '',
  onDoctorNotesChange,
}) {
  const [messages, setMessages] = useState(() => loadStoredMessages(patient));
  const [patientDraft, setPatientDraft] = useState(() => patient?.problem || '');
  const [doctorDraft, setDoctorDraft] = useState('');
  const historyRef = useRef(null);
  const patientDraftTimerRef = useRef(null);

  const storageKey = useMemo(() => getStorageKey(patient?.id || 'default'), [patient?.id]);

  useEffect(() => {
    setMessages(loadStoredMessages(patient));
    setPatientDraft(patient?.problem || '');
    setDoctorDraft('');
  }, [patient?.id, patient?.problem]);

  useEffect(() => () => {
    if (patientDraftTimerRef.current) {
      window.clearTimeout(patientDraftTimerRef.current);
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(storageKey, JSON.stringify(messages));
  }, [messages, storageKey]);

  useEffect(() => {
    historyRef.current?.scrollTo({
      top: historyRef.current.scrollHeight,
      behavior: 'smooth',
    });
  }, [messages]);

  const livePatientText = useMemo(() => {
    const priorPatientMessages = messages
      .filter((message) => message.role === 'patient')
      .map((message) => message.text)
      .join(' ');
    return `${priorPatientMessages} ${patientDraft}`.trim();
  }, [messages, patientDraft]);

  const aiSupport = useMemo(() => buildAiSupport(livePatientText, patient), [livePatientText, patient]);

  const appendMessage = (role, text) => {
    const value = String(text || '').trim();
    if (!value) return;
    setMessages((prev) => [...prev, createMessage(role, value)]);
  };

  const handlePatientDraftChange = (value) => {
    setPatientDraft(value);

    if (patientDraftTimerRef.current) {
      window.clearTimeout(patientDraftTimerRef.current);
    }

    patientDraftTimerRef.current = window.setTimeout(() => {
      const trimmed = String(value || '').trim();
      if (!trimmed) return;

      setMessages((prev) => {
        const withoutAutoDraft = prev.filter((message) => !message.isAutoDraft);
        return [...withoutAutoDraft, createAutoMessage('patient', trimmed)];
      });
    }, 450);
  };

  const handleSendDoctorMessage = () => {
    appendMessage('doctor', doctorDraft);
    setDoctorDraft('');
  };

  const videoSupported = typeof navigator !== 'undefined' && Boolean(navigator.mediaDevices?.getUserMedia);

  return (
    <div className="doctor-content-card doctor-live-consult-card">
      <div className="doctor-live-consult-head">
        <div>
          <h3>Real-Time Chat & Video Consultation</h3>
          <p>Persistent patient session chat with doctor-only AI guidance.</p>
        </div>
        <div className="doctor-live-consult-head__actions">
          <span className="doctor-live-consult-pill">
            {videoSupported ? 'Browser media ready' : 'Video scaffold ready'}
          </span>
          <button className="btn btn-primary" type="button" onClick={() => onStartVideo?.()}>
            <Video size={16} />
            <span>Start Video Call</span>
          </button>
        </div>
      </div>

      <div className="doctor-live-consult-grid">
        <section className="doctor-live-chat-panel">
          <div className="doctor-live-chat-panel__head">
            <div className="doctor-live-chat-panel__title">
              <MessageSquare size={18} />
              <span>Patient Session Chat</span>
            </div>
            <div className="doctor-live-chat-panel__meta">Saved per patient session</div>
          </div>

          <div className="doctor-live-chat-history" ref={historyRef}>
            {messages.map((message) => (
              <div
                key={message.id}
                className={`doctor-live-chat-row doctor-live-chat-row--${message.role}`}
              >
                <div className="doctor-live-chat-avatar">
                  {message.role === 'doctor' ? <Bot size={16} /> : <UserRound size={16} />}
                </div>
                <div className="doctor-live-chat-bubble">
                  <p>{message.text}</p>
                  <span>{message.time}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="doctor-live-compose-stack">
            <div className="doctor-live-compose-card">
              <label htmlFor={`patient-draft-${patient?.id}`}>Incoming Patient Message</label>
              <textarea
                id={`patient-draft-${patient?.id}`}
                value={patientDraft}
                onChange={(event) => handlePatientDraftChange(event.target.value)}
                rows={3}
                placeholder="Scaffold for patient chat input until socket integration is connected"
              />
              <div className="doctor-live-compose-actions">
                <span>Patient text is added automatically while symptoms are typed here.</span>
              </div>
            </div>

            <div className="doctor-live-compose-card">
              <label htmlFor={`doctor-draft-${patient?.id}`}>Doctor Reply</label>
              <textarea
                id={`doctor-draft-${patient?.id}`}
                value={doctorDraft}
                onChange={(event) => setDoctorDraft(event.target.value)}
                rows={3}
                placeholder="Type reply to patient"
              />
              <div className="doctor-live-compose-actions">
                <span>Visible in the same persisted chat thread.</span>
                <button className="btn btn-primary" type="button" onClick={handleSendDoctorMessage}>
                  <Send size={15} />
                  <span>Send Reply</span>
                </button>
              </div>
            </div>

            <div className="doctor-live-compose-card">
              <label htmlFor={`doctor-notes-${patient?.id}`}>Consultation Notes for Prescription</label>
              <textarea
                id={`doctor-notes-${patient?.id}`}
                value={doctorNotes}
                onChange={(event) => onDoctorNotesChange?.(event.target.value)}
                rows={4}
                placeholder="Add doctor notes here. These notes will be included in the generated prescription for the patient."
              />
              <div className="doctor-live-compose-actions">
                <span>These notes are saved into the prescription shared with the patient.</span>
              </div>
            </div>
          </div>
        </section>

        <aside className="doctor-live-ai-panel">
          <div className="doctor-live-ai-panel__badge">Doctor-only AI Support</div>

          <div className="doctor-live-ai-block">
            <span>Current Condition</span>
            <strong>{aiSupport.currentCondition}</strong>
          </div>

          <div className="doctor-live-ai-block">
            <span>Survival Outlook</span>
            <strong>{aiSupport.survivalOutlook}</strong>
          </div>

          <div className="doctor-live-ai-block">
            <span>Quick Suggestions</span>
            <ul className="doctor-live-ai-list">
              {aiSupport.suggestions.map((suggestion) => (
                <li key={suggestion}>{suggestion}</li>
              ))}
            </ul>
          </div>

          <div className="doctor-live-ai-block">
            <span>Suggested Doctor Reply</span>
            <p>{aiSupport.suggestedReply}</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
