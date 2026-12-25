import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import HeroGrid from '../components/HeroGrid';
import ArticleCard from '../components/ArticleCard';
import NewsletterBanner from '../components/NewsletterBanner';
import { Sparkles, ArrowRight, FileText } from 'lucide-react';

export default function HomePage({ activeRegion, onOpenNewsletter }) {
  const [articles, setArticles] = useState([]);
  const [latestBrief, setLatestBrief] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = ['All', 'Cars', 'Commercial', 'Charging', 'Batteries', 'Semiconductors'];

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
      .then((r) => r.json())
      .then((data) => {
        if (data.success) {
          setArticles(data.articles || []);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchArticles();
  }, [selectedCategory, activeRegion]);

  useEffect(() => {
    fetch('/api/briefs')
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.briefs?.length > 0) {
          setLatestBrief(data.briefs[0]);
        }
      })
      .catch(() => {});
  }, []);

  const leadArticle = articles.find((a) => a.featured) || articles[0];
  const sideArticles = articles.filter((a) => a.id !== (leadArticle ? leadArticle.id : null)).slice(0, 3);
  const remainingArticles = articles.filter(
    (a) => a.id !== (leadArticle ? leadArticle.id : null) && !sideArticles.some((s) => s.id === a.id)
  );

  return (
    <div className="space-y-8 pb-12">
      {/* Lead Story + Side Dispatches */}
      {leadArticle && <HeroGrid leadArticle={leadArticle} sideArticles={sideArticles} />}

      {/* Clean Daily Brief Spotlight */}
      {latestBrief && (
        <section className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="bg-[#FFFFFF] border border-[#E2DDD3] rounded-xl p-5 sm:p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <Link to={`/briefs/${latestBrief.date}`} className="space-y-1 group flex-1">
              <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest text-[#B91C1C] font-bold">
                <FileText className="w-3.5 h-3.5" />
                <span>Daily EV Intelligence Brief • {latestBrief.date}</span>
              </div>
              <h3 className="text-lg sm:text-xl font-black text-[#111111] group-hover:text-[#B91C1C] transition">
                {latestBrief.headline}
              </h3>
              <p className="text-xs text-[#525252]">
                {latestBrief.bulletCount} verified Market Pulse signals — BESS economics, policy &amp; spot prices.
              </p>
            </Link>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Link
                to="/ask"
                className="inline-flex items-center gap-1.5 bg-[#EFECE4] border border-[#E2DDD3] text-[#111111] hover:border-[#B91C1C] hover:text-[#B91C1C] font-bold text-xs px-4 py-2.5 rounded-lg transition"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#B91C1C]" />
                <span>Ask EV AI</span>
              </Link>
              <Link
                to={`/briefs/${latestBrief.date}`}
                className="inline-flex items-center gap-1.5 bg-[#B91C1C] hover:bg-[#991B1B] text-white font-bold text-xs px-4 py-2.5 rounded-lg transition"
              >
                <span>Read Brief</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Main Article Feed */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-[#E2DDD3]">
          <div className="flex items-center space-x-2.5">
            <span className="w-2 h-5 bg-[#B91C1C] inline-block" />
            <h2 className="text-xl font-black text-[#111111] uppercase tracking-tight">
              {activeRegion === 'India'
                ? 'India EV Coverage'
                : activeRegion === 'Global'
                ? 'Global EV Coverage'
                : 'More Stories'}
            </h2>
          </div>

          <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 sm:pb-0 text-xs font-bold">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg transition whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-[#B91C1C] text-white'
                    : 'bg-[#FFFFFF] text-[#333333] hover:text-[#B91C1C] border border-[#E2DDD3]'
                }`}
              >
                {cat === 'All' ? 'All Topics' : cat}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center font-mono text-xs text-[#525252]">Loading stories...</div>
        ) : remainingArticles.length === 0 ? (
          <div className="py-12 text-center text-sm text-[#525252]">No stories in this filter yet.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {remainingArticles.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        )}
      </section>

      <NewsletterBanner />
    </div>
  );
}
