import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, CheckCircle } from 'lucide-react';

export default function NewsletterBanner() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email || !email.includes('@')) return;

    setLoading(true);
    try {
      const res = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      if (data.success) {
        setSubscribed(true);
        setEmail('');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-8 py-6">
      <div className="rounded-2xl bg-[#FFFFFF] border border-[#E2DDD3] p-6 sm:p-8 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 space-y-2">
          <span className="text-[11px] font-black uppercase tracking-widest text-[#B91C1C]">
            The EV Network Dispatch
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-[#111111] tracking-tight">
            Get the Daily EV &amp; BESS Briefing in Your Inbox.
          </h2>
          <p className="text-sm text-[#525252]">
            Battery cell pricing, India &amp; global policy shifts, and charging unit economics.{' '}
            <Link to="/digest" className="text-[#B91C1C] font-semibold hover:underline">
              Customize your topics →
            </Link>
          </p>
        </div>

        <div className="lg:col-span-5">
          {subscribed ? (
            <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl p-4">
              <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>Subscribed! You can customize topics anytime on Morning Digest.</span>
            </div>
          ) : (
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="flex-1 bg-[#F7F4EE] border border-[#E2DDD3] rounded-xl px-4 py-2.5 text-sm text-[#111111] placeholder-[#777777] focus:outline-none focus:border-[#B91C1C]"
              />
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 bg-[#B91C1C] hover:bg-[#991B1B] text-white font-bold text-xs px-5 py-2.5 rounded-xl transition shrink-0"
              >
                <Mail className="w-4 h-4" />
                <span>{loading ? 'Saving...' : 'Subscribe'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
