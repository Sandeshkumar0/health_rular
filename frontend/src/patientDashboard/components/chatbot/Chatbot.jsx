import { useEffect, useRef, useState } from 'react';
import { CHAT_FLOWS, SYMPTOM_MAP } from '../../data/mockData';
import { nowTime } from '../../utils/helpers';

export default function Chatbot({ open, setOpen }) {
  const [messages, setMessages] = useState([
    {
      role: 'bot',
      text: "Namaste! ?? I'm your AI Health Assistant. Describe your symptoms and I'll help analyze them.",
      time: nowTime(),
    },
  ]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [currentFlow, setCurrentFlow] = useState(null);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  const analyzeSeverity = (text) => {
    const value = text.toLowerCase();
    if (value.includes('chest pain') || value.includes("can't breathe") || value.includes('unconscious')) return 'severe';
    if (value.includes('moderate') || value.includes('2 days') || value.includes('vomiting')) return 'moderate';
    return 'mild';
  };

  const getSeverityOutput = (severity, symptom) => {
    const matched = Object.entries(SYMPTOM_MAP).find(([entry]) => symptom.toLowerCase().includes(entry));
    const doctorType = matched ? matched[1][0] : 'General Physician';

    if (severity === 'severe') {
      return {
        cls: 'sev-severe',
        title: '?? SEVERE — Seek immediate care',
        text: `This may be serious. Please visit an emergency room or call for help immediately.\n\nRecommended specialist: ${doctorType}`,
      };
    }

    if (severity === 'moderate') {
      return {
        cls: 'sev-moderate',
        title: '? MODERATE — Doctor visit recommended',
        text: `Please book an appointment soon. Avoid self-medication.\n\nPossible cause: Infection or inflammatory condition\nRecommended: ${doctorType}`,
      };
    }

    return {
      cls: 'sev-mild',
      title: '? MILD — Home care may help',
      text: `Rest and hydration recommended. Monitor for 24-48 hrs.\n\nHome remedy: Warm fluids, rest, OTC medication if needed\nIf no improvement: Visit ${doctorType}`,
    };
  };

  const sendMessage = () => {
    const text = input.trim();
    if (!text) return;

    setMessages((previous) => [...previous, { role: 'user', text, time: nowTime() }]);
    setInput('');
    setTyping(true);

    setTimeout(() => {
      setTyping(false);

      const keyword = Object.keys(CHAT_FLOWS).find((entry) => text.toLowerCase().includes(entry));

      if (!currentFlow && keyword) {
        setCurrentFlow({ key: keyword, flow: CHAT_FLOWS[keyword], step: 0 });
        setMessages((previous) => [...previous, { role: 'bot', text: CHAT_FLOWS[keyword][0].bot, time: nowTime() }]);
        return;
      }

      if (currentFlow && currentFlow.step < currentFlow.flow.length - 1) {
        const nextStep = currentFlow.step + 1;
        setCurrentFlow({ ...currentFlow, step: nextStep });
        setMessages((previous) => [...previous, { role: 'bot', text: currentFlow.flow[nextStep].bot, time: nowTime() }]);
        return;
      }

      const severity = analyzeSeverity(text);
      const result = getSeverityOutput(severity, currentFlow?.key || text);
      setCurrentFlow(null);
      setMessages((previous) => [
        ...previous,
        { role: 'bot', text: "Based on your responses, here's my assessment:", time: nowTime() },
        { role: 'bot', text: '__RESULT__', severity, result, time: nowTime() },
      ]);
    }, 1100);
  };

  if (!open) {
    return (
      <button className="chatbot-fab" onClick={() => setOpen(true)} title="AI Health Assistant">
        <svg viewBox="0 0 24 24">
          <path d="M12 2C6.48 2 2 6.48 2 12c0 1.85.5 3.58 1.37 5.06L2 22l4.94-1.37C8.42 21.5 10.15 22 12 22c5.52 0 10-4.48 10-10S17.52 2 12 2zm1 14H9v-2h4v2zm2-4H9V8h6v4z" />
        </svg>
      </button>
    );
  }

  return (
    <>
      <button className="chatbot-fab" onClick={() => setOpen(false)} style={{ background: 'linear-gradient(135deg,#e53935,#c62828)' }}>
        <svg viewBox="0 0 24 24" fill="white">
          <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
        </svg>
      </button>

      <div className="chatbot-panel">
        <div className="chat-header">
          <div className="chat-header-avatar">??</div>
          <div className="chat-header-info">
            <h4>MESYS AI Assistant</h4>
            <p>Symptom Analyzer · Health Guide</p>
          </div>
          <div className="chat-online" />
        </div>

        <div className="chat-messages">
          {messages.map((message, index) => (
            <div key={`${message.time}-${index}`} className={`chat-msg ${message.role}`}>
              {message.text === '__RESULT__' ? (
                <div className={`severity-result ${message.result.cls}`}>
                  <div className="sev-title">{message.result.title}</div>
                  <div className="sev-text" style={{ whiteSpace: 'pre-line' }}>
                    {message.result.text}
                  </div>
                </div>
              ) : (
                <div className="chat-bubble">{message.text}</div>
              )}
              <div className="chat-time">{message.time}</div>
            </div>
          ))}

          {typing ? (
            <div className="chat-msg bot">
              <div className="chat-typing">
                <div className="typing-dot" />
                <div className="typing-dot" />
                <div className="typing-dot" />
              </div>
            </div>
          ) : null}
          <div ref={endRef} />
        </div>

        <div className="chat-input-row">
          <input
            className="chat-input"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => event.key === 'Enter' && sendMessage()}
            placeholder="Type symptoms..."
          />
          <button className="chat-send" onClick={sendMessage}>
            <svg viewBox="0 0 24 24">
              <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
            </svg>
          </button>
        </div>
      </div>
    </>
  );
}
