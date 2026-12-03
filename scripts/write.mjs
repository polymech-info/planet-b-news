import { fromRoot, readJson, readText, writeJsonAtomic } from './lib/storage.mjs';
import { extractJson } from './lib/text.mjs';
import { langInputs, langRun } from './lib/pmlang.mjs';

function lines(value) {
  if (Array.isArray(value)) return value.map((item) => String(item)).filter(Boolean).join('\n');
  return String(value || '').trim();
}

export async function writeStory(assignment, { feedback = [] } = {}) {
  const universe = await readJson(fromRoot('config', 'universe.json'));
  const editorial = await readJson(fromRoot('config', 'editorial.json'));
  const event = assignment.event;
  const limits = (assignment.constraints || []).filter(Boolean);
  const inputs = await langInputs(`${event.id}-article`, {
    instructions: await readText(fromRoot('prompts', 'writer.md')),
    angle: assignment.angle || '',
    format: assignment.format || 'standard',
    wordCount: String(assignment.wordCount || 700),
    divergence: assignment.divergence || '',
    tone: assignment.tone || '',
    category: event.category || 'society',
    categories: (editorial.categories || []).join(', '),
    constraints: limits.join('\n'),
    eventTitle: event.title || '',
    facts: lines(event.facts),
    entities: lines(event.entities),
    topics: lines(event.topics),
    universe: [
      universe.name,
      lines(universe.principles),
      lines((universe.canon || []).slice(-12).map((item) => JSON.stringify(item))),
    ].filter(Boolean).join('\n\n'),
    revision: feedback.filter(Boolean).join('\n'),
  });
  const result = await langRun([
    'run',
    fromRoot('templates', 'article.md'),
    '--block',
    'article',
    '--inputs',
    inputs,
  ], { timeoutMs: 180000 });
  const draft = extractJson(result.output);
  const article = {
    title: String(draft.title || '').trim(),
    subtitle: String(draft.subtitle || '').trim(),
    excerpt: String(draft.excerpt || '').trim(),
    category: String(draft.category || event.category || 'society').toLowerCase(),
    tags: Array.isArray(draft.tags) ? draft.tags.map((tag) => String(tag)).slice(0, 8) : [],
    body: String(draft.body || '').trim(),
    divergence: String(draft.divergence || assignment.divergence),
    fictionalEntities: Array.isArray(draft.fictionalEntities)
      ? draft.fictionalEntities.map((name) => String(name)).slice(0, 8)
      : [],
    illustrationPrompt: String(draft.illustrationPrompt || assignment.angle),
  };
  if (!editorial.categories.includes(article.category)) article.category = event.category || 'society';
  await writeJsonAtomic(fromRoot('data', 'drafts', `${event.id}.json`), article);
  return article;
}
