import React from 'react';
import { Link } from 'react-router-dom';
import { Clock } from 'lucide-react';

export default function HeroGrid({ leadArticle, sideArticles = [] }) {
  if (!leadArticle) return null;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-8 pt-6 pb-4">
      <div className="flex items-center space-x-2 mb-4 border-b border-[#E2DDD3] pb-2">
        <span className="w-2 h-4 bg-[#B91C1C] inline-block" />
        <h2 className="text-xs uppercase tracking-widest font-black text-[#B91C1C]">
          Lead Intelligence
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Lead Story Card */}
        <div className="lg:col-span-8 group bg-[#FFFFFF] rounded-xl overflow-hidden border border-[#E2DDD3] hover:border-[#B91C1C]/60 transition-all shadow-sm flex flex-col">
          <Link to={`/article/${leadArticle.slug}`} className="relative h-64 sm:h-80 overflow-hidden bg-[#EFECE4] block">
            <img
              src={leadArticle.heroImage}
              alt={leadArticle.title}
              className="w-full h-full object-cover object-center group-hover:scale-[1.02] transition-transform duration-500"
            />
          </Link>

          <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
            <div className="space-y-2.5">
              <div className="flex items-center space-x-2">
                <span className="bg-[#B91C1C] text-white text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded">
                  {leadArticle.category}
                </span>
                <span className="bg-[#EFECE4] text-[#111111] text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border border-[#E2DDD3]">
                  {leadArticle.region}
                </span>
              </div>

              <Link to={`/article/${leadArticle.slug}`}>
                <h1 className="text-2xl sm:text-3xl font-black text-[#B91C1C] group-hover:text-[#991B1B] transition-colors leading-tight">
                  {leadArticle.title}
                </h1>
              </Link>

              <p className="text-sm text-[#333333] line-clamp-2 leading-relaxed">
                {leadArticle.summary}
              </p>
            </div>

            <div className="flex items-center space-x-3 pt-3 border-t border-[#EFECE4] text-xs text-[#525252] font-medium">
              <span className="text-[#111111] font-semibold">{leadArticle.author}</span>
              <span>•</span>
              <span className="flex items-center">
                <Clock className="w-3.5 h-3.5 mr-1" />
                {leadArticle.readTime || '5 min read'}
              </span>
              <span>•</span>
              <span>
                {new Date(leadArticle.publishedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </span>
            </div>
          </div>
        </div>

        {/* Side Stack */}
        <div className="lg:col-span-4 flex flex-col space-y-4">
          <div className="bg-[#EFECE4] px-4 py-2 rounded-lg border border-[#E2DDD3] flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider text-[#B91C1C]">
              Latest Dispatches
            </span>
          </div>

          <div className="flex-1 flex flex-col space-y-3">
            {sideArticles.map((art) => (
              <Link
                key={art.id}
                to={`/article/${art.slug}`}
                className="group bg-[#FFFFFF] border border-[#E2DDD3] hover:border-[#B91C1C]/60 rounded-xl p-4 transition flex gap-3.5 items-start"
              >
                <img
                  src={art.heroImage}
                  alt={art.title}
                  className="w-20 h-20 rounded-lg object-cover shrink-0 bg-[#EFECE4]"
                  loading="lazy"
                />
                <div className="space-y-1 min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#B91C1C] block">
                    {art.category} • {art.region}
                  </span>
                  <h3 className="text-sm font-bold text-[#111111] group-hover:text-[#B91C1C] transition-colors line-clamp-2 leading-snug">
                    {art.title}
                  </h3>
                  <span className="text-[11px] text-[#525252] block">
                    {art.readTime || '4 min read'}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
