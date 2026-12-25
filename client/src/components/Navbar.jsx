import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Mail, ShieldCheck, Globe, Menu, X, Sparkles } from 'lucide-react';

export default function Navbar({ activeRegion, onRegionChange, onOpenSearch, onOpenNewsletter }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const categories = [
    { name: "All Stories", path: "/" },
    { name: "Daily Briefs", path: "/briefs" },
    { name: "Ask EV AI", path: "/ask" },
    { name: "Morning Digest", path: "/digest" },
    { name: "Cars & SUVs", path: "/category/cars" },
    { name: "Charging & Infra", path: "/category/charging" },
    { name: "Battery Tech", path: "/category/batteries" },
    { name: "India EV", path: "/region/india" }
  ];

  return (
    <header className="w-full bg-[#F7F4EE] border-b border-[#E2DDD3] sticky top-0 z-40">
      {/* Top Utility Bar */}
      <div className="bg-[#EFECE4] text-[#4A4A4A] text-xs py-1.5 px-4 sm:px-8 flex justify-between items-center border-b border-[#E2DDD3]">
        <span className="font-medium hidden sm:inline text-[#111111]">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' })}
        </span>

        <div className="flex items-center space-x-4 ml-auto">
          <div className="flex items-center bg-[#FFFFFF] px-2 py-0.5 rounded-lg border border-[#E2DDD3] text-[11px]">
            <Globe className="w-3 h-3 mr-1.5 text-[#525252]" />
            {['All', 'India', 'Global'].map((reg) => (
              <button
                key={reg}
                onClick={() => onRegionChange(reg)}
                className={`px-2 py-0.5 rounded transition ${
                  activeRegion === reg ? 'bg-[#B91C1C] text-white font-bold' : 'text-[#525252] hover:text-[#111111]'
                }`}
              >
                {reg}
              </button>
            ))}
          </div>

          <Link
            to="/owner"
            className="flex items-center space-x-1 text-xs text-[#111111] hover:text-[#B91C1C] font-semibold px-2 py-0.5 rounded border border-[#E2DDD3] bg-[#FFFFFF] transition"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#B91C1C]" />
            <span>Owner</span>
          </Link>
        </div>
      </div>

      {/* Main Branding Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3.5 flex justify-between items-center">
        <Link to="/" className="flex items-center space-x-3 group">
          <div className="flex flex-col">
            <span className="text-2xl sm:text-3xl font-black tracking-tight text-[#111111] leading-none">
              THE EV <span className="text-[#B91C1C]">NETWORK</span>
            </span>
            <span className="text-[10px] uppercase tracking-widest text-[#525252] font-semibold mt-1">
              Electric Mobility • Batteries • Infrastructure
            </span>
          </div>
        </Link>

        {/* Right CTA Actions */}
        <div className="flex items-center space-x-2.5">
          <button
            onClick={onOpenSearch}
            className="p-2 rounded-lg text-[#111111] hover:bg-[#EFECE4] transition border border-[#E2DDD3] bg-[#FFFFFF]"
            title="Search News"
          >
            <Search className="w-4 h-4" />
          </button>

          <Link
            to="/ask"
            className="hidden sm:flex items-center space-x-1.5 bg-[#FFFFFF] border border-[#E2DDD3] text-[#111111] hover:border-[#B91C1C] hover:text-[#B91C1C] px-3.5 py-2 rounded-lg font-bold text-xs transition"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#B91C1C]" />
            <span>Ask EV AI</span>
          </Link>

          <button
            onClick={onOpenNewsletter}
            className="hidden sm:flex items-center space-x-1.5 bg-[#B91C1C] hover:bg-[#991B1B] text-white px-4 py-2 rounded-lg font-bold text-xs tracking-wide transition"
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Subscribe</span>
          </button>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-md text-[#111111] hover:bg-[#EFECE4]"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Category Navigation Bar */}
      <nav className="border-t border-[#E2DDD3] bg-[#FFFFFF] hidden md:block">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <ul className="flex items-center space-x-1 sm:space-x-2 py-2 overflow-x-auto text-xs font-bold uppercase tracking-wider text-[#2B2B2B]">
            {categories.map((cat, idx) => (
              <li key={idx}>
                <Link
                  to={cat.path}
                  className="px-3 py-1.5 rounded-md hover:text-[#B91C1C] hover:bg-[#F7F4EE] transition block whitespace-nowrap"
                >
                  {cat.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#FFFFFF] border-t border-[#E2DDD3] px-4 py-4 space-y-2">
          {categories.map((cat, idx) => (
            <Link
              key={idx}
              to={cat.path}
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded text-sm font-bold text-[#111111] hover:bg-[#F7F4EE] hover:text-[#B91C1C]"
            >
              {cat.name}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
