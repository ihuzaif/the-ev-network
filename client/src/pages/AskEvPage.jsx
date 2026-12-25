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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#1c2230]">
        <div>
          <Link to="/" className="inline-flex items-center text-xs text-cyan-400 hover:underline mb-2">
            <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Back to Newsroom
          </Link>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-2.5">
            <Sparkles className="w-6 h-6 text-[#00aeef]" />
            <span>Ask EV AI</span>
          </h1>
          <p className="text-xs sm:text-sm text-gray-400 mt-1">
            Grounded electric mobility Q&amp;A powered by Gemini and cited directly from our daily EV intelligence briefs.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          {status && (
            <span
              className={`inline-flex items-center gap-1.5 text-[11px] font-mono px-3 py-1.5 rounded-lg border ${
                status.configured
                  ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                  : 'bg-amber-950/40 border-amber-500/40 text-amber-300'
              }`}
            >
              {status.configured ? (
                <CheckCircle2 className="w-3.5 h-3.5" />
              ) : (
                <AlertCircle className="w-3.5 h-3.5" />
              )}
              <span>
                {status.configured ? `${status.model} • ${status.briefsCount} briefs indexed` : `Archive ready (${status.briefsCount} briefs) • Needs GEMINI_API_KEY`}
              </span>
            </span>
          )}
          {messages.length > 0 && (
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 text-xs text-gray-300 hover:text-white bg-[#0e1526] border border-[#1e2a42] px-3 py-1.5 rounded-lg transition"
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
        <div className="bg-[#0b0f1a] border border-[#1a2234] rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-cyan-400">
            <Cpu className="w-4 h-4" />
            <span>Try asking about our verified intelligence archive</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {STARTER_QUESTIONS.map((q, idx) => (
              <button
                key={idx}
                onClick={() => submitQuestion(q)}
                className="text-left p-3.5 rounded-xl bg-[#080c16] border border-[#192338] hover:border-cyan-500/50 hover:bg-[#0e172a] text-sm text-gray-200 transition"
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
                ? 'bg-[#0e1b30] border-cyan-500/30 ml-6 sm:ml-16'
                : msg.error
                ? 'bg-rose-950/20 border-rose-500/40 mr-2 sm:mr-10'
                : 'bg-[#0b0f1a] border-[#1a2234] mr-2 sm:mr-10 space-y-4'
            }`}
          >
            <div className="text-[11px] font-mono uppercase tracking-wider text-gray-400 mb-1.5 flex items-center justify-between">
              <span className={msg.role === 'user' ? 'text-cyan-400' : 'text-emerald-400'}>
                {msg.role === 'user' ? 'You' : 'VoltDrives Ask EV AI'}
              </span>
              {msg.model && <span className="text-gray-500">{msg.model}</span>}
            </div>

            <div className="text-sm text-gray-200 whitespace-pre-wrap leading-relaxed">
              {msg.text}
            </div>

            {msg.citations?.length > 0 && (
              <div className="pt-3 border-t border-[#172136] space-y-2">
                <div className="text-[11px] font-mono uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Grounded Sources ({msg.citations.length})</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {msg.citations.map((c) => (
                    <Link
                      key={c.id}
                      to={c.url}
                      className="block p-3 rounded-xl bg-[#070b14] border border-[#182236] hover:border-cyan-500/50 transition group"
                    >
                      <div className="flex items-center justify-between text-[10px] font-mono text-cyan-400 mb-1">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> {c.date}
                        </span>
                        <span className="text-gray-500">{c.section}</span>
                      </div>
                      <div className="text-xs font-bold text-white group-hover:text-cyan-300 line-clamp-1 flex items-center justify-between gap-1">
                        <span>{c.title}</span>
                        <ExternalLink className="w-3 h-3 shrink-0 opacity-60" />
                      </div>
                      <p className="text-[11px] text-gray-400 line-clamp-2 mt-1">{c.excerpt}</p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="bg-[#0b0f1a] border border-[#1a2234] rounded-2xl p-5 mr-2 sm:mr-10 font-mono text-xs text-cyan-400 animate-pulse">
            Searching daily EV briefs and synthesizing grounded answer...
          </div>
        )}
      </div>

      {/* Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitQuestion();
        }}
        className="sticky bottom-4 bg-[#0b0f1a]/95 backdrop-blur border border-[#24324d] rounded-2xl p-2 flex items-center gap-2 shadow-xl shadow-black/50"
      >
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask about BESS payback, PM Surya Ghar, Lithium spot prices, 800V SiC..."
          className="flex-1 bg-transparent px-3 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading || !question.trim()}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-[#0284c7] to-[#00aeef] disabled:opacity-40 text-black font-bold text-xs px-4 py-2.5 rounded-xl hover:brightness-110 transition shrink-0"
        >
          <Send className="w-3.5 h-3.5" />
          <span>Ask AI</span>
        </button>
      </form>
    </div>
  );
}
