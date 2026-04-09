import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff } from 'lucide-react';

function getSpeechRecognition() {
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

export default function RuralAssistTools() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceText, setVoiceText] = useState('');
  const [message, setMessage] = useState('');
  const recognitionRef = useRef(null);

  useEffect(() => {
    const onlineHandler = () => setIsOnline(true);
    const offlineHandler = () => {
      setIsOnline(false);
      setMessage('You are offline. SMS fallback remains available.');
    };

    window.addEventListener('online', onlineHandler);
    window.addEventListener('offline', offlineHandler);

    return () => {
      window.removeEventListener('online', onlineHandler);
      window.removeEventListener('offline', offlineHandler);
    };
  }, []);

  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(() => setMessage(''), 2500);
    return () => clearTimeout(timer);
  }, [message]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.stop();
      }
    };
  }, []);

  const toggleListening = () => {
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognition = getSpeechRecognition();
    if (!SpeechRecognition) {
      setMessage('Voice input is not supported in this browser.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      setVoiceText(transcript);
      setMessage('Voice command captured.');
    };

    recognition.onerror = () => {
      setMessage('Microphone permission is required for voice assistant.');
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  };

  const openSmsFallback = () => {
    const payload = encodeURIComponent(
      `MESYS Update:\nNetwork is weak. Please continue care via SMS support.\nPatient voice note: ${voiceText || 'Not provided'}`,
    );
    window.location.href = `sms:?&body=${payload}`;
  };

  return (
    <>
      <button
        type="button"
        className={`patient-voice-assistant-btn ${isListening ? 'is-listening' : ''}`}
        onClick={() => setIsPanelOpen(true)}
        title="Open voice assistant"
      >
        {isListening ? <MicOff size={20} /> : <Mic size={20} />}
      </button>

      {isPanelOpen ? (
        <div className="patient-rural-modal" onClick={() => setIsPanelOpen(false)}>
          <div className="patient-rural-modal__card" onClick={(event) => event.stopPropagation()}>
            <div className="patient-rural-modal__head">
              <h3>Rural Support Tools</h3>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setIsPanelOpen(false)}>
                Close
              </button>
            </div>

            <div className="patient-rural-modal__grid">
              <div className="patient-rural-item">
                <div className="patient-rural-item__label">Connectivity</div>
                <div className={`patient-rural-item__value ${isOnline ? 'ok' : 'warn'}`}>
                  {isOnline ? 'Internet Connected' : 'Weak / Offline'}
                </div>
              </div>

              <div className="patient-rural-item">
                <div className="patient-rural-item__label">Voice Assistant</div>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={toggleListening}
                >
                  {isListening ? 'Stop Listening' : 'Start Voice Input'}
                </button>
                {voiceText ? <p className="patient-rural-voice-text">"{voiceText}"</p> : null}
              </div>

              <div className="patient-rural-item">
                <div className="patient-rural-item__label">SMS Fallback</div>
                <button type="button" className="btn btn-secondary btn-sm" onClick={openSmsFallback}>
                  Send Care Update via SMS
                </button>
                <p className="patient-rural-hint">Use when network is unstable in remote areas.</p>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {message ? <div className="patient-rural-toast">{message}</div> : null}
    </>
  );
}
