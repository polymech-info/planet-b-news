import { spawn } from 'node:child_process';

const DEFAULT_URL = 'http://127.0.0.1:8097';
const DEFAULT_KEY = 'pm-lang-local';

function serverTarget() {
  const url = (process.env.PM_LANG_TANIT_URL || process.env.ELSEWHERE_TANIT_URL || DEFAULT_URL).replace(/\/$/, '');
  const key = process.env.PM_LANG_TANIT_KEY || process.env.ELSEWHERE_TANIT_KEY || DEFAULT_KEY;
  const bare = url.replace(/^https?:\/\//, '');
  const slash = bare.indexOf('/');
  const hostport = slash === -1 ? bare : bare.slice(0, slash);
  const colon = hostport.lastIndexOf(':');
  if (colon <= 0) throw new Error(`agent server URL needs a port: ${url}`);
  return {
    url,
    key,
    host: hostport.slice(0, colon),
    port: hostport.slice(colon + 1),
  };
}

async function probe(url) {
  try {
    const response = await fetch(`${url}/ready`, { signal: AbortSignal.timeout(1500) });
    if (!response.ok) return false;
    const body = await response.json();
    return body.ready !== false;
  } catch {
    return false;
  }
}

let child = null;

export async function ensureTanitServer(executable) {
  const target = serverTarget();
  if (await probe(target.url)) return target;
  const loopback = target.host === '127.0.0.1' || target.host === 'localhost' || target.host === '::1';
  if (!loopback) throw new Error(`agent server is not ready at ${target.url}`);
  if (!child || child.exitCode != null) {
    child = spawn(executable, [
      '--no-gui',
      '--log-level', 'error',
      'llm', 'agent', '--serve',
      '--host', target.host === 'localhost' || target.host === '::1' ? '127.0.0.1' : target.host,
      '--port', target.port,
      '--concurrency', '2',
      '--serve-api-key', target.key,
      '--consent-ui', 'auto-deny',
      '--no-tools', '--no-planner', '--no-mcp', '--no-skills',
    ], {
      windowsHide: true,
      stdio: 'ignore',
      detached: true,
    });
    child.unref();
  }
  const deadline = Date.now() + 60000;
  while (Date.now() < deadline) {
    if (await probe(target.url)) return target;
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`tanit-cli llm agent --serve did not become ready at ${target.url}`);
}

export async function completeChat({ url, key, model, system, user, timeoutMs }) {
  const response = await fetch(`${url}/v1/chat/completions`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${key}`,
      'x-api-key': key,
    },
    body: JSON.stringify({
      stream: false,
      ...(model ? { model } : {}),
      tanit: { session_id: `elsewhere-${Date.now()}-${Math.random().toString(16).slice(2)}` },
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
    }),
    signal: AbortSignal.timeout(timeoutMs),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = body?.error?.message || body?.message || `chat completions HTTP ${response.status}`;
    throw new Error(message);
  }
  const content = body?.choices?.[0]?.message?.content;
  const text = Array.isArray(content)
    ? content.map((part) => (typeof part === 'string' ? part : part?.text || '')).join('')
    : content;
  if (typeof text !== 'string' || !text.trim()) throw new Error('agent server returned an empty reply');
  return text;
}
