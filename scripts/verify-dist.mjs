import { readFile, readdir, stat } from 'node:fs/promises';
import { join, sep } from 'node:path';
import { fromRoot } from './lib/storage.mjs';

const dist = fromRoot('dist');

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...await walk(path));
    else files.push(path);
  }
  return files;
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const indexPath = join(dist, 'index.html');
const index = await readFile(indexPath, 'utf8');
assert(index.includes('Elsewhere'), 'dist/index.html is missing the masthead.');
assert(/Fictional/i.test(index), 'The edition page does not mark the news as fictional.');

const files = await walk(dist);
const articles = files.filter((file) => file.includes(`${sep}news${sep}`) && file.endsWith(`${sep}index.html`));
assert(articles.length >= 1, 'No article HTML was built under dist/news/.');

const articleHtml = await readFile(articles[0], 'utf8');
assert(/<audio\b/i.test(articleHtml), 'Article page has no audio player.');
assert(/<video\b/i.test(articleHtml), 'Article page has no video player.');
assert(/Fictional news/i.test(articleHtml), 'Article page is missing the fiction disclosure.');

const mediaRefs = [...articleHtml.matchAll(/(?:src|poster)="([^"]+\.(?:png|mp3|mp4|webp))"/gi)]
  .map((match) => {
    const clean = match[1].split(/[?#]/)[0];
    const at = clean.lastIndexOf('media/');
    return at >= 0 ? clean.slice(at) : clean.replace(/^\/+/, '');
  });
assert(mediaRefs.some((ref) => ref.endsWith('.png') || ref.endsWith('.webp')), 'Article does not reference an illustration.');
assert(mediaRefs.some((ref) => ref.endsWith('.mp3')), 'Article does not reference narration.');
assert(mediaRefs.some((ref) => ref.endsWith('.mp4')), 'Article does not reference a video.');

for (const ref of mediaRefs) {
  const absolute = join(dist, ...ref.split('/'));
  const info = await stat(absolute);
  assert(info.size > 100, `${ref} is missing or empty in dist/.`);
}

const rss = await readFile(join(dist, 'rss.xml'), 'utf8');
assert(/Fiction/i.test(rss), 'RSS entries are not labelled as fiction.');

console.log(`FTP tree is ready: ${dist}`);
console.log(`  articles: ${articles.length}`);
console.log(`  media: ${mediaRefs.join(', ')}`);
