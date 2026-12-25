import { listBriefs, getBriefByDate } from './briefService.js';
import { db } from '../db.js';

export const DIGEST_TOPICS = [
  { id: 'india-ev', label: 'India 2W/3W/4W', keywords: ['india', 'tata', 'mahindra', 'ola', 'ather', 'pm surya', 'fame', '2w', '3w', '4w'] },
  { id: 'commercial-fleets', label: 'Commercial Fleets', keywords: ['fleet', 'truck', 'bus', 'commercial', 'nhai', 'logistics', 'megawatt'] },
  { id: 'charging-bess', label: 'Charging & BESS', keywords: ['bess', 'charging', 'charger', 'solar', 'grid', 'rwa', 'tariff', 'storage', 'kwh', 'mwh', 'gwh'] },
  { id: 'semiconductors', label: 'Semiconductors', keywords: ['semiconductor', 'nvidia', 'thor', 'sic', 'silicon carbide', 'ecu', 'compute', 'chip'] },
  { id: 'global-markets', label: 'Global Markets', keywords: ['global', 'lithium', 'catl', 'lfp', 'nmc', 'tesla', 'byd', 'cny', 'spot price'] }
];

function scoreBulletForTopics(bullet, selectedLabels) {
  if (!selectedLabels || selectedLabels.length === 0) return 1;
  const lower = bullet.toLowerCase();
  let score = 0;
  for (const topic of DIGEST_TOPICS) {
    if (selectedLabels.includes(topic.label)) {
      for (const kw of topic.keywords) {
        if (lower.includes(kw)) score += 1;
      }
    }
  }
  return score;
}

export function buildPersonalizedDigest({ topics = [], cadence = 'daily', siteUrl = 'https://the-ev-network.vercel.app' } = {}) {
  const briefs = listBriefs();
  const latestMeta = briefs[0];
  const latestBrief = latestMeta ? getBriefByDate(latestMeta.date) : null;

  const selectedTopics = Array.isArray(topics) && topics.length > 0
    ? topics
    : DIGEST_TOPICS.map((t) => t.label);

  const pulseBullets = latestBrief?.marketPulse || [];
  const rankedBullets = pulseBullets
    .map((text) => ({ text, relevance: scoreBulletForTopics(text, selectedTopics) }))
    .sort((a, b) => b.relevance - a.relevance);

  const matchingArticles = db
    .getArticles({ status: 'published' })
    .filter((a) => {
      const hay = `${a.title} ${a.summary} ${a.category} ${a.region}`.toLowerCase();
      return DIGEST_TOPICS.some(
        (t) => selectedTopics.includes(t.label) && t.keywords.some((kw) => hay.includes(kw))
      );
    })
    .slice(0, 3);

  const dateStr = latestBrief?.date || new Date().toISOString().split('T')[0];
  const subject = `⚡ VoltDrives ${cadence === 'weekly' ? 'Weekly' : 'Morning'} Digest (${dateStr}): ${latestBrief?.headline || 'EV Intelligence Update'}`;

  const bulletsHtml = rankedBullets
    .map((b) => `<li style="margin-bottom:10px;line-height:1.5;">${b.text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}</li>`)
    .join('');

  const html = `
  <div style="font-family:Inter,Arial,sans-serif;background:#040711;color:#e5e7eb;padding:24px;border-radius:12px;">
    <div style="font-size:12px;color:#00aeef;font-family:monospace;text-transform:uppercase;letter-spacing:1px;">
      VoltDrives AI • ${cadence === 'weekly' ? 'Weekly Executive' : 'Morning'} Digest • ${dateStr}
    </div>
    <h1 style="color:#ffffff;font-size:22px;margin:8px 0 12px;">${latestBrief?.headline || 'Daily EV Intelligence'}</h1>
    <p style="font-size:12px;color:#9ca3af;margin-bottom:16px;">Focus areas: ${selectedTopics.join(' • ')}</p>
    <div style="background:#0b1324;border:1px solid #1e3a5f;border-radius:10px;padding:16px;margin-bottom:18px;">
      <div style="font-size:12px;color:#38bdf8;font-weight:bold;margin-bottom:8px;">MARKET PULSE SUMMARY</div>
      <ul style="padding-left:18px;margin:0;font-size:14px;">${bulletsHtml}</ul>
    </div>
    <a href="${siteUrl}/briefs/${dateStr}" style="display:inline-block;background:#00aeef;color:#000000;font-weight:bold;padding:10px 18px;border-radius:8px;text-decoration:none;font-size:13px;">
      Read Full Brief on The EV Network →
    </a>
  </div>`.trim();

  return {
    date: dateStr,
    cadence,
    topics: selectedTopics,
    subject,
    headline: latestBrief?.headline || 'Daily EV Intelligence',
    bullets: rankedBullets,
    featuredArticles: matchingArticles.map((a) => ({
      title: a.title,
      category: a.category,
      region: a.region,
      slug: a.slug
    })),
    html
  };
}

export async function sendDigestViaResend({ to, topics = [], cadence = 'daily', siteUrl }) {
  const digest = buildPersonalizedDigest({ topics, cadence, siteUrl });
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.DIGEST_FROM_EMAIL || 'VoltDrives AI <digest@theevnetwork.com>';

  if (!apiKey) {
    return {
      configured: false,
      sent: false,
      message: 'RESEND_API_KEY is not configured yet. Returning compiled digest preview.',
      digest
    };
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from,
      to: Array.isArray(to) ? to : [to],
      subject: digest.subject,
      html: digest.html
    })
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Resend API error');
  }

  return {
    configured: true,
    sent: true,
    resendId: data.id,
    digest
  };
}
