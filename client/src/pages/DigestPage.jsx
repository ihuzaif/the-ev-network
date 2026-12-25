import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Mail, CheckCircle2, Rss, ArrowLeft, Sliders, Calendar,
  Sparkles, ExternalLink, Bell
} from 'lucide-react';

const DEFAULT_TOPICS = [
  'India 2W/3W/4W',
  'Commercial Fleets',
  'Charging & BESS',
  'Semiconductors',
  'Global Markets'
];

export default function DigestPage() {
  const [selectedTopics, setSelectedTopics] = useState(['India 2W/3W/4W', 'Charging & BESS', 'Global Markets']);
  const [cadence, setCadence] = useState('daily');
  const [email, setEmail] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [preview, setPreview] = useState(null);
  const [resendConfigured, setResendConfigured] = useState(false);

  useEffect(() => {
    document.title = 'Morning Digest & Topics | The EV Network';
  }, []);

  useEffect(() => {
    const params = new URLSearchParams({
      topics: selectedTopics.join(','),
      cadence
    });
    fetch(`/api/digest/preview?${params.toString()}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.success) {
          setPreview(data.digest);
          setResendConfigured(Boolean(data.resendConfigured));
        }
      })
      .catch(() => {});
  }, [selectedTopics, cadence]);

  const toggleTopic = (label) => {
    setSelectedTopics((prev) =>
      prev.includes(label) ? prev.filter((t) => t !== label) : [...prev, label]
    );
  };

  const handleSavePreferences = async (e) => {
    e.preventDefault();
    if (!email || !email.includes('@')) return;
    setSaving(true);
    setSavedMsg('');
    try {
      const res = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, topics: selectedTopics, cadence })
      });
      const data = await res.json();
      if (data.success) {
        setSavedMsg(
          data.status === 'updated'
            ? `Preferences updated for ${email} (${cadence}, ${selectedTopics.length} topics).`
            : `Subscribed ${email} to ${cadence} digest (${selectedTopics.length} topics).`
        );
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#1c2230]">
        <div>
          <Link to="/" className="inline-flex items-center text-xs text-cyan-400 hover:underline mb-2">
            <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Back to Newsroom
          </Link>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-2.5">
            <Bell className="w-6 h-6 text-[#00aeef]" />
            <span>Personalized Morning Digest</span>
          </h1>
          <p className="text-xs sm:text-sm text-gray-400 mt-1">
            Choose your EV focus areas and cadence. Preview your tailored briefing live or subscribe via email &amp; RSS.
          </p>
        </div>

        <a
          href="/feed.xml"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 text-xs font-mono text-amber-300 bg-amber-950/30 border border-amber-500/30 px-3.5 py-2 rounded-xl hover:bg-amber-950/50 transition self-start"
        >
          <Rss className="w-3.5 h-3.5" />
          <span>RSS Feed (/feed.xml)</span>
        </a>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Topic Preferences & Subscribe Form */}
        <div className="lg:col-span-5 bg-[#0b0f1a] border border-[#1a2234] rounded-2xl p-6 space-y-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-cyan-400">
              <Sliders className="w-4 h-4" />
              <span>1. Select Focus Areas</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {DEFAULT_TOPICS.map((topic) => {
                const active = selectedTopics.includes(topic);
                return (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => toggleTopic(topic)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                      active
                        ? 'bg-[#00aeef] text-black border-[#00aeef]'
                        : 'bg-[#080c16] text-gray-300 border-[#1e2a42] hover:border-cyan-500/40'
                    }`}
                  >
                    {topic}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="text-xs font-mono uppercase tracking-wider text-cyan-400">
              2. Delivery Cadence
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { id: 'daily', label: 'Daily Morning Pulse' },
                { id: 'weekly', label: 'Weekly Summary' }
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setCadence(opt.id)}
                  className={`p-2.5 rounded-xl text-xs font-bold border transition ${
                    cadence === opt.id
                      ? 'bg-[#0f1d33] text-cyan-300 border-cyan-500/60'
                      : 'bg-[#080c16] text-gray-400 border-[#1e2a42] hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSavePreferences} className="space-y-3 pt-2 border-t border-[#182236]">
            <div className="text-xs font-mono uppercase tracking-wider text-cyan-400">
              3. Save Your Digest Preferences
            </div>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="w-full bg-[#070b14] border border-[#22304a] rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400"
            />
            <button
              type="submit"
              disabled={saving}
              className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#0284c7] to-[#00aeef] text-black font-bold text-xs py-3 rounded-xl hover:brightness-110 transition"
            >
              <Mail className="w-4 h-4" />
              <span>{saving ? 'Saving...' : 'Subscribe & Save Topics'}</span>
            </button>
            {savedMsg && (
              <div className="flex items-start gap-2 text-xs text-emerald-300 bg-emerald-950/30 border border-emerald-500/30 rounded-xl p-3">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{savedMsg}</span>
              </div>
            )}
            <p className="text-[11px] text-gray-500 font-mono">
              Email delivery status: {resendConfigured ? 'Resend API connected' : 'Preview ready (add RESEND_API_KEY in Vercel to enable automated email send)'}
            </p>
          </form>
        </div>

        {/* Right: Live Tailored Digest Preview */}
        <div className="lg:col-span-7 bg-[#0b0f1a] border border-[#1a2234] rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-[#182236] pb-3">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-cyan-400">
              <Sparkles className="w-4 h-4" />
              <span>Live Tailored Digest Preview</span>
            </div>
            {preview && (
              <span className="inline-flex items-center gap-1 text-[11px] font-mono text-gray-400">
                <Calendar className="w-3.5 h-3.5 text-cyan-400" /> {preview.date}
              </span>
            )}
          </div>

          {!preview ? (
            <div className="py-12 text-center font-mono text-xs text-gray-500">
              Compiling your personalized digest...
            </div>
          ) : (
            <div className="space-y-5">
              <div>
                <div className="text-[11px] font-mono text-gray-400 mb-1">SUBJECT LINE</div>
                <div className="text-base sm:text-lg font-black text-white">{preview.subject}</div>
              </div>

              <div className="bg-[#08101f] border border-cyan-500/30 rounded-xl p-4 space-y-3">
                <div className="text-[11px] font-mono uppercase tracking-wider text-cyan-400 font-bold">
                  Prioritized Market Pulse Signals ({preview.topics.length} Topics)
                </div>
                <ul className="space-y-2.5">
                  {preview.bullets.map((b, idx) => (
                    <li key={idx} className="text-sm text-gray-200 leading-relaxed flex gap-2">
                      <span className="text-cyan-400 font-bold">•</span>
                      <span>{b.text.replace(/\*\*/g, '')}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {preview.featuredArticles?.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-gray-400">
                    Matching Deep-Dive Stories
                  </div>
                  <div className="space-y-2">
                    {preview.featuredArticles.map((art) => (
                      <Link
                        key={art.slug}
                        to={`/article/${art.slug}`}
                        className="flex items-center justify-between p-3 rounded-xl bg-[#080c16] border border-[#182236] hover:border-cyan-500/50 transition group"
                      >
                        <div>
                          <div className="text-[10px] font-mono text-cyan-400">
                            {art.category} • {art.region}
                          </div>
                          <div className="text-xs font-bold text-white group-hover:text-cyan-300">
                            {art.title}
                          </div>
                        </div>
                        <ExternalLink className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-2">
                <Link
                  to={`/briefs/${preview.date}`}
                  className="inline-flex items-center gap-2 text-xs font-bold text-cyan-400 hover:underline"
                >
                  <span>Open Full {preview.date} Brief →</span>
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
