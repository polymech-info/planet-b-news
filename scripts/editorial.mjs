import { askTanit } from './lib/tanit.mjs';
import { fromRoot, readJson } from './lib/storage.mjs';

const DIVERGENCES = new Set([
  'better_decision',
  'reversed_incentive',
  'social_invention',
  'technological_redirection',
  'unexpected_cooperation',
  'gentle_absurdity',
  'long_term_thinking',
  'human_scale_outcome',
  'no_divergence',
]);

export async function selectStories(events, { limit = 1, format = '' } = {}) {
  const editorial = await readJson(fromRoot('config', 'editorial.json'));
  const universe = await readJson(fromRoot('config', 'universe.json'));
  const usable = events.filter((event) => !event.sensitive);
  if (!usable.length) return [];
  const chosen = [];
  const pool = usable.slice(0, 8);
  const result = await askTanit('select', 'Choose one assignment or decline.', {
    threshold: editorial.threshold,
    formatHint: format || editorial.defaultFormat,
    wordCountHint: format && editorial.formats[format]
      ? editorial.formats[format].min
      : editorial.formats.standard.min,
    universe: {
      name: universe.name,
      principles: universe.principles,
      institutions: universe.institutions,
    },
    events: pool.map((event) => ({
      id: event.id,
      category: event.category,
      title: event.title,
      facts: event.facts,
      topics: event.topics,
      entities: event.entities,
      sensitive: event.sensitive,
    })),
  });
  if (!result.selected || !result.eventId) {
    console.warn(`Editorial declined the pool (score ${result.score ?? 'n/a'}). Using the first eligible event.`);
    result.selected = true;
    result.eventId = pool[0].id;
    result.angle = result.angle || `A human-scale consequence of: ${pool[0].title}`;
    result.divergence = 'human_scale_outcome';
    result.score = result.score || editorial.threshold;
  }
  const event = pool.find((item) => item.id === result.eventId) || pool[0];
  const requestedFormat = format || result.format || editorial.defaultFormat;
  const bounds = editorial.formats[requestedFormat] || editorial.formats.standard;
  const wordCount = Number(result.wordCount) || bounds.min;
  chosen.push({
    eventId: event.id,
    event,
    selected: true,
    angle: String(result.angle || 'A quieter outcome'),
    divergence: DIVERGENCES.has(result.divergence) ? result.divergence : 'human_scale_outcome',
    tone: String(result.tone || 'warm, understated'),
    format: requestedFormat,
    wordCount: Math.min(Math.max(wordCount, bounds.min), bounds.max),
    score: Number(result.score) || 0,
    risk: String(result.risk || 'low'),
  });
  return chosen.slice(0, limit);
}
