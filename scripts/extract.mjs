import { createHash } from 'node:crypto';
import { askTanit } from './lib/tanit.mjs';
import { extractAuthorized } from './lib/feeds.mjs';
import { fromRoot, writeJsonAtomic } from './lib/storage.mjs';
import { looksSensitive } from './lib/text.mjs';

function eventId(urls) {
  const key = urls.slice().sort().join('\n');
  return `evt-${createHash('sha256').update(key).digest('hex').slice(0, 10)}`;
}

export async function research(candidates, { limit = 4 } = {}) {
  const pool = candidates.slice(0, Math.max(limit, 1));
  const events = [];
  for (const candidate of pool) {
    let extracted = { text: candidate.snippet || '', quality: candidate.snippet ? 'feed' : 'title' };
    if (candidate.mode === 'extract' && !candidate.snippet) {
      try {
        extracted = await extractAuthorized(candidate);
      } catch (error) {
        console.warn(`extract ${candidate.url}: ${error.message}`);
        extracted = { text: '', quality: 'error' };
      }
    }
    const sources = [
      {
        publisher: candidate.publisher,
        url: candidate.url,
        publishedAt: candidate.publishedAt,
      },
      ...(candidate.also || []).slice(0, 3),
    ];
    const base = {
      id: eventId(sources.map((source) => source.url).filter(Boolean)),
      category: candidate.category || 'world',
      eventDate: (candidate.publishedAt || new Date().toISOString()).slice(0, 10),
      title: candidate.title,
      entities: [],
      topics: [candidate.category].filter(Boolean),
      facts: candidate.title ? [candidate.title] : [],
      sources,
      confidence: extracted.text ? 'medium' : 'low',
      status: 'researched',
      sensitive: looksSensitive(`${candidate.title} ${extracted.text}`),
      extractionQuality: extracted.quality,
    };
    if (extracted.text) {
      try {
        const card = await askTanit('extract', 'Extract the event card.', {
          title: candidate.title,
          publisher: candidate.publisher,
          category: candidate.category,
          snippet: extracted.text,
        });
        base.title = card.title || base.title;
        base.entities = Array.isArray(card.entities) ? card.entities.slice(0, 8) : [];
        base.topics = Array.isArray(card.topics) ? card.topics.slice(0, 6) : base.topics;
        base.facts = Array.isArray(card.facts) && card.facts.length
          ? card.facts.slice(0, 8).map((fact) => String(fact))
          : base.facts;
        base.confidence = ['low', 'medium', 'high'].includes(card.confidence) ? card.confidence : base.confidence;
        base.sensitive = Boolean(card.sensitive) || base.sensitive;
      } catch (error) {
        console.warn(`fact extract ${base.id}: ${error.message}`);
      }
    }
    events.push(base);
    await writeJsonAtomic(fromRoot('data', 'events', `${base.id}.json`), {
      ...base,
      privateSnippet: extracted.text || null,
    });
  }
  return events;
}
