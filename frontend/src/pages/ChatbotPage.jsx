import { AlertTriangle, Bot, Mic, Send, Stethoscope } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { analyzeSymptoms } from '../services/healthAiApi';

const INITIAL_BOT_MESSAGE = {
  id: 'intro',
  role: 'bot',
  text: 'Hi, I am your symptom analyzer. Tell me what you are feeling today.',
};

const DUMMY_DOCTORS = [
  { name: 'Dr. Rakesh Mohanty', specialization: 'General Physician', availability: '10:30 AM - 1:30 PM', workload: 7 },
  { name: 'Dr. Neha Sahoo', specialization: 'Pediatrician', availability: '11:00 AM - 2:00 PM', workload: 4 },
  { name: 'Dr. Pooja Mishra', specialization: 'Gynecologist', availability: '9:00 AM - 12:00 PM', workload: 5 },
  { name: 'Dr. Arjun Das', specialization: 'Dermatologist', availability: '2:00 PM - 5:00 PM', workload: 3 },
  { name: 'Dr. Vivek Patnaik', specialization: 'General Physician', availability: '4:00 PM - 8:00 PM', workload: 9 },
];

const resolveSpecialization = (symptoms, fallback) => {
  const value = symptoms.toLowerCase();
  if (value.includes('child') || value.includes('baby') || value.includes('infant')) return 'Pediatrician';
  if (value.includes('pregnan') || value.includes('period') || value.includes('women')) return 'Gynecologist';
  if (value.includes('rash') || value.includes('itch') || value.includes('skin')) return 'Dermatologist';
  return fallback || 'General Physician';
};

const assignDoctorFromDummyPool = (specialization) => {
  const matching = DUMMY_DOCTORS.filter((doctor) => doctor.specialization === specialization);
  const pool = matching.length ? matching : DUMMY_DOCTORS.filter((doctor) => doctor.specialization === 'General Physician');
  return pool.slice().sort((a, b) => a.workload - b.workload)[0];
};

const buildDummyTriage = ({ symptoms, classification, recommendedSpecialization }) => {
  const specialization = resolveSpecialization(symptoms, recommendedSpecialization);
  const assignedDoctor = assignDoctorFromDummyPool(specialization);
  const triageMode = classification === 'Mild' ? 'rule-based triage' : 'AI-driven + rule-based triage';
  const emergency = classification === 'Severe';

  return {
    triageMode,
    specialization,
    assignedDoctor,
    emergency,
    queue: emergency ? 'Priority Queue' : 'Standard Queue',
  };
};

const getDuration = (value) => {
  const match = value.match(/(\d+\s?(day|days|week|weeks|month|months)|since\s.+)/i);
  return match ? match[0] : '';
};

const getSeverityInput = (value) => {
  const numberMatch = value.match(/\b(10|[1-9])\b/);
  if (numberMatch) return numberMatch[1];
  if (/mild|moderate|severe/i.test(value)) return value;
  return '';
};

function ChatMessage({ message }) {
  return (
    <article className={`chat-msg chat-msg--${message.role}`}>
      <p>{message.text}</p>
    </article>
  );
}

