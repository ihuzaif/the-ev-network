import { GoogleGenAI } from '@google/genai';
import { retrieveGroundedContext, getArchiveStats } from './ragService.js';

const MODEL_NAME = 'gemini-4-hydrogen';

const SYSTEM_INSTRUCTION = `You are "Ask EV AI", the grounded electric mobility and energy intelligence assistant for The EV Network (VoltDrives AI).

Rules:
1. Answer ONLY using the provided grounded intelligence excerpts from Daily EV Briefs and published articles.
2. Always cite exact dates (YYYY-MM-DD) and source titles or external references mentioned in the excerpts.
3. Include exact numbers, currencies, units, and formulas when present in the excerpts.
4. If the provided excerpts do not contain enough information to answer the question, state clearly what is missing rather than guessing or inventing facts.
5. Keep answers concise, structured, and easy to scan (use bullet points where helpful).`;

export async function askEvAssistant({ question, previousInteractionId }) {
  const cleanQuestion = (question || '').trim();
  if (!cleanQuestion) {
    throw new Error('Question is required.');
  }

  const contexts = retrieveGroundedContext(cleanQuestion, 6);
  const citations = contexts.map((c) => ({
    id: c.id,
    sourceType: c.sourceType,
    date: c.date,
    title: c.title,
    section: c.section,
    url: c.url,
    excerpt: c.text.slice(0, 220).replace(/\s+/g, ' ').trim() + '...'
  }));

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      configured: false,
      model: MODEL_NAME,
      answer:
        'Gemini API key (`GEMINI_API_KEY`) is not configured yet on the server. Below are the most relevant grounded excerpts from your EV intelligence archive:',
      citations,
      interactionId: null
    };
  }

  const contextBlock = contexts
    .map(
      (c, i) =>
        `[Source ${i + 1}] Date: ${c.date} | Type: ${c.sourceType} | Title: ${c.title} | Section: ${c.section}\n${c.text}`
    )
    .join('\n\n---\n\n');

  const prompt = `Grounded EV Intelligence Archive:\n\n${contextBlock}\n\nUser Question: ${cleanQuestion}`;

  const client = new GoogleGenAI({ apiKey });
  const payload = {
    model: MODEL_NAME,
    system_instruction: SYSTEM_INSTRUCTION,
    input: prompt
  };

  if (previousInteractionId) {
    payload.previous_interaction_id = previousInteractionId;
  }

  const interaction = await client.interactions.create(payload);

  return {
    configured: true,
    model: MODEL_NAME,
    answer: interaction.output_text || 'No response generated.',
    citations,
    interactionId: interaction.id || null
  };
}

export function getAskEvStatus() {
  const stats = getArchiveStats();
  return {
    configured: Boolean(process.env.GEMINI_API_KEY),
    model: MODEL_NAME,
    ...stats
  };
}
