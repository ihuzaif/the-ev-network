import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Calendar, FileText, Zap, ExternalLink, Tag, ArrowLeft } from 'lucide-react';

function renderInlineMarkdown(text) {
  const parts = [];
  const regex = /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*)/g;
  let lastIndex = 0;
  let match;
  let key = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('[')) {
      const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        parts.push(
          <a
            key={key++}
            href={linkMatch[2]}
            target="_blank"
            rel="noreferrer"
            className="text-cyan-400 hover:text-cyan-300 underline decoration-cyan-500/40 inline-flex items-center gap-0.5"
          >
            {linkMatch[1]}
            <ExternalLink className="w-3 h-3 inline opacity-70" />
          </a>
        );
      }
    } else if (token.startsWith('**')) {
      parts.push(
        <strong key={key++} className="text-white font-semibold">
          {token.slice(2, -2)}
        </strong>
      );
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}

function MarkdownBody({ body }) {
  const lines = (body || '').split('\n');
  const elements = [];
  let inMath = false;
  let mathLines = [];

  lines.forEach((line, idx) => {
    const trimmed = line.trim();

    if (trimmed === '$$') {
      if (!inMath) {
        inMath = true;
        mathLines = [];
      } else {
        inMath = false;
        elements.push(
          <pre
            key={`math-${idx}`}
            className="bg-[#070c18] border border-[#1b273d] rounded-lg px-4 py-3 text-xs font-mono text-cyan-300 overflow-x-auto my-3"
          >
            {mathLines.join('\n')}
          </pre>
        );
      }
      return;
    }

    if (inMath) {
      mathLines.push(line);
      return;
    }

    if (trimmed === '---') {
      elements.push(<hr key={`hr-${idx}`} className="border-[#1b2436] my-6" />);
      return;
    }

    if (trimmed.startsWith('# ')) {
      return; // Main title is rendered in header
    }

    if (trimmed.startsWith('## ')) {
      elements.push(
        <h2 key={`h2-${idx}`} className="text-lg font-extrabold text-white mt-7 mb-3 flex items-center gap-2">
          <span className="w-1.5 h-5 bg-[#00aeef] rounded-sm inline-block" />
          <span>{trimmed.slice(3)}</span>
        </h2>
      );
      return;
    }

    if (trimmed.startsWith('### ')) {
      elements.push(
        <h3 key={`h3-${idx}`} className="text-base font-bold text-cyan-300 mt-5 mb-2">
          {trimmed.slice(4)}
        </h3>
      );
      return;
    }

    if (trimmed.startsWith('> ')) {
      const inner = trimmed.slice(2).replace(/^\[![a-z]+\]\s*/i, '');
      if (!inner) return;
      elements.push(
        <div
          key={`bq-${idx}`}
          className="border-l-2 border-cyan-500/60 bg-[#0b1324]/70 px-4 py-2 text-sm text-gray-300 my-1.5 rounded-r-lg"
        >
          {renderInlineMarkdown(inner)}
        </div>
      );
      return;
    }

    if (trimmed.startsWith('- ')) {
      elements.push(
        <li key={`li-${idx}`} className="ml-5 list-disc text-sm text-gray-300 leading-relaxed my-1">
          {renderInlineMarkdown(trimmed.slice(2))}
        </li>
      );
      return;
    }

    if (!trimmed) {
      return;
    }

    elements.push(
      <p key={`p-${idx}`} className="text-sm text-gray-300 leading-relaxed my-2.5">
        {renderInlineMarkdown(trimmed)}
      </p>
    );
  });

  return <div>{elements}</div>;
}

