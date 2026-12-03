import { mkdir, rename, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import YAML from 'yaml';
import { fromRoot, readJson, writeJsonAtomic } from './lib/storage.mjs';
import { slugify } from './lib/text.mjs';

function cleanBody(body) {
  return String(body || '')
    .replace(/^\s*>\s*Fictional news[\s\S]*?\n\n/, '')
    .replace(/<\s*\/?\s*[a-z][^>]*>/gi, '')
    .trim();
}

export async function publish(article, assignment, review, media = null) {
  const universe = await readJson(fromRoot('config', 'universe.json'));
  const statePath = fromRoot('data', 'state.json');
  const state = await readJson(statePath, { publishedEventIds: [] });
  if (state.publishedEventIds?.includes(assignment.eventId)) {
    console.log(`Already published ${assignment.eventId}`);
    return null;
  }
  const publishedAt = new Date().toISOString();
  const date = publishedAt.slice(0, 10);
  const [year, month] = date.split('-');
  const slug = slugify(article.title);
  const id = `${universe.id}-${date.replace(/-/g, '')}-${assignment.eventId.replace(/^evt-/, '')}`;
  const sources = (assignment.event.sources || [])
    .filter((source) => source.publisher && /^https?:\/\//.test(source.url || ''))
    .map((source) => ({ publisher: source.publisher, url: source.url }));
  if (!sources.length) throw new Error('Refusing to publish without an http(s) source reference.');

  const frontmatter = {
    id,
    title: article.title,
    subtitle: article.subtitle,
    excerpt: article.excerpt,
    date: publishedAt,
    category: article.category,
    tags: article.tags.map((tag) => slugify(tag)),
    universe: universe.id,
    fiction: true,
    aiGenerated: true,
    editorialVersion: 1,
    eventId: assignment.eventId,
    divergence: String(assignment.divergence || 'human-scale-outcome').replace(/_/g, '-'),
    author: 'Elsewhere Editorial Desk',
    fictionalEntities: article.fictionalEntities,
    sources,
  };
  if (media?.image) frontmatter.image = media.image;
  if (media?.audio) frontmatter.audio = media.audio;
  if (media?.video) frontmatter.video = media.video;

  const body = [
    '> Fictional news from a parallel universe.',
    '',
    cleanBody(article.body),
    '',
    '---',
    '',
    'Inspired by developments in our reality.',
    'See the source references for the actual events.',
    '',
  ].join('\n');

  const document = `---\n${YAML.stringify(frontmatter)}---\n\n${body}`;
  const target = fromRoot('content', 'news', year, month, `${slug}.md`);
  await mkdir(dirname(target), { recursive: true });
  const temp = `${target}.${process.pid}.tmp`;
  await writeFile(temp, document, 'utf8');
  await rename(temp, target);

  state.publishedEventIds = [...(state.publishedEventIds || []), assignment.eventId];
  state.lastPublishedAt = publishedAt;
  await writeJsonAtomic(statePath, state);
  const editionPath = fromRoot('data', 'editions', `${date}.json`);
  const edition = await readJson(editionPath, { date, articles: [] });
  edition.articles.push({
    id,
    eventId: assignment.eventId,
    title: article.title,
    path: target,
    score: review.scores || null,
  });
  await writeJsonAtomic(editionPath, edition);
  if (article.fictionalEntities?.length) {
    universe.canon = universe.canon || [];
    universe.canon.push({
      date,
      articleId: id,
      entities: article.fictionalEntities,
      institutions: [],
    });
    await writeJsonAtomic(fromRoot('config', 'universe.json'), universe);
  }
  return { path: target, id, slug, date };
}
