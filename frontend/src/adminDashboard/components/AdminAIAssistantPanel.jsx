import { useMemo, useState } from 'react';
import LucideIcon from '../../components/common/LucideIcon';
import { streamAdminAssistantResponse } from '../services/adminAIService';

export default function AdminAIAssistantPanel({ contextData }) {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);

  const quickPrompts = useMemo(
    () => [
      'Which doctor has the most cancellations this week?',
      'Which department needs more staff?',
      'Are there claim rejection risks today?',
    ],
    [],
  );

  const askQuestion = async (promptText) => {
    const nextQuestion = (promptText || question).trim();
    if (!nextQuestion) return;

    setLoading(true);
    setAnswer('');

    try {
      await streamAdminAssistantResponse({
        question: nextQuestion,
        context: contextData,
        onChunk: (chunk) => {
          setAnswer(chunk);
        },
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        className="admin-ext-assistant-fab"
        onClick={() => setOpen((prev) => !prev)}
      >
        <LucideIcon name="bot" className="admin-ext-assistant-fab__icon" />
        <span>AI Assistant</span>
      </button>

      {open ? (
        <aside className="admin-ext-assistant-panel">
          <div className="admin-ext-assistant-panel__head">
            <div>
              <h3>AI Assistant</h3>
              <p>Ask questions about hospital operations.</p>
            </div>
            <button type="button" className="admin-ext-assistant-close" onClick={() => setOpen(false)}>
              <LucideIcon name="x" className="admin-ext-assistant-fab__icon" />
            </button>
          </div>

          <div className="admin-ext-assistant-quick">
            {quickPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                className="admin-ext-assistant-quick__btn"
                onClick={() => {
                  setQuestion(prompt);
                  askQuestion(prompt);
                }}
              >
                {prompt}
              </button>
            ))}
          </div>

          <textarea
            className="admin-ext-assistant-input"
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            rows={4}
            placeholder="Ask: Which department needs more staff?"
          />

          <button
            type="button"
            className="admin-ext-assistant-submit"
            onClick={() => askQuestion()}
            disabled={loading}
          >
            {loading ? 'Thinking...' : 'Ask AI'}
          </button>

          <div className="admin-ext-assistant-response">
            {answer || 'Responses will stream here once you ask a question.'}
          </div>
        </aside>
      ) : null}
    </>
  );
}