export default function BriefsPage() {
  const { date } = useParams();
  const navigate = useNavigate();
  const [briefs, setBriefs] = useState([]);
  const [activeBrief, setActiveBrief] = useState(null);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);

  useEffect(() => {
    setLoadingList(true);
    fetch('/api/briefs')
      .then((r) => r.json())
      .then((data) => {
        if (data.success && Array.isArray(data.briefs)) {
          setBriefs(data.briefs);
          if (!date && data.briefs.length > 0) {
            navigate(`/briefs/${data.briefs[0].date}`, { replace: true });
          }
        }
      })
      .catch((err) => console.error('Failed to load briefs:', err))
      .finally(() => setLoadingList(false));
  }, []);

  useEffect(() => {
    if (!date) return;
    setLoadingDetail(true);
    fetch(`/api/briefs/${date}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.brief) {
          setActiveBrief(data.brief);
          document.title = `${data.brief.headline} | Daily EV Briefs`;
        } else {
          setActiveBrief(null);
        }
      })
      .catch((err) => console.error('Failed to load brief:', err))
      .finally(() => setLoadingDetail(false));
  }, [date]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#1c2230]">
        <div>
          <Link to="/" className="inline-flex items-center text-xs text-cyan-400 hover:underline mb-2">
            <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Back to Newsroom
          </Link>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-2.5">
            <Zap className="w-6 h-6 text-[#00aeef]" />
            <span>Daily EV Intelligence Briefs</span>
          </h1>
          <p className="text-xs sm:text-sm text-gray-400 mt-1">
            Verified daily market pulse, BESS economics, charging infra, and policy intelligence synced from Drive.
          </p>
        </div>
        <span className="text-xs font-mono text-cyan-300 bg-[#0d172a] border border-cyan-500/30 px-3 py-1.5 rounded-lg self-start">
          {briefs.length} Archived Briefs
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Archive Sidebar */}
        <aside className="lg:col-span-4 space-y-2">
          <div className="bg-[#0b0f1a] border border-[#1a2234] rounded-xl p-3 space-y-2">
            <div className="text-[11px] font-mono uppercase tracking-wider text-gray-400 px-2 pb-1 border-b border-[#172033]">
              Intelligence Archive
            </div>
            {loadingList ? (
              <div className="p-4 text-xs font-mono text-gray-500">Loading archive...</div>
            ) : briefs.length === 0 ? (
              <div className="p-4 text-xs text-gray-500">No daily briefs published yet.</div>
            ) : (
              <div className="space-y-1.5 max-h-[600px] overflow-y-auto pr-1">
                {briefs.map((b) => {
                  const isActive = b.date === date;
                  return (
                    <Link
                      key={b.date}
                      to={`/briefs/${b.date}`}
                      className={`block p-3 rounded-lg border transition ${
                        isActive
                          ? 'bg-[#0f1d33] border-cyan-500/60 shadow-md shadow-cyan-950/30'
                          : 'bg-[#080c16] border-[#161f30] hover:border-[#293854] hover:bg-[#0d1424]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px] font-mono text-cyan-400 mb-1">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> {b.date}
                        </span>
                        <span className="text-gray-500">{b.bulletCount} signals</span>
                      </div>
                      <div className="text-sm font-bold text-white line-clamp-2">{b.headline}</div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </aside>

        {/* Main Brief Reader */}
        <section className="lg:col-span-8">
          {loadingDetail ? (
            <div className="bg-[#0b0f1a] border border-[#1a2234] rounded-xl p-10 text-center font-mono text-xs text-gray-400">
              Loading daily intelligence brief...
            </div>
          ) : !activeBrief ? (
            <div className="bg-[#0b0f1a] border border-[#1a2234] rounded-xl p-10 text-center space-y-2">
              <FileText className="w-8 h-8 text-gray-600 mx-auto" />
              <p className="text-sm text-gray-400">Select a daily brief from the archive to read.</p>
            </div>
          ) : (
            <article className="bg-[#0b0f1a] border border-[#1a2234] rounded-xl p-6 sm:p-8 space-y-6">
              <header className="space-y-3 pb-5 border-b border-[#192338]">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-cyan-400">
                  <span className="bg-cyan-500/10 border border-cyan-500/30 px-2.5 py-0.5 rounded-full">
                    {activeBrief.date}
                  </span>
                  {activeBrief.tags?.map((t) => (
                    <span key={t} className="inline-flex items-center gap-1 text-gray-400 bg-[#111828] px-2 py-0.5 rounded">
                      <Tag className="w-3 h-3" /> {t}
                    </span>
                  ))}
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-white leading-tight">
                  {activeBrief.headline}
                </h2>
              </header>

              {activeBrief.marketPulse?.length > 0 && (
                <div className="bg-gradient-to-br from-[#0b192e] to-[#08101f] border border-cyan-500/30 rounded-xl p-5 space-y-3">
                  <div className="text-xs font-mono uppercase tracking-widest text-cyan-400 font-bold">
                    ⚡ Market Pulse Summary
                  </div>
                  <ul className="space-y-2.5">
                    {activeBrief.marketPulse.map((bullet, idx) => (
                      <li key={idx} className="text-sm text-gray-200 leading-relaxed flex gap-2">
                        <span className="text-cyan-400 font-bold">•</span>
                        <span>{renderInlineMarkdown(bullet)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="pt-2">
                <MarkdownBody body={activeBrief.body} />
              </div>
            </article>
          )}
        </section>
      </div>
    </div>
  );
}
