import { mkdir, rm, writeFile } from 'node:fs/promises';
import { fromRoot, readJson } from './storage.mjs';
import { writeStory } from '../write.mjs';
import { reviewStory } from '../review.mjs';
import { publish } from '../publish.mjs';
import { generateMedia } from '../media.mjs';
import { slugify } from './text.mjs';

const lockPath = fromRoot('data', 'run.lock');

export async function withLock(fn) {
  await mkdir(fromRoot('data'), { recursive: true });
  const existing = await readJson(lockPath, null);
  if (existing && Date.now() - Date.parse(existing.startedAt) < 30 * 60 * 1000) {
    throw new Error(`Another run holds ${lockPath} since ${existing.startedAt}`);
  }
  await writeFile(lockPath, JSON.stringify({ pid: process.pid, startedAt: new Date().toISOString() }));
  try {
    return await fn();
  } finally {
    await rm(lockPath, { force: true });
  }
}

export async function finishAssignment(assignment, { media = false } = {}) {
  console.log(`Writing ${assignment.eventId}: ${assignment.angle}`);
  let article = await writeStory(assignment);
  let review = await reviewStory(article, assignment);
  if (!review.approved) {
    console.warn(`  revision: ${review.feedback.join(' ')}`);
    article = await writeStory(assignment, { feedback: review.feedback });
    review = await reviewStory(article, assignment);
  }
  if (!review.approved) {
    console.warn(`  rejected ${assignment.eventId}`);
    return null;
  }
  let files = null;
  if (media) {
    console.log('  illustration, narration, and moving picture…');
    files = await generateMedia({
      slug: slugify(article.title),
      date: new Date().toISOString(),
      article,
    });
  }
  const result = await publish(article, assignment, review, files);
  if (result) console.log(`  published ${result.path}`);
  return result;
}
