import { createHash } from 'node:crypto';
import Parser from 'rss-parser';
import robotsParser from 'robots-parser';
import { JSDOM } from 'jsdom';
import { Readability } from '@mozilla/readability';
import { clampText, stripHtml } from './text.mjs';

const USER_AGENT = 'ElsewhereNewsBot/0.1 (+local fictional newspaper; metadata and authorized text only)';

const parser = new Parser({
  timeout: 20000,
  headers: { 'User-Agent': USER_AGENT },
});

function candidateId(url) {
  return createHash('sha256').update(String(url)).digest('hex').slice(0, 20);
}

export async function discoverRss(source, limit = 8) {
  if (!source.enabled || source.mode === 'disabled' || !source.url) return [];
  const feed = await parser.parseURL(source.url);
  return (feed.items || [])
    .filter((item) => item.link && item.title)
    .slice(0, limit)
    .map((item) => ({
      id: candidateId(item.link),
      sourceId: source.id,
      publisher: source.name,
      title: stripHtml(item.title),
      url: item.link,
      category: source.category || 'world',
      mode: source.mode,
      rights: source.rights || null,
      publishedAt: item.isoDate || item.pubDate || null,
      snippet: source.mode === 'extract'
        ? clampText(stripHtml(item['content:encoded'] || item.content || item.contentSnippet || ''), 1800)
        : '',
      discoveredAt: new Date().toISOString(),
    }));
}

export async function discoverGdelt(source) {
  if (!source.enabled || source.mode === 'disabled') return [];
  const url = new URL('https://api.gdeltproject.org/api/v2/doc/doc');
  url.search = new URLSearchParams({
    query: source.query || 'sourcelang:eng',
    mode: 'ArtList',
    format: 'json',
    timespan: source.timespan || '24h',
    maxrecords: String(source.maxRecords || 25),
    sort: 'DateDesc',
  });
  const response = await fetch(url, {
    headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
    signal: AbortSignal.timeout(30000),
  });
  if (response.status === 429) {
    console.warn('GDELT rate limited (429); continuing with other sources.');
    return [];
  }
  if (!response.ok) throw new Error(`GDELT ${response.status}`);
  const data = await response.json();
  return (data.articles || []).map((article) => ({
    id: candidateId(article.url),
    sourceId: source.id,
    publisher: article.domain || 'GDELT',
    title: stripHtml(article.title || ''),
    url: article.url,
    category: source.category || 'world',
    mode: 'discovery',
    language: article.language || null,
    country: article.sourcecountry || null,
    seenAt: article.seendate || null,
    publishedAt: null,
    snippet: '',
    discoveredAt: new Date().toISOString(),
  })).filter((item) => item.url && item.title);
}

async function robotsAllow(target) {
  const page = new URL(target);
  if (page.protocol !== 'http:' && page.protocol !== 'https:') return false;
  const robotsUrl = `${page.origin}/robots.txt`;
  const response = await fetch(robotsUrl, {
    headers: { 'User-Agent': USER_AGENT },
    signal: AbortSignal.timeout(12000),
    redirect: 'manual',
  });
  if (response.status >= 300 && response.status < 400) return false;
  if (!response.ok) return true;
  const body = await response.text();
  const robots = robotsParser(robotsUrl, body);
  return robots.isAllowed(target, USER_AGENT) !== false;
}

export async function extractAuthorized(candidate) {
  if (candidate.mode !== 'extract') {
    return { text: '', quality: candidate.title ? 'title' : 'empty' };
  }
  if (candidate.snippet) {
    return { text: candidate.snippet, quality: 'feed' };
  }
  if (!candidate.url) return { text: '', quality: 'empty' };
  const allowed = await robotsAllow(candidate.url);
  if (!allowed) return { text: '', quality: 'robots-blocked' };

  const response = await fetch(candidate.url, {
    headers: { 'User-Agent': USER_AGENT, Accept: 'text/html' },
    signal: AbortSignal.timeout(20000),
    redirect: 'follow',
  });
  if (!response.ok) return { text: '', quality: `http-${response.status}` };
  const finalUrl = response.url || candidate.url;
  const original = new URL(candidate.url);
  const landed = new URL(finalUrl);
  if (landed.protocol !== 'https:' && landed.protocol !== 'http:') {
    return { text: '', quality: 'blocked-redirect' };
  }
  if (landed.host !== original.host) {
    return { text: '', quality: 'blocked-redirect' };
  }
  const html = await response.text();
  const dom = new JSDOM(html, { url: finalUrl });
  const article = new Readability(dom.window.document).parse();
  const text = clampText(stripHtml(article?.textContent || ''), 1800);
  const title = stripHtml(article?.title || dom.window.document.querySelector('title')?.textContent || '');
  return { text, quality: text ? 'readability' : 'empty', title };
}
