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
            className="text-[#B91C1C] hover:underline inline-flex items-center gap-0.5 font-semibold"
          >
            {linkMatch[1]}
            <ExternalLink className="w-3 h-3 inline opacity-70" />
          </a>
        );
      }
    } else if (token.startsWith('**')) {
      parts.push(
        <strong key={key++} className="text-[#111111] font-bold">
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
            className="bg-[#EFECE4] border border-[#E2DDD3] rounded-lg px-4 py-3 text-xs font-mono text-[#111111] overflow-x-auto my-3"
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
      elements.push(<hr key={`hr-${idx}`} className="border-[#E2DDD3] my-6" />);
      return;
    }

    if (trimmed.startsWith('# ')) {
      return; // Main title is rendered in header
    }

    if (trimmed.startsWith('## ')) {
      elements.push(
        <h2 key={`h2-${idx}`} className="text-lg font-black text-[#B91C1C] mt-7 mb-3 flex items-center gap-2">
          <span className="w-1.5 h-5 bg-[#B91C1C] rounded-sm inline-block" />
          <span>{trimmed.slice(3)}</span>
        </h2>
      );
      return;
    }

    if (trimmed.startsWith('### ')) {
      elements.push(
        <h3 key={`h3-${idx}`} className="text-base font-bold text-[#111111] mt-5 mb-2">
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
          className="border-l-2 border-[#B91C1C] bg-[#F7F4EE] px-4 py-2 text-sm text-[#2B2B2B] my-1.5 rounded-r-lg"
        >
          {renderInlineMarkdown(inner)}
        </div>
      );
      return;
    }

    if (trimmed.startsWith('- ')) {
      elements.push(
        <li key={`li-${idx}`} className="ml-5 list-disc text-sm text-[#2B2B2B] leading-relaxed my-1">
          {renderInlineMarkdown(trimmed.slice(2))}
        </li>
      );
      return;
    }

    if (!trimmed) {
      return;
    }

    elements.push(
      <p key={`p-${idx}`} className="text-sm text-[#2B2B2B] leading-relaxed my-2.5">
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2DDD3]">
        <div>
          <Link to="/" className="inline-flex items-center text-xs text-[#B91C1C] font-semibold hover:underline mb-2">
            <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Back to Newsroom
          </Link>
          <h1 className="text-2xl sm:text-3xl font-black text-[#111111] tracking-tight flex items-center gap-2.5">
            <Zap className="w-6 h-6 text-[#B91C1C]" />
            <span>Daily EV Intelligence Briefs</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#525252] mt-1">
            Verified daily market pulse, BESS economics, charging infra, and policy intelligence synced from Drive.
          </p>
        </div>
        <span className="text-xs font-mono text-[#B91C1C] bg-[#FFFFFF] border border-[#E2DDD3] px-3 py-1.5 rounded-lg self-start font-bold">
          {briefs.length} Archived Briefs
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Archive Sidebar */}
        <aside className="lg:col-span-4 space-y-2">
          <div className="bg-[#FFFFFF] border border-[#E2DDD3] rounded-xl p-3 space-y-2">
            <div className="text-[11px] font-mono uppercase tracking-wider text-[#525252] px-2 pb-1 border-b border-[#EFECE4] font-bold">
              Intelligence Archive
            </div>
            {loadingList ? (
              <div className="p-4 text-xs font-mono text-[#525252]">Loading archive...</div>
            ) : briefs.length === 0 ? (
              <div className="p-4 text-xs text-[#525252]">No daily briefs published yet.</div>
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
                          ? 'bg-[#FEF2F2] border-[#B91C1C]'
                          : 'bg-[#F7F4EE] border-[#E2DDD3] hover:border-[#B91C1C]/50'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px] font-mono text-[#B91C1C] mb-1 font-bold">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> {b.date}
                        </span>
                        <span className="text-[#525252] font-normal">{b.bulletCount} signals</span>
                      </div>
                      <div className="text-sm font-bold text-[#111111] line-clamp-2">{b.headline}</div>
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
            <div className="bg-[#FFFFFF] border border-[#E2DDD3] rounded-xl p-10 text-center font-mono text-xs text-[#525252]">
              Loading daily intelligence brief...
            </div>
          ) : !activeBrief ? (
            <div className="bg-[#FFFFFF] border border-[#E2DDD3] rounded-xl p-10 text-center space-y-2">
              <FileText className="w-8 h-8 text-[#999999] mx-auto" />
              <p className="text-sm text-[#525252]">Select a daily brief from the archive to read.</p>
            </div>
          ) : (
            <article className="bg-[#FFFFFF] border border-[#E2DDD3] rounded-xl p-6 sm:p-8 space-y-6">
              <header className="space-y-3 pb-5 border-b border-[#EFECE4]">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#B91C1C]">
                  <span className="bg-[#FEF2F2] border border-[#FECACA] px-2.5 py-0.5 rounded-full font-bold">
                    {activeBrief.date}
                  </span>
                  {activeBrief.tags?.map((t) => (
                    <span key={t} className="inline-flex items-center gap-1 text-[#525252] bg-[#F7F4EE] px-2 py-0.5 rounded border border-[#E2DDD3]">
                      <Tag className="w-3 h-3" /> {t}
                    </span>
                  ))}
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-[#B91C1C] leading-tight">
                  {activeBrief.headline}
                </h2>
              </header>

              {activeBrief.marketPulse?.length > 0 && (
                <div className="bg-[#F7F4EE] border-l-4 border-[#B91C1C] rounded-r-xl p-5 space-y-3">
                  <div className="text-xs font-mono uppercase tracking-widest text-[#B91C1C] font-bold">
                    Market Pulse Summary
                  </div>
                  <ul className="space-y-2.5">
                    {activeBrief.marketPulse.map((bullet, idx) => (
                      <li key={idx} className="text-sm text-[#111111] leading-relaxed flex gap-2">
                        <span className="text-[#B91C1C] font-bold">•</span>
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
