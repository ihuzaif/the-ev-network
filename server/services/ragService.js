import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { db } from '../db.js';
import { listBriefs, getBriefByDate } from './briefService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const STOP_WORDS = new Set([
  'the', 'is', 'at', 'which', 'on', 'a', 'an', 'and', 'or', 'of', 'to', 'in',
  'for', 'with', 'as', 'by', 'from', 'that', 'this', 'what', 'how', 'why',
  'when', 'where', 'who', 'are', 'was', 'were', 'be', 'been', 'it', 'its',
  'can', 'do', 'does', 'did', 'about', 'into', 'than', 'then', 'vs'
]);

function tokenize(text) {
  return (text || '')
    .toLowerCase()
    .replace(/[^a-z0-9.+-]+/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOP_WORDS.has(t));
}

function buildChunks() {
  const chunks = [];
  const briefs = listBriefs();

  for (const meta of briefs) {
    const full = getBriefByDate(meta.date);
    if (!full) continue;

    if (full.marketPulse?.length > 0) {
      chunks.push({
        id: `brief-${meta.date}-pulse`,
        sourceType: 'daily-brief',
        date: meta.date,
        title: full.headline,
        section: 'Market Pulse Summary',
        url: `/briefs/${meta.date}`,
        text: full.marketPulse.join('\n')
      });
    }

    const sections = full.body.split(/\n(?=## )/);
    sections.forEach((sec, idx) => {
      const trimmed = sec.trim();
      if (!trimmed) return;
      const headingMatch = trimmed.match(/^##\s+(.+)\n([\s\S]*)$/);
      const sectionTitle = headingMatch ? headingMatch[1].trim() : 'Overview';
      const content = headingMatch ? headingMatch[2].trim() : trimmed;
      if (content.length < 40) return;

      chunks.push({
        id: `brief-${meta.date}-sec-${idx}`,
        sourceType: 'daily-brief',
        date: meta.date,
        title: full.headline,
        section: sectionTitle,
        url: `/briefs/${meta.date}`,
        text: content.slice(0, 1800)
      });
    });
  }

  const articles = db.getArticles({ status: 'published' });
  for (const art of articles) {
    const date = (art.publishedAt || '').split('T')[0] || '2026-12-25';
    const combined = [
      art.title,
      art.summary,
      ...(art.takeaways || []),
      ...(art.specs || []).map((s) => `${s.label}: ${s.value}`),
      art.content || ''
    ].join('\n');

    chunks.push({
      id: `article-${art.id}`,
      sourceType: 'article',
      date,
      title: art.title,
      section: `${art.category} • ${art.region}`,
      url: `/article/${art.slug}`,
      text: combined.slice(0, 1800)
    });
  }

  return chunks;
}

/**
 * Retrieve top-K grounded chunks from daily briefs and published articles.
 */
export function retrieveGroundedContext(query, topK = 6) {
  const chunks = buildChunks();
  const queryTokens = tokenize(query);
  const queryLower = (query || '').toLowerCase();

  if (queryTokens.length === 0) {
    return chunks.slice(0, topK);
  }

  const scored = chunks.map((chunk) => {
    const haystack = `${chunk.title} ${chunk.section} ${chunk.text}`.toLowerCase();
    let score = 0;

    for (const token of queryTokens) {
      if (haystack.includes(token)) {
        score += 2;
        if (chunk.title.toLowerCase().includes(token)) score += 1.5;
        if (chunk.section.toLowerCase().includes(token)) score += 1;
      }
    }

    if (queryLower.length > 6 && haystack.includes(queryLower)) {
      score += 5;
    }

    if (chunk.section === 'Market Pulse Summary') {
      score += 0.75;
    }

    return { chunk, score };
  });

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return b.chunk.date.localeCompare(a.chunk.date);
  });

  const relevant = scored.filter((s) => s.score > 0).slice(0, topK).map((s) => s.chunk);
  return relevant.length > 0 ? relevant : chunks.slice(0, Math.min(4, chunks.length));
}

export function getArchiveStats() {
  const chunks = buildChunks();
  return {
    totalChunks: chunks.length,
    briefsCount: listBriefs().length
  };
}
