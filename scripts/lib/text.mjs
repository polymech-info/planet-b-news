export function stripHtml(value) {
  return String(value || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

export function clampText(value, max = 1800) {
  const text = String(value || '').trim();
  if (text.length <= max) return text;
  return `${text.slice(0, max).trim()}…`;
}

export function slugify(value) {
  const slug = String(value || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);
  return slug || 'dispatch';
}

export function wordCount(value) {
  const words = String(value || '').trim().split(/\s+/).filter(Boolean);
  return words.length;
}

export function extractJson(text) {
  const raw = String(text || '').trim();
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const body = fenced ? fenced[1].trim() : raw;
  const start = body.indexOf('{');
  const end = body.lastIndexOf('}');
  if (start < 0 || end <= start) {
    throw new Error(`Model did not return JSON: ${body.slice(0, 400)}`);
  }
  return JSON.parse(body.slice(start, end + 1));
}

export function parseCliJson(stdout) {
  const raw = String(stdout || '').trim();
  const start = raw.indexOf('{');
  const end = raw.lastIndexOf('}');
  if (start < 0 || end <= start) {
    throw new Error(`CLI did not return JSON: ${raw.slice(0, 400)}`);
  }
  return JSON.parse(raw.slice(start, end + 1));
}

const SENSITIVE = /\b(killed|killing|dead|death|died|war|invasion|massacre|abuse|rape|suicide|shooting|genocide)\b/i;

export function looksSensitive(value) {
  return SENSITIVE.test(String(value || ''));
}

export function sharedPhrase(source, body, window = 8) {
  const words = String(source || '')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 3);
  if (words.length < window) return false;
  const haystack = ` ${String(body || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ')} `;
  for (let i = 0; i <= words.length - window; i += 1) {
    const phrase = words.slice(i, i + window).join(' ');
    if (haystack.includes(` ${phrase} `)) return true;
  }
  return false;
}

const CRIME_WORDS = /\b(jailed|jail|imprisoned|imprison|arrested|arrest|convicted|indicted|sentenced|locked up)\b/i;

export function allegesCrimeAgainst(body, name) {
  const person = String(name || '').trim();
  if (person.length < 3) return false;
  return String(body || '').split(/(?<=[.!?])\s+/).some((sentence) =>
    sentence.toLowerCase().includes(person.toLowerCase()) && CRIME_WORDS.test(sentence));
}

export function scrubCrimeAngle(angle) {
  const text = String(angle || '').trim();
  if (!text || !CRIME_WORDS.test(text)) return { angle: text, dropped: false };
  const kept = text
    .split(/(?<=[.!?])\s+/)
    .filter((sentence) => !CRIME_WORDS.test(sentence))
    .join(' ')
    .trim();
  return { angle: kept, dropped: true };
}

export function tokens(value) {
  return new Set(
    String(value || '')
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((word) => word.length > 2),
  );
}

export function jaccard(left, right) {
  const a = tokens(left);
  const b = tokens(right);
  if (!a.size || !b.size) return 0;
  let intersection = 0;
  for (const token of a) {
    if (b.has(token)) intersection += 1;
  }
  return intersection / (a.size + b.size - intersection);
}
