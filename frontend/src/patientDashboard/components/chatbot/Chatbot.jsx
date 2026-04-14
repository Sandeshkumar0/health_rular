import { useEffect, useRef, useState } from 'react';
import { CHAT_FLOWS, SYMPTOM_MAP } from '../../data/mockData';
import { nowTime } from '../../utils/helpers';

const DUMMY_DOCTOR_POOL = [
  { name: 'Dr. Rohit Mehta', specialization: 'Cardiologist', availability: 'Today 5:00 PM', workload: 4 },
  { name: 'Dr. Kavita Joshi', specialization: 'Pulmonologist', availability: 'Tomorrow 10:30 AM', workload: 6 },
  { name: 'Dr. Priya Gupta', specialization: 'Gastroenterologist', availability: 'Today 4:15 PM', workload: 3 },
  { name: 'Dr. Arjun Das', specialization: 'Neurologist', availability: 'Tomorrow 12:00 PM', workload: 5 },
  { name: 'Dr. Suresh Nair', specialization: 'Dermatologist', availability: 'Mon 11:00 AM', workload: 4 },
  { name: 'Dr. Anjali Sharma', specialization: 'General Physician', availability: 'Today 6:30 PM', workload: 2 },
];

const pickSpecialist = (symptomText) => {
  const value = symptomText.toLowerCase();
  const mapping = [
    { keys: ['heart attack', 'chest pain', 'chest tightness', 'cardiac'], specialist: 'Cardiologist' },
    { keys: ['breath', 'wheeze', 'asthma', "can't breathe", 'oxygen'], specialist: 'Pulmonologist' },
    { keys: ['stomach', 'abdomen', 'vomit', 'loose motion', 'acidity'], specialist: 'Gastroenterologist' },
    { keys: ['headache', 'migraine', 'dizziness', 'seizure', 'neuro'], specialist: 'Neurologist' },
    { keys: ['skin', 'rash', 'itch', 'allergy'], specialist: 'Dermatologist' },
    { keys: ['fever', 'weakness', 'cold', 'cough', 'body pain'], specialist: 'General Physician' },
  ];

  const matchedRule = mapping.find((rule) => rule.keys.some((key) => value.includes(key)));
  if (matchedRule) return matchedRule.specialist;

  const matchedSymptomMap = Object.entries(SYMPTOM_MAP).find(([entry]) => value.includes(entry));
  return matchedSymptomMap ? matchedSymptomMap[1][0] : 'General Physician';
};

const assignDummyDoctor = (specialist) => {
  const matching = DUMMY_DOCTOR_POOL.filter((doctor) => doctor.specialization === specialist);
  const pool = matching.length ? matching : DUMMY_DOCTOR_POOL.filter((doctor) => doctor.specialization === 'General Physician');
  return pool.slice().sort((a, b) => a.workload - b.workload)[0];
};

export default function Chatbot({ open, setOpen }) {
  const [messages, setMessages] = useState([
    {
      role: 'bot',
      text: "Namaste! I'm your AI Health Assistant. Describe your symptoms and I'll help analyze them.",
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
    if (
      value.includes('heart attack') ||
      value.includes('chest pain') ||
      value.includes("can't breathe") ||
      value.includes('unconscious') ||
      value.includes('stroke') ||
      value.includes('bleeding')
    ) {
      return 'severe';
    }
    if (value.includes('heart') || value.includes('moderate') || value.includes('2 days') || value.includes('vomiting')) return 'moderate';
    return 'mild';
  };

  const getSeverityOutput = (severity, symptom) => {
    const doctorType = pickSpecialist(symptom);
    const assignedDoctor = assignDummyDoctor(doctorType);
    const triageMode = severity === 'mild' ? 'Rule-based triage' : 'AI + rule-based triage';
    const routing = severity === 'severe' ? 'Priority Queue (Emergency)' : 'Standard Queue';

    if (severity === 'severe') {
      return {
        cls: 'sev-severe',
        title: 'SEVERE - Seek immediate care',
        text: `This may be serious. Please visit an emergency room or call for help immediately.\n\nTriage mode: ${triageMode}\nRecommended specialist: ${doctorType}\nAssigned doctor: ${assignedDoctor.name}\nDoctor availability: ${assignedDoctor.availability}\nWorkload considered: ${assignedDoctor.workload} active cases\nRouting: ${routing}`,
      };
    }

    if (severity === 'moderate') {
      return {
        cls: 'sev-moderate',
        title: 'MODERATE - Doctor visit recommended',
        text: `Please book an appointment soon. Avoid self-medication.\n\nPossible cause: Infection or inflammatory condition\nTriage mode: ${triageMode}\nRecommended specialist: ${doctorType}\nAssigned doctor: ${assignedDoctor.name}\nDoctor availability: ${assignedDoctor.availability}\nWorkload considered: ${assignedDoctor.workload} active cases\nRouting: ${routing}`,
      };
    }

    return {
      cls: 'sev-mild',
      title: 'MILD - Home care may help',
      text: `Rest and hydration recommended. Monitor for 24-48 hrs.\n\nHome remedy: Warm fluids, rest, OTC medication if needed\nTriage mode: ${triageMode}\nRecommended specialist: ${doctorType}\nAssigned doctor: ${assignedDoctor.name}\nDoctor availability: ${assignedDoctor.availability}\nWorkload considered: ${assignedDoctor.workload} active cases\nRouting: ${routing}`,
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

      const symptomContext = `${currentFlow?.key || ''} ${text}`.trim();
      const severity = analyzeSeverity(symptomContext);
      const result = getSeverityOutput(severity, symptomContext);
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
          <div className="chat-header-avatar">
            <img src="/logo.png" alt="MESYS" />
          </div>
          <div className="chat-header-info">
            <h4>MESYS AI Assistant</h4>
            <p>Symptom Analyzer - Health Guide</p>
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
