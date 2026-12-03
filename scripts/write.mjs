import { askTanit } from './lib/tanit.mjs';
import { fromRoot, readJson, writeJsonAtomic } from './lib/storage.mjs';

export async function writeStory(assignment, { feedback = [] } = {}) {
  const universe = await readJson(fromRoot('config', 'universe.json'));
  const editorial = await readJson(fromRoot('config', 'editorial.json'));
  const event = assignment.event;
  const limits = (assignment.constraints || []).filter(Boolean);
  const instruction = limits.length
    ? `Write the fictional article as JSON.\n\nStanding limits:\n${limits.map((line) => `- ${line}`).join('\n')}`
    : 'Write the fictional article as JSON.';
  const draft = await askTanit('write', instruction, {
    universe: {
      id: universe.id,
      name: universe.name,
      principles: universe.principles,
      institutions: universe.institutions,
      canon: (universe.canon || []).slice(-12),
    },
    assignment: {
      angle: assignment.angle,
      divergence: assignment.divergence,
      tone: assignment.tone,
      format: assignment.format,
      wordCount: assignment.wordCount,
      categories: editorial.categories,
      constraints: assignment.constraints || [],
    },
    event: {
      id: event.id,
      category: event.category,
      title: event.title,
      facts: event.facts,
      entities: event.entities,
      topics: event.topics,
    },
    revisionNotes: feedback,
  });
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
