import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import HeroGrid from '../components/HeroGrid';
import ArticleCard from '../components/ArticleCard';
import TelemetryLeaderboard from '../components/TelemetryLeaderboard';
import CommunityDebates from '../components/CommunityDebates';
import EvCalculator from '../components/EvCalculator';
import CommunityPoll from '../components/CommunityPoll';
import NewsletterBanner from '../components/NewsletterBanner';
import { Layers, Flame, Sparkles, Filter, RefreshCw, Zap, ArrowRight } from 'lucide-react';

export default function HomePage({ activeRegion, onOpenNewsletter }) {
  const [articles, setArticles] = useState([]);
  const [latestBrief, setLatestBrief] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = [
    "All",
    "Cars",
    "Commercial",
    "Charging",
    "Batteries",
    "Semiconductors"
  ];

  const fetchArticles = () => {
    setLoading(true);
    let url = '/api/articles?status=published';
    if (selectedCategory !== 'All') {
      url += `&category=${encodeURIComponent(selectedCategory)}`;
    }
    if (activeRegion !== 'All') {
      url += `&region=${encodeURIComponent(activeRegion)}`;
    }

    fetch(url)
      .then(r => r.json())
      .then(data => {
        if (data.success) {
          setArticles(data.articles || []);
        }
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchArticles();
  }, [selectedCategory, activeRegion]);

  useEffect(() => {
    fetch('/api/briefs')
      .then(r => r.json())
      .then(data => {
        if (data.success && data.briefs?.length > 0) {
          setLatestBrief(data.briefs[0]);
        }
      })
      .catch(() => {});
  }, []);

  const leadArticle = articles.find(a => a.featured) || articles[0];
  const sideArticles = articles.filter(a => a.id !== (leadArticle ? leadArticle.id : null)).slice(0, 3);
  const remainingArticles = articles.filter(a => 
    a.id !== (leadArticle ? leadArticle.id : null) && 
    !sideArticles.some(s => s.id === a.id)
  );

  return (
    <div className="space-y-10 pb-16">
      {/* Hero Grid Section */}
      {leadArticle && (
        <HeroGrid leadArticle={leadArticle} sideArticles={sideArticles} />
      )}

      {/* Latest Daily EV Intelligence Brief Spotlight */}
      {latestBrief && (
        <section className="max-w-7xl mx-auto px-4 sm:px-8">
          <div
            className="bg-gradient-to-r from-[#091526] via-[#0c1d35] to-[#081221] border border-cyan-500/30 hover:border-cyan-400/60 rounded-2xl p-5 sm:p-6 transition shadow-lg shadow-cyan-950/20"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <Link to={`/briefs/${latestBrief.date}`} className="space-y-1.5 group flex-1">
                <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest text-cyan-400">
                  <Zap className="w-3.5 h-3.5" />
                  <span>Daily Intelligence Brief • {latestBrief.date}</span>
                </div>
                <h3 className="text-lg sm:text-xl font-black text-white group-hover:text-cyan-300 transition">
                  {latestBrief.headline}
                </h3>
                <p className="text-xs text-gray-400">
                  {latestBrief.bulletCount} verified Market Pulse signals ready to read — BESS economics, policy &amp; spot prices.
                </p>
              </Link>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0 self-start md:self-center">
                <Link
                  to="/ask"
                  className="inline-flex items-center gap-2 bg-[#0d1c33] border border-cyan-500/40 text-cyan-300 font-bold text-xs px-4 py-2.5 rounded-xl hover:bg-[#13284a] transition"
                >
                  <Sparkles className="w-4 h-4 text-[#00aeef]" />
                  <span>Ask EV AI</span>
                </Link>
                <Link
                  to={`/briefs/${latestBrief.date}`}
                  className="inline-flex items-center gap-2 bg-[#00aeef] text-black font-bold text-xs px-4 py-2.5 rounded-xl hover:brightness-110 transition"
                >
                  <span>Read Today&apos;s Brief</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Formula 1 & InsideEVs Telemetry & Charging Leaderboard */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8">
        <TelemetryLeaderboard />
      </section>

      {/* Main Content & Category Filter Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#1c2230]">
          <div className="flex items-center space-x-3">
            <div className="w-2.5 h-6 bg-[#00aeef] rounded-sm shadow-sm shadow-cyan-500/50" />
            <h2 className="text-xl font-black text-white uppercase tracking-tight">
              {activeRegion === 'India' ? '🇮🇳 India EV & Tech Corridors' : activeRegion === 'Global' ? '🌐 Global Electric Mobility' : 'Latest Mobility Intelligence'}
            </h2>
            <span className="text-xs font-mono text-gray-400 bg-[#0e1424] px-2 py-0.5 rounded border border-[#1d293d]">
              {articles.length} Stories
            </span>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 sm:pb-0 text-xs font-bold">
            {categories.map((cat, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg transition whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-gradient-to-r from-[#0284c7] to-[#00aeef] text-black font-bold shadow-md shadow-cyan-950/40'
                    : 'bg-[#0f1524] text-gray-400 hover:text-white hover:bg-[#152035] border border-[#1e2a40]'
                }`}>
                {cat === 'All' ? 'All Topics' : cat}
              </button>
            ))}
          </div>
        </div>

        {/* Article Grid */}
        {loading ? (
          <div className="text-center py-20 text-gray-500 font-mono text-xs">
            Updating newsroom feed...
          </div>
        ) : remainingArticles.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {remainingArticles.map(article => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-[#0d1322] rounded-2xl border border-[#1b253b] p-8 space-y-3">
            <p className="text-sm text-gray-400">
              No published articles match the selected category &amp; region filters.
            </p>
            <button 
              onClick={() => { setSelectedCategory('All'); }}
              className="text-xs text-[#00aeef] hover:underline font-bold">
              Reset Filters
            </button>
          </div>
        )}
      </section>

      {/* Reddit r/electricvehicles Community Pulse & Owner Debates */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8">
        <CommunityDebates />
      </section>

      {/* Interactive Utilities: EV Calculator & Community Poll */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 pt-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8">
            <EvCalculator />
          </div>
          <div className="lg:col-span-4">
            <CommunityPoll />
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <NewsletterBanner />
    </div>
  );
}
