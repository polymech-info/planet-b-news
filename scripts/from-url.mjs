import { createHash } from 'node:crypto';
import { parseArgs } from 'node:util';
import { pathToFileURL } from 'node:url';
import { extractAuthorized } from './lib/feeds.mjs';
import { askTanit } from './lib/tanit.mjs';
import { finishAssignment, withLock } from './lib/pipeline.mjs';
import { fromRoot, readJson, writeJsonAtomic } from './lib/storage.mjs';
import { looksSensitive, scrubCrimeAngle } from './lib/text.mjs';

const { values } = parseArgs({
  options: {
    url: { type: 'string' },
    angle: { type: 'string', default: '' },
    format: { type: 'string', default: 'standard' },
    category: { type: 'string', default: 'world' },
    media: { type: 'boolean', default: false },
  },
});

const LIMITS = [
  'Do not name real office-holders in the fictional account.',
  'Do not depict any real person as arrested, charged, tried, or jailed.',
  'Do not quote real people. Invent a clerk, a grocer, or a meeting secretary if someone must speak.',
  'Treat the inspiring conflict with dignity. Show the divergence through ordinary goods, timetables, and meetings.',
];

function eventId(url) {
  return `evt-${createHash('sha256').update(url).digest('hex').slice(0, 10)}`;
}

async function eventFromUrl(url, category) {
  const page = new URL(url);
  if (page.protocol !== 'http:' && page.protocol !== 'https:') {
    throw new Error('Only http(s) URLs are accepted.');
  }
  console.log(`Reading ${url}`);
  const extracted = await extractAuthorized({ mode: 'extract', url, snippet: '' });
  if (!extracted.text) {
    throw new Error(`Could not read that page (${extracted.quality}). Use a public article Elsewhere is allowed to fetch.`);
  }
  const publisher = page.hostname.replace(/^www\./, '');
  const card = await askTanit('extract', 'Extract the event card. Do not copy sentences from the snippet.', {
    title: extracted.title || publisher,
    publisher,
    category,
    snippet: extracted.text,
  });
  const title = String(card.title || extracted.title || 'Reported event').trim();
  const event = {
    id: eventId(url),
    category,
    eventDate: new Date().toISOString().slice(0, 10),
    title,
    entities: Array.isArray(card.entities) ? card.entities.map(String).slice(0, 8) : [],
    topics: Array.isArray(card.topics) ? card.topics.map(String).slice(0, 6) : [category],
    facts: Array.isArray(card.facts) && card.facts.length
      ? card.facts.map(String).slice(0, 8)
      : [title],
    sources: [{ publisher, url, publishedAt: null }],
    confidence: 'medium',
    status: 'researched',
    sensitive: Boolean(card.sensitive) || looksSensitive(`${title}\n${extracted.text}`),
    extractionQuality: extracted.quality,
  };
  await writeJsonAtomic(fromRoot('data', 'events', `${event.id}.json`), {
    ...event,
    privateSnippet: extracted.text,
  });
  if (event.sensitive) {
    console.warn('This source describes suffering or violence. The dispatch will stay off the crime page and off real office-holders.');
  }
  return event;
}

async function main() {
  if (!values.url) {
    console.error('Usage: node scripts/from-url.mjs --url https://example.com/article [--angle "..."] [--format standard] [--category world] [--media]');
    process.exitCode = 1;
    return;
  }
  const scrubbed = scrubCrimeAngle(values.angle);
  if (scrubbed.dropped) {
    console.warn('Dropped the request for a fictional arrest or jail sentence. Elsewhere does not publish criminal allegations about real people.');
  }
  const editorial = await readJson(fromRoot('config', 'editorial.json'));
  const format = editorial.formats[values.format] ? values.format : 'standard';
  const bounds = editorial.formats[format];
  await withLock(async () => {
    const event = await eventFromUrl(values.url, values.category || 'world');
    const angle = scrubbed.angle
      || 'The reported military option is set aside. Ordinary goods start to move, and a standing civic meeting keeps a calendar.';
    const result = await finishAssignment({
      eventId: event.id,
      event,
      selected: true,
      angle,
      divergence: 'unexpected_cooperation',
      tone: 'warm, concrete, unsentimental',
      format,
      wordCount: Math.round((bounds.min + bounds.max) / 2),
      score: editorial.threshold,
      risk: event.sensitive ? 'sensitive' : 'low',
      constraints: LIMITS,
    }, { media: values.media });
    if (!result) throw new Error('Nothing was published.');
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}
