import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import MarketTicker from './components/MarketTicker';
import Footer from './components/Footer';
import SearchModal from './components/SearchModal';
import NewsletterBanner from './components/NewsletterBanner';
import HomePage from './pages/HomePage';
import ArticlePage from './pages/ArticlePage';
import CategoryPage from './pages/CategoryPage';
import BriefsPage from './pages/BriefsPage';
import AskEvPage from './pages/AskEvPage';
import DigestPage from './pages/DigestPage';
import OwnerDashboard from './pages/OwnerPortal/OwnerDashboard';

function MainLayout() {
  const location = useLocation();
  const [activeRegion, setActiveRegion] = useState('All');
  const [searchOpen, setSearchOpen] = useState(false);
  const [newsletterModalOpen, setNewsletterModalOpen] = useState(false);

  const isOwnerRoute = location.pathname.startsWith('/owner');

  if (isOwnerRoute) {
    return <OwnerDashboard />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F4EE] text-[#111111] selection:bg-[#B91C1C] selection:text-white">
      {/* Live Market Ticker */}
      <MarketTicker />

      {/* Main Header & Navbar */}
      <Navbar 
        activeRegion={activeRegion}
        onRegionChange={setActiveRegion}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenNewsletter={() => setNewsletterModalOpen(true)}
      />

      {/* Main Public Content Body */}
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage activeRegion={activeRegion} onOpenNewsletter={() => setNewsletterModalOpen(true)} />} />
          <Route path="/briefs" element={<BriefsPage />} />
          <Route path="/briefs/:date" element={<BriefsPage />} />
          <Route path="/ask" element={<AskEvPage />} />
          <Route path="/digest" element={<DigestPage />} />
          <Route path="/article/:slug" element={<ArticlePage />} />
          <Route path="/category/:cat" element={<CategoryPage />} />
          <Route path="/region/:reg" element={<CategoryPage />} />
        </Routes>
      </main>

      {/* Global Interactive Search Modal */}
      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />

      {/* Rich Footer */}
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <MainLayout />
    </BrowserRouter>
  );
}
