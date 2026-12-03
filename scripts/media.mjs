import { access } from 'node:fs/promises';
import { constants } from 'node:fs';
import { illustrationStyle, loadModels, runTanit } from './lib/tanit.mjs';
import { fromRoot, writeAtomic } from './lib/storage.mjs';
import { parseCliJson } from './lib/text.mjs';

async function fileReady(path) {
  try {
    await access(path, constants.R_OK);
    return true;
  } catch {
    return false;
  }
}

function outputPath(stdout, fallback) {
  try {
    const parsed = parseCliJson(stdout);
    const path = parsed.outputs?.[0]?.path;
    if (path) return path;
  } catch {
    // Some commands print only the path.
  }
  const line = String(stdout || '').trim().split(/\r?\n/).filter(Boolean).at(-1);
  return line || fallback;
}

export async function generateMedia({ slug, date, article }) {
  const models = await loadModels();
  const [year, month] = date.slice(0, 10).split('-');
  const dir = ['media', year, month];
  const imageAbs = fromRoot('public', ...dir, `${slug}.png`);
  const audioAbs = fromRoot('public', ...dir, `${slug}.mp3`);
  const videoAbs = fromRoot('public', ...dir, `${slug}.mp4`);

  const style = await illustrationStyle();
  const imagePrompt = `${style} Scene: ${article.illustrationPrompt}`;
  const imageTask = models.tasks.image || {};
  const imageBase = ['--log-level', 'error', 'create', '--json', '--prompt', imagePrompt];
  if (imageTask.preset) imageBase.push('--preset', imageTask.preset);
  if (imageTask.aspectRatio) imageBase.push('--aspect-ratio', imageTask.aspectRatio);
  const imageOverrides = [...imageBase];
  if (imageTask.model) imageOverrides.push('--model', imageTask.model);
  if (imageTask.imageSize) imageOverrides.push('--image-size', imageTask.imageSize);
  imageOverrides.push(imageAbs);

  let image = null;
  try {
    const created = await runTanit(imageOverrides, { timeoutMs: models.timeoutsMs.image });
    image = outputPath(created.stdout, imageAbs);
  } catch (error) {
    if (!imageTask.model && !imageTask.imageSize) throw error;
    console.warn(`image: ${error.message}`);
    console.warn('image: retrying with the preset defaults');
    const created = await runTanit([...imageBase, imageAbs], { timeoutMs: models.timeoutsMs.image });
    image = outputPath(created.stdout, imageAbs);
  }
  if (!(await fileReady(image || imageAbs))) {
    throw new Error(`Illustration was not written to ${imageAbs}`);
  }

  const narration = [
    'Elsewhere. Fictional news from a parallel universe.',
    article.title,
    article.subtitle,
    article.excerpt || article.body.split(/\n\n/).slice(0, 2).join(' '),
  ].filter(Boolean).join('\n\n');
  const scriptPath = fromRoot('data', 'cache', `${slug}-narration.txt`);
  await writeAtomic(scriptPath, narration.slice(0, 1200));
  const audioTask = models.tasks.audio || {};
  const audioArgs = [
    '--log-level', 'error',
    'audio', 'tts',
    '--text', scriptPath,
    '--dst', audioAbs,
    '--no-play',
  ];
  if (audioTask.provider) audioArgs.push('--provider', audioTask.provider);
  if (audioTask.model) audioArgs.push('--model-id', audioTask.model);
  if (audioTask.voiceId) audioArgs.push('--voice-id', audioTask.voiceId);
  await runTanit(audioArgs, { timeoutMs: models.timeoutsMs.audio });
  if (!(await fileReady(audioAbs))) throw new Error(`Narration was not written to ${audioAbs}`);

  const videoTask = models.tasks.video || {};
  const videoPrompt = `${style} A four-second moving version of the same illustrated scene, gentle camera drift, no text, no logos. ${article.illustrationPrompt}`;
  const videoBase = [
    '--log-level', 'error',
    'video', 'create',
    '--json',
    '--prompt', videoPrompt,
  ];
  if (videoTask.preset) videoBase.push('--preset', videoTask.preset);
  if (videoTask.model) videoBase.push('--model', videoTask.model);
  if (videoTask.aspectRatio) videoBase.push('--aspect-ratio', videoTask.aspectRatio);
  const videoRich = [...videoBase, '--start-frame', image];
  if (videoTask.duration) videoRich.push('--duration', String(videoTask.duration));
  videoRich.push(videoAbs);
  let videoRun;
  try {
    videoRun = await runTanit(videoRich, { timeoutMs: models.timeoutsMs.video });
  } catch (error) {
    console.warn(`video: ${error.message}`);
    console.warn('video: retrying as a text-to-video clip');
    videoRun = await runTanit([...videoBase, videoAbs], { timeoutMs: models.timeoutsMs.video });
  }
  const video = outputPath(videoRun.stdout, videoAbs);
  if (!(await fileReady(video || videoAbs))) throw new Error(`Video was not written to ${videoAbs}`);

  return {
    image: `${dir.join('/')}/${slug}.png`,
    audio: `${dir.join('/')}/${slug}.mp3`,
    video: `${dir.join('/')}/${slug}.mp4`,
  };
}