export default function ChatbotPage() {
  const [messages, setMessages] = useState([INITIAL_BOT_MESSAGE]);
  const [input, setInput] = useState('');
  const [listening, setListening] = useState(false);
  const [conversation, setConversation] = useState({
    stage: 'collectSymptoms',
    symptoms: '',
    duration: '',
    severityInput: '',
    analysis: null,
    dummyTriage: null,
  });

  const recognitionRef = useRef(null);

  const canSend = input.trim().length > 0;

  const pushMessage = (role, text) => {
    setMessages((previous) => [...previous, { id: `${role}-${Date.now()}-${Math.random()}`, role, text }]);
  };

  const runAnalysis = async (payload) => {
    const analysis = await analyzeSymptoms(payload);
    const dummyTriage = buildDummyTriage({
      symptoms: payload.symptoms,
      classification: analysis.classification,
      recommendedSpecialization: analysis.recommendedSpecialization,
    });

    pushMessage(
      'bot',
      `Classification: ${analysis.classification}. Recommended specialist: ${analysis.recommendedSpecialization}.`,
    );
    pushMessage('bot', `Possible causes: ${analysis.possibleCauses.join(', ')}.`);
    pushMessage('bot', `Suggested action: ${analysis.suggestedAction}`);
    pushMessage(
      'bot',
      `Smart Triage & Doctor Assignment (dummy): ${dummyTriage.triageMode}. Assigned ${dummyTriage.assignedDoctor.name} (${dummyTriage.specialization}). Availability: ${dummyTriage.assignedDoctor.availability}. Workload considered: ${dummyTriage.assignedDoctor.workload} active cases. Routing: ${dummyTriage.queue}.`,
    );
    if (dummyTriage.emergency) {
      pushMessage('bot', 'Emergency case flagged and routed to priority queue immediately.');
    }

    setConversation((previous) => ({ ...previous, analysis, dummyTriage, stage: 'done' }));
  };

  const handleSend = async () => {
    if (!canSend) return;

    const userText = input.trim();
    setInput('');
    pushMessage('user', userText);

    if (conversation.stage === 'collectSymptoms') {
      setConversation((previous) => ({ ...previous, symptoms: userText, stage: 'collectFollowup' }));
      pushMessage(
        'bot',
        'Thanks. Please share duration and severity (1-10). Example: "for 3 days, severity 6".',
      );
      return;
    }

    if (conversation.stage === 'collectFollowup') {
      const duration = getDuration(userText);
      const severityInput = getSeverityInput(userText);

      const next = {
        symptoms: conversation.symptoms,
        duration: duration || conversation.duration || 'Not specified',
        severityInput: severityInput || conversation.severityInput || 'Not specified',
      };

      if (!duration || !severityInput) {
        const missing = [!duration ? 'duration' : null, !severityInput ? 'severity (1-10)' : null]
          .filter(Boolean)
          .join(' and ');
        pushMessage('bot', `I still need ${missing} to finish the analysis.`);
        setConversation((previous) => ({ ...previous, ...next }));
        return;
      }

      pushMessage('bot', 'Analyzing symptoms now...');
      setConversation((previous) => ({ ...previous, ...next }));
      await runAnalysis(next);
      return;
    }

    if (conversation.stage === 'done') {
      setConversation({
        stage: 'collectSymptoms',
        symptoms: userText,
        duration: '',
        severityInput: '',
        analysis: null,
        dummyTriage: null,
      });
      pushMessage('bot', 'New case started. Please share duration and severity (1-10).');
    }
  };

  const handleVoiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      pushMessage('bot', 'Voice input is not supported in this browser.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onerror = () => {
      setListening(false);
      pushMessage('bot', 'Voice capture failed, please try typing your symptoms.');
    };

    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript;
      if (transcript) {
        setInput(transcript);
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const severityBadgeClass = useMemo(() => {
    const classification = conversation.analysis?.classification;
    if (classification === 'Severe') return 'severity-badge severity-badge--severe';
    if (classification === 'Moderate') return 'severity-badge severity-badge--moderate';
    if (classification === 'Mild') return 'severity-badge severity-badge--mild';
    return 'severity-badge';
  }, [conversation.analysis]);

  return (
    <div className="patient-page page-container chatbot-page">
      <section className="section-head section-head--compact">
        <h1>AI Symptom Analyzer</h1>
        <p>Describe symptoms, answer follow-up questions, and get care guidance instantly.</p>
      </section>

      <section className="chatbot-layout">
        <article className="panel chatbot-panel">
          <div className="chat-messages">
            {messages.map((message) => (
              <ChatMessage key={message.id} message={message} />
            ))}
          </div>

          <div className="chat-input-row">
            <button
              type="button"
              className={`mic-btn ${listening ? 'mic-btn--pulse' : ''}`}
              onClick={handleVoiceInput}
              aria-label="Use voice input"
            >
              <Mic size={18} />
            </button>
            <input
              type="text"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Type symptoms, duration, or severity..."
            />
            <button type="button" className="btn" onClick={handleSend} disabled={!canSend}>
              <Send size={16} />
              Send
            </button>
          </div>
        </article>

        <aside className="chat-side">
          <article className="panel">
            <div className="card-title-row">
              <Bot size={18} />
              <h3>Current Assessment</h3>
            </div>
            <p>
              <strong>Symptoms:</strong> {conversation.symptoms || 'Waiting for input'}
            </p>
            <p>
              <strong>Duration:</strong> {conversation.duration || 'Waiting'}
            </p>
            <p>
              <strong>Severity:</strong> {conversation.severityInput || 'Waiting'}
            </p>
            {conversation.analysis ? (
              <span className={severityBadgeClass}>{conversation.analysis.classification}</span>
            ) : null}
          </article>

          {conversation.analysis?.recommendedSpecialization ? (
            <article className="panel">
              <div className="card-title-row">
                <Stethoscope size={18} />
                <h3>Doctor Mapping</h3>
              </div>
              <p>{conversation.analysis.recommendedSpecialization}</p>
              <Link
                to={`/appointments?specialization=${encodeURIComponent(conversation.analysis.recommendedSpecialization)}&symptoms=${encodeURIComponent(
                  conversation.symptoms,
                )}&severity=${encodeURIComponent(conversation.analysis.classification)}`}
                className="btn btn--full"
              >
                Book Appointment
              </Link>
            </article>
          ) : null}

          {conversation.dummyTriage ? (
            <article className="panel">
              <div className="card-title-row">
                <Bot size={18} />
                <h3>Smart Triage & Assignment (Demo)</h3>
              </div>
              <p>
                <strong>Triage Mode:</strong> {conversation.dummyTriage.triageMode}
              </p>
              <p>
                <strong>Assigned Doctor:</strong> {conversation.dummyTriage.assignedDoctor.name} ({conversation.dummyTriage.specialization})
              </p>
              <p>
                <strong>Availability:</strong> {conversation.dummyTriage.assignedDoctor.availability}
              </p>
              <p>
                <strong>Workload Check:</strong> {conversation.dummyTriage.assignedDoctor.workload} active cases
              </p>
              <p>
                <strong>Routing:</strong> {conversation.dummyTriage.queue}
              </p>
            </article>
          ) : null}

          {conversation.analysis?.emergency ? (
            <article className="panel emergency-card">
              <div className="card-title-row">
                <AlertTriangle size={18} />
                <h3>Emergency Alert</h3>
              </div>
              <p>Severe condition pattern detected. Please seek immediate medical attention.</p>
            </article>
          ) : null}
        </aside>
      </section>
    </div>
  );
}
