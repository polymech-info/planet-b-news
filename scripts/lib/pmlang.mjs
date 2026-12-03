import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fromRoot, writeJsonAtomic } from './storage.mjs';

export function langExe() {
  if (process.env.PM_LANG_CLI && existsSync(process.env.PM_LANG_CLI)) return process.env.PM_LANG_CLI;
  const name = process.platform === 'win32' ? 'pm-lang.exe' : 'pm-lang';
  const build = join(fromRoot(), '..', '..', 'packages', 'polymech-lang', 'build');
  for (const dir of ['dev', 'release']) {
    const candidate = join(build, dir, name);
    if (existsSync(candidate)) return candidate;
  }
  throw new Error('pm-lang is not built. From packages/polymech-lang run: npm run build:cpp');
}

export function langRun(args, { timeoutMs = 180000 } = {}) {
  const executable = langExe();
  return new Promise((resolve, reject) => {
    const child = spawn(executable, args, {
      cwd: fromRoot(),
      windowsHide: true,
      shell: false,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let stdout = '';
    let stderr = '';
    const timer = setTimeout(() => {
      child.kill();
      reject(new Error(`pm-lang timed out after ${timeoutMs}ms`));
    }, timeoutMs);
    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');
    child.stdout.on('data', (chunk) => {
      stdout += chunk;
    });
    child.stderr.on('data', (chunk) => {
      stderr += chunk;
    });
    child.on('error', (error) => {
      clearTimeout(timer);
      reject(error);
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      const text = stdout.trim();
      let json = null;
      try {
        json = text ? JSON.parse(text) : null;
      } catch {
        json = null;
      }
      if (code !== 0 || !json || json.ok === false) {
        const detail = json?.message || stderr || text || `exit ${code}`;
        reject(new Error(`pm-lang ${args.slice(0, 3).join(' ')} failed: ${String(detail).slice(0, 2000)}`));
        return;
      }
      resolve(json);
    });
  });
}

export async function langInputs(name, value) {
  const path = fromRoot('data', 'cache', `${name}.json`);
  await writeJsonAtomic(path, value);
  return path;
}
