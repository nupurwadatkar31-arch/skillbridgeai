import { useEffect, useState } from 'react';
import { Send, Bot, RotateCcw } from 'lucide-react';
import Badge from '../components/Badge';
import Button from '../components/Button';
import DemoBanner from '../components/DemoBanner';
import { useAuth } from '../context/useAuth';
import { apiRequest } from '../services/api';

const suggestedQuestions = [
  'Which career is suitable for me?',
  'Explain SQL JOINs vs GROUP BY simply',
  'How should I prepare for a Data Analyst interview?',
  'What skills should I learn next?',
];

/**
 * AI Career Assistant Page powered by Google Gemini AI (backend/gemini_service.py)
 * with transparent profile-advisor fallback if GEMINI_API_KEY is not configured.
 */
export default function AiAssistantPage() {
  const { user } = useAuth();

  const buildWelcomeMessage = () => ({
    id: 'msg-welcome',
    sender: 'assistant',
    mode: 'system',
    text: `Hi ${user?.fullName || 'there'}! Ask me about career paths, programming concepts, interview preparation, or your next learning steps.`,
  });

  const [messages, setMessages] = useState([buildWelcomeMessage]);
  const [inputValue, setInputValue] = useState('');
  const [sending, setSending] = useState(false);
  const [errorBanner, setErrorBanner] = useState('');
  const [aiStatus, setAiStatus] = useState({ configured: false, model: 'gemini-3.8-flash' });
  const [lastNotice, setLastNotice] = useState('');

  useEffect(() => {
    apiRequest('/api/assistant/status')
      .then((res) => setAiStatus(res))
      .catch(() => {});
  }, []);

  const sendMessage = async (textToSend) => {
    const trimmed = textToSend.trim();
    if (!trimmed || sending) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: trimmed,
    };

    const historySnapshot = messages.filter((m) => m.id !== 'msg-welcome').slice(-6);

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setErrorBanner('');
    setSending(true);

    try {
      const res = await apiRequest('/api/assistant/chat', {
        method: 'POST',
        body: JSON.stringify({ message: trimmed, history: historySnapshot }),
      });

      setAiStatus((prev) => ({
        configured: Boolean(res.aiConfigured),
        model: res.model || prev.model,
      }));
      setLastNotice(res.notice || '');

      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          sender: 'assistant',
          mode: res.mode,
          text: res.reply,
        },
      ]);
    } catch (err) {
      setErrorBanner(err.message || 'Could not reach the AI Career Assistant endpoint.');
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    sendMessage(inputValue);
  };

  const handleClear = () => {
    setMessages([buildWelcomeMessage()]);
    setErrorBanner('');
  };

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div>
          <h1 className="page-header__title">AI Career Assistant</h1>
          <p className="page-header__subtitle">
            Personalized career guidance, technology explanations, and interview prep backed by
            your SQLite profile.
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <Badge tone={aiStatus.configured ? 'green' : 'amber'}>
            {aiStatus.configured
              ? `Gemini AI Connected (${aiStatus.model})`
              : 'Profile Advisor Mode (No Gemini Key)'}
          </Badge>
          <Button type="button" variant="outline" size="sm" onClick={handleClear}>
            <RotateCcw size={14} aria-hidden="true" />
            Clear Chat
          </Button>
        </div>
      </div>

      {!aiStatus.configured && (
        <DemoBanner title="Gemini API Key Setup">
          Add <code>GEMINI_API_KEY</code> inside <code>backend/.env</code> and restart Flask to
          enable live Google Gemini AI responses. Until then, SkillBridge AI uses your saved profile
          and skill gaps for guidance.
        </DemoBanner>
      )}

      {lastNotice && aiStatus.configured && (
        <DemoBanner tone="warning" title="AI Fallback Notice">
          {lastNotice}
        </DemoBanner>
      )}

      {errorBanner && (
        <DemoBanner tone="warning" title="Request Error">
          {errorBanner}
        </DemoBanner>
      )}

      <div className="chat-shell" aria-label="AI Career Assistant chat">
        <div className="chat-messages">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`chat-bubble ${
                msg.sender === 'user' ? 'chat-bubble--user' : 'chat-bubble--assistant'
              }`}
            >
              {msg.sender === 'assistant' && (
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.375rem',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    color: 'var(--color-purple-600)',
                    marginBottom: '0.25rem',
                  }}
                >
                  <Bot size={14} aria-hidden="true" />
                  {msg.mode === 'gemini-ai'
                    ? 'SkillBridge AI (Gemini)'
                    : 'SkillBridge Profile Advisor'}
                </div>
              )}
              <div style={{ whiteSpace: 'pre-line' }}>{msg.text}</div>
            </div>
          ))}
          {sending && (
            <div className="chat-bubble chat-bubble--assistant">
              <span className="text-muted">Generating personalized response...</span>
            </div>
          )}
        </div>

        <div className="chat-suggestions" aria-label="Suggested questions">
          {suggestedQuestions.map((question) => (
            <button
              key={question}
              type="button"
              className="filter-pill"
              disabled={sending}
              onClick={() => sendMessage(question)}
            >
              {question}
            </button>
          ))}
        </div>

        <form className="chat-input-bar" onSubmit={handleSubmit}>
          <label htmlFor="assistant-input" className="visually-hidden">
            Ask a career question
          </label>
          <input
            id="assistant-input"
            type="text"
            className="form-input"
            placeholder="Ask about careers, technologies, interview prep, or missing skills..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            disabled={sending}
          />
          <Button type="submit" variant="primary" disabled={sending}>
            <Send size={16} aria-hidden="true" />
            {sending ? 'Thinking...' : 'Send'}
          </Button>
        </form>
      </div>
    </div>
  );
}
