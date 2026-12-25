import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BRIEFS_DIR = path.resolve(__dirname, '..', '..', 'daily-briefs');

/**
 * Parse simple YAML frontmatter (key: value and list items) from a markdown brief.
 */
function parseFrontmatter(raw) {
  const normalized = raw.replace(/\r\n/g, '\n');
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) {
    return { meta: {}, body: normalized.trim() };
  }

  const yamlBlock = match[1];
  const body = match[2].trim();
  const meta = {};
  let currentKey = null;

  for (const line of yamlBlock.split('\n')) {
    const listMatch = line.match(/^\s*-\s+(.*)$/);
    if (listMatch && currentKey) {
      if (!Array.isArray(meta[currentKey])) meta[currentKey] = [];
      meta[currentKey].push(listMatch[1].trim().replace(/^["']|["']$/g, ''));
      continue;
    }

    const kvMatch = line.match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
    if (kvMatch) {
      currentKey = kvMatch[1];
      const val = kvMatch[2].trim().replace(/^["']|["']$/g, '');
      meta[currentKey] = val === '' ? [] : val;
    }
  }

  return { meta, body };
}

/**
 * Extract Market Pulse Summary bullets from the markdown body.
 */
function extractMarketPulse(body) {
  const lines = body.split('\n');
  const bullets = [];
  let inPulse = false;

  for (const line of lines) {
    if (/^>\s*\[!note\]\s*Market Pulse Summary/i.test(line)) {
      inPulse = true;
      continue;
    }
    if (inPulse) {
      if (!line.startsWith('>')) break;
      const cleaned = line.replace(/^>\s*/, '').trim();
      if (cleaned.startsWith('- ')) {
        bullets.push(cleaned.slice(2).trim());
      }
    }
  }

  return bullets;
}

/**
 * List all daily briefs sorted newest-first.
 */
export function listBriefs() {
  if (!fs.existsSync(BRIEFS_DIR)) return [];

  const files = fs
    .readdirSync(BRIEFS_DIR)
    .filter((f) => /^\d{4}-\d{2}-\d{2}\.md$/.test(f))
    .sort()
    .reverse();

  return files.map((file) => {
    const date = file.replace(/\.md$/, '');
    const raw = fs.readFileSync(path.join(BRIEFS_DIR, file), 'utf-8');
    const { meta, body } = parseFrontmatter(raw);
    const aliases = Array.isArray(meta.aliases) ? meta.aliases : [];
    const headline = aliases.find((a) => !a.startsWith('EV Daily Brief')) || meta.title || `EV Daily Brief — ${date}`;
    const marketPulse = extractMarketPulse(body);

    return {
      date,
      title: meta.title || `EV Content report - ${date}`,
      headline,
      tags: Array.isArray(meta.tags) ? meta.tags : [],
      marketPulse,
      bulletCount: marketPulse.length,
    };
  });
}

/**
 * Get full daily brief by YYYY-MM-DD date.
 */
export function getBriefByDate(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const filePath = path.join(BRIEFS_DIR, `${date}.md`);
  if (!fs.existsSync(filePath)) return null;

  const raw = fs.readFileSync(filePath, 'utf-8');
  const { meta, body } = parseFrontmatter(raw);
  const aliases = Array.isArray(meta.aliases) ? meta.aliases : [];
  const headline = aliases.find((a) => !a.startsWith('EV Daily Brief')) || meta.title || `EV Daily Brief — ${date}`;

  return {
    date,
    title: meta.title || `EV Content report - ${date}`,
    headline,
    tags: Array.isArray(meta.tags) ? meta.tags : [],
    marketPulse: extractMarketPulse(body),
    body,
  };
}
