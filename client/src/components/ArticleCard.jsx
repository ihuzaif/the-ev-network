import React from 'react';
import { Link } from 'react-router-dom';
import { Clock } from 'lucide-react';

export default function ArticleCard({ article }) {
  if (!article) return null;

  return (
    <article className="group bg-[#FFFFFF] rounded-xl border border-[#E2DDD3] hover:border-[#B91C1C]/60 hover:shadow-md transition-all flex flex-col overflow-hidden">
      <Link to={`/article/${article.slug}`} className="relative h-48 overflow-hidden bg-[#EFECE4] block">
        <img
          src={article.heroImage}
          alt={article.title}
          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute top-3 left-3 flex items-center space-x-1.5">
          <span className="bg-[#B91C1C] text-white text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded">
            {article.category}
          </span>
          <span className="bg-[#FFFFFF]/90 text-[#111111] text-[10px] font-bold px-2 py-0.5 rounded border border-[#E2DDD3]">
            {article.region}
          </span>
        </div>
      </Link>

      <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
        <div className="space-y-1.5">
          <Link to={`/article/${article.slug}`}>
            <h3 className="text-base sm:text-lg font-extrabold text-[#B91C1C] group-hover:text-[#991B1B] transition-colors line-clamp-2 leading-snug">
              {article.title}
            </h3>
          </Link>
          <p className="text-xs text-[#333333] line-clamp-2 leading-relaxed">
            {article.summary}
          </p>
        </div>

        <div className="pt-3 border-t border-[#EFECE4] flex items-center justify-between text-[11px] text-[#525252] font-medium">
          <span className="text-[#111111] font-semibold">{article.author}</span>
          <span className="flex items-center">
            <Clock className="w-3 h-3 mr-1" />
            {article.readTime || '5 min'}
          </span>
        </div>
      </div>
    </article>
  );
}
