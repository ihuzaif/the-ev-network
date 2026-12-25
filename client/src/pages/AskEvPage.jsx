import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles, Send, ArrowLeft, BookOpen, Calendar, ExternalLink,
  RotateCcw, AlertCircle, CheckCircle2, Cpu
} from 'lucide-react';

const STARTER_QUESTIONS = [
  "What is India's H1 2026 BESS surge and 1 MWh payback math?",
  "How does PM Surya Ghar apply to RWA EV charging?",
  "What is the latest Lithium Carbonate spot price?",
  "Summarize Tata Motors Nvidia DRIVE Thor & 800V SiC specs"
];

export default function AskEvPage() {
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [previousInteractionId, setPreviousInteractionId] = useState(null);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    document.title = 'Ask EV AI | The EV Network';
    fetch('/api/ask-ev/status')
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setStatus(data);
      })
      .catch(() => {});
  }, []);

  const submitQuestion = async (qText) => {
    const clean = (qText ?? question).trim();
    if (!clean || loading) return;

    setMessages((prev) => [...prev, { role: 'user', text: clean }]);
    if (!qText) setQuestion('');
    setLoading(true);

    try {
      const res = await fetch('/api/ask-ev', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: clean,
          previousInteractionId
        })
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            text: data.message || 'Unable to reach Ask EV AI right now.',
            error: true,
            citations: []
          }
        ]);
      } else {
        if (data.interactionId) {
          setPreviousInteractionId(data.interactionId);
        }
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            text: data.answer,
            citations: data.citations || [],
            configured: data.configured,
            model: data.model
          }
        ]);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: 'Network error while contacting /api/ask-ev.',
          error: true,
          citations: []
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setMessages([]);
    setPreviousInteractionId(null);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2DDD3]">
        <div>
          <Link to="/" className="inline-flex items-center text-xs text-[#B91C1C] font-semibold hover:underline mb-2">
            <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Back to Newsroom
          </Link>
          <h1 className="text-2xl sm:text-3xl font-black text-[#111111] tracking-tight flex items-center gap-2.5">
            <Sparkles className="w-6 h-6 text-[#B91C1C]" />
            <span>Ask EV AI</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#525252] mt-1">
            Grounded electric mobility Q&amp;A cited directly from our daily EV intelligence briefs.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          {status && (
            <span
              className={`inline-flex items-center gap-1.5 text-[11px] font-mono px-3 py-1.5 rounded-lg border ${
                status.configured
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-[#FFFFFF] border-[#E2DDD3] text-[#111111]'
              }`}
            >
              {status.configured ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <AlertCircle className="w-3.5 h-3.5 text-[#B91C1C]" />
              )}
              <span>
                {status.configured ? `${status.model} • ${status.briefsCount} briefs indexed` : `${status.briefsCount} briefs indexed • Citation mode`}
              </span>
            </span>
          )}
          {messages.length > 0 && (
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 text-xs text-[#111111] hover:text-[#B91C1C] bg-[#FFFFFF] border border-[#E2DDD3] px-3 py-1.5 rounded-lg transition"
              title="Start a new conversation"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>New Chat</span>
            </button>
          )}
        </div>
      </div>

      {/* Starter Prompts */}
      {messages.length === 0 && (
        <div className="bg-[#FFFFFF] border border-[#E2DDD3] rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#B91C1C] font-bold">
            <Cpu className="w-4 h-4" />
            <span>Try asking about our verified intelligence archive</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {STARTER_QUESTIONS.map((q, idx) => (
              <button
                key={idx}
                onClick={() => submitQuestion(q)}
                className="text-left p-3.5 rounded-xl bg-[#F7F4EE] border border-[#E2DDD3] hover:border-[#B91C1C] text-sm font-medium text-[#111111] transition"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Conversation Thread */}
      <div className="space-y-4">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`rounded-2xl p-5 border ${
              msg.role === 'user'
                ? 'bg-[#EFECE4] border-[#E2DDD3] ml-6 sm:ml-16'
                : msg.error
                ? 'bg-rose-50 border-rose-200 mr-2 sm:mr-10'
                : 'bg-[#FFFFFF] border-[#E2DDD3] mr-2 sm:mr-10 space-y-4'
            }`}
          >
            <div className="text-[11px] font-mono uppercase tracking-wider text-[#525252] mb-1.5 flex items-center justify-between font-bold">
              <span className={msg.role === 'user' ? 'text-[#111111]' : 'text-[#B91C1C]'}>
                {msg.role === 'user' ? 'You' : 'VoltDrives Ask EV AI'}
              </span>
              {msg.model && <span className="text-[#777777] font-normal">{msg.model}</span>}
            </div>

            <div className="text-sm text-[#111111] whitespace-pre-wrap leading-relaxed">
              {msg.text}
            </div>

            {msg.citations?.length > 0 && (
              <div className="pt-3 border-t border-[#EFECE4] space-y-2">
                <div className="text-[11px] font-mono uppercase tracking-wider text-[#B91C1C] font-bold flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Grounded Sources ({msg.citations.length})</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {msg.citations.map((c) => (
                    <Link
                      key={c.id}
                      to={c.url}
                      className="block p-3 rounded-xl bg-[#F7F4EE] border border-[#E2DDD3] hover:border-[#B91C1C] transition group"
                    >
                      <div className="flex items-center justify-between text-[10px] font-mono text-[#B91C1C] mb-1 font-bold">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> {c.date}
                        </span>
                        <span className="text-[#525252] font-normal">{c.section}</span>
                      </div>
                      <div className="text-xs font-bold text-[#111111] group-hover:text-[#B91C1C] line-clamp-1 flex items-center justify-between gap-1">
                        <span>{c.title}</span>
                        <ExternalLink className="w-3 h-3 shrink-0 opacity-60" />
                      </div>
                      <p className="text-[11px] text-[#525252] line-clamp-2 mt-1">{c.excerpt}</p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="bg-[#FFFFFF] border border-[#E2DDD3] rounded-2xl p-5 mr-2 sm:mr-10 font-mono text-xs text-[#B91C1C] animate-pulse">
            Searching daily EV briefs...
          </div>
        )}
      </div>

      {/* Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitQuestion();
        }}
        className="sticky bottom-4 bg-[#FFFFFF] border border-[#D5CFC2] rounded-2xl p-2 flex items-center gap-2 shadow-lg"
      >
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask about BESS payback, PM Surya Ghar, Lithium spot prices, Tata EVs..."
          className="flex-1 bg-transparent px-3 py-2.5 text-sm text-[#111111] placeholder-[#777777] focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading || !question.trim()}
          className="inline-flex items-center gap-2 bg-[#B91C1C] hover:bg-[#991B1B] disabled:opacity-40 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition shrink-0"
        >
          <Send className="w-3.5 h-3.5" />
          <span>Ask AI</span>
        </button>
      </form>
    </div>
  );
}
