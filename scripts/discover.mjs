import { pathToFileURL } from 'node:url';
import { fromRoot, readJson, writeJsonAtomic } from './lib/storage.mjs';
import { discoverGdelt, discoverRss } from './lib/feeds.mjs';
import { jaccard } from './lib/text.mjs';

export async function discover({ perSource = 8 } = {}) {
  const sources = await readJson(fromRoot('config', 'sources.json'), []);
  const batches = [];
  for (const source of sources) {
    if (!source.enabled || source.mode === 'disabled') continue;
    try {
      if (source.type === 'rss') {
        batches.push(await discoverRss(source, perSource));
      } else if (source.type === 'api' && source.id === 'gdelt') {
        batches.push(await discoverGdelt(source));
      } else {
        console.warn(`Skipping ${source.id}: no adapter for type ${source.type}.`);
      }
    } catch (error) {
      console.warn(`${source.id}: ${error.message}`);
    }
  }
  const flat = batches.flat().filter((item) => item.title && item.url);
  const unique = [];
  for (const item of flat) {
    const twin = unique.find((existing) => existing.url === item.url
      || jaccard(existing.title, item.title) >= 0.72);
    if (twin) {
      twin.also = twin.also || [];
      twin.also.push({ publisher: item.publisher, url: item.url });
      continue;
    }
    unique.push(item);
  }
  await writeJsonAtomic(fromRoot('data', 'candidates', 'latest.json'), {
    discoveredAt: new Date().toISOString(),
    count: unique.length,
    items: unique,
  });
  return unique;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const items = await discover();
  console.log(`Discovered ${items.length} candidates.`);
  for (const item of items.slice(0, 12)) {
    console.log(`- [${item.category}] ${item.title}`);
  }
}
