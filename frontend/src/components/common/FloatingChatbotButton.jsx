import { Bot } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

export default function FloatingChatbotButton() {
  const location = useLocation();

  if (location.pathname === '/' || location.pathname === '/chatbot') {
    return null;
  }

  return (
    <Link to="/chatbot" className="floating-chatbot" aria-label="Open AI symptom analyzer">
      <Bot size={18} />
      <span>Chat with AI</span>
    </Link>
  );
}
