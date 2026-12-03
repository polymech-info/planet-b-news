import { access } from 'node:fs/promises';
import { constants } from 'node:fs';
import { join } from 'node:path';
import { illustrationStyle } from './lib/tanit.mjs';
import { fromRoot } from './lib/storage.mjs';
import { langInputs, langRun } from './lib/pmlang.mjs';

async function fileReady(path) {
  try {
    await access(path, constants.R_OK);
    return true;
  } catch {
    return false;
  }
}

export async function generateMedia({ slug, date, article }) {
  const [year, month] = date.slice(0, 10).split('-');
  const root = fromRoot('public', 'media', year, month, slug);
  const narration = [
    'Elsewhere. Fictional news from a parallel universe.',
    article.title,
    article.subtitle,
    article.excerpt || String(article.body || '').split(/\n\n/).slice(0, 2).join(' '),
  ].filter(Boolean).join('\n\n');
  const inputs = await langInputs(`${slug}-broadcast`, {
    style: await illustrationStyle(),
    illustration: article.illustrationPrompt || article.title,
    spoken: narration.slice(0, 1200),
  });
  await langRun([
    'render',
    fromRoot('templates', 'broadcast.md'),
    '--run',
    '--inputs',
    inputs,
    '--root',
    root,
    '--out',
    fromRoot('data', 'cache', `${slug}-broadcast.md`),
  ], { timeoutMs: 720000 });

  const imageAbs = join(root, 'cover.png');
  const audioAbs = join(root, 'narration.mp3');
  const videoAbs = join(root, 'clip.mp4');
  for (const path of [imageAbs, audioAbs, videoAbs]) {
    if (!(await fileReady(path))) throw new Error(`Broadcast file was not written to ${path}`);
  }
  const prefix = ['media', year, month, slug].join('/');
  return {
    image: `${prefix}/cover.png`,
    audio: `${prefix}/narration.mp3`,
    video: `${prefix}/clip.mp4`,
  };
}
