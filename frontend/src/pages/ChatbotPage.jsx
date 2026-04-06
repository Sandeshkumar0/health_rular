import { AlertTriangle, Bot, Mic, Send, Stethoscope } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { analyzeSymptoms } from '../services/healthAiApi';

const INITIAL_BOT_MESSAGE = {
  id: 'intro',
  role: 'bot',
  text: 'Hi, I am your symptom analyzer. Tell me what you are feeling today.',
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
  });

  const recognitionRef = useRef(null);

  const canSend = input.trim().length > 0;

  const pushMessage = (role, text) => {
    setMessages((previous) => [...previous, { id: `${role}-${Date.now()}-${Math.random()}`, role, text }]);
  };

  const runAnalysis = async (payload) => {
    const analysis = await analyzeSymptoms(payload);

    pushMessage(
      'bot',
      `Classification: ${analysis.classification}. Recommended specialist: ${analysis.recommendedSpecialization}.`,
    );
    pushMessage('bot', `Possible causes: ${analysis.possibleCauses.join(', ')}.`);
    pushMessage('bot', `Suggested action: ${analysis.suggestedAction}`);

    setConversation((previous) => ({ ...previous, analysis, stage: 'done' }));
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
