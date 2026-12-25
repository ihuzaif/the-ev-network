import React from 'react';
import { Link } from 'react-router-dom';
import { Rss, Map, ShieldCheck, ArrowUpRight } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="w-full bg-[#EFECE4] border-t border-[#E2DDD3] text-[#4A4A4A] text-sm mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b border-[#DED8CC]">
          <div className="md:col-span-1 space-y-3">
            <Link to="/" className="text-xl font-black tracking-tight text-[#111111] block">
              THE EV <span className="text-[#B91C1C]">NETWORK</span>
            </Link>
            <p className="text-xs text-[#525252] leading-relaxed">
              Independent electric mobility, battery chemistry, semiconductor, and charging infrastructure intelligence across India and global markets.
            </p>
          </div>

          <div className="space-y-2.5">
            <h4 className="text-xs font-black uppercase tracking-wider text-[#111111]">Coverage</h4>
            <ul className="space-y-1.5 text-xs">
              <li><Link to="/briefs" className="hover:text-[#B91C1C] transition">Daily EV Briefs</Link></li>
              <li><Link to="/ask" className="hover:text-[#B91C1C] transition">Ask EV AI</Link></li>
              <li><Link to="/digest" className="hover:text-[#B91C1C] transition">Morning Digest</Link></li>
              <li><Link to="/category/batteries" className="hover:text-[#B91C1C] transition">Batteries &amp; BESS</Link></li>
              <li><Link to="/region/india" className="text-[#B91C1C] font-semibold hover:underline">India EV</Link></li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h4 className="text-xs font-black uppercase tracking-wider text-[#111111]">Feeds</h4>
            <ul className="space-y-1.5 text-xs">
              <li>
                <a href="/feed.xml" target="_blank" rel="noreferrer" className="flex items-center hover:text-[#B91C1C] transition">
                  <Rss className="w-3.5 h-3.5 mr-1.5 text-[#B91C1C]" />
                  <span>RSS 2.0 Feed</span>
                  <ArrowUpRight className="w-3 h-3 ml-1" />
                </a>
              </li>
              <li>
                <a href="/sitemap.xml" target="_blank" rel="noreferrer" className="flex items-center hover:text-[#B91C1C] transition">
                  <Map className="w-3.5 h-3.5 mr-1.5 text-[#111111]" />
                  <span>XML Sitemap</span>
                  <ArrowUpRight className="w-3 h-3 ml-1" />
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h4 className="text-xs font-black uppercase tracking-wider text-[#111111]">Editorial</h4>
            <ul className="space-y-1.5 text-xs">
              <li>
                <Link to="/owner" className="flex items-center text-[#111111] hover:text-[#B91C1C] font-semibold transition">
                  <ShieldCheck className="w-3.5 h-3.5 mr-1.5 text-[#B91C1C]" />
                  <span>Owner Portal</span>
                </Link>
              </li>
              <li>
                <a href="https://instagram.com/the.ev.network" target="_blank" rel="noreferrer" className="hover:text-[#B91C1C] transition">
                  @the.ev.network
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row justify-between items-center text-xs text-[#525252]">
          <span>© {new Date().getFullYear()} The EV Network (VoltDrives AI)</span>
          <span>Off-White Editorial Edition</span>
        </div>
      </div>
    </footer>
  );
}
