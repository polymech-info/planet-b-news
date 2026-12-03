import { spawn } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { fromRoot } from './lib/storage.mjs';

function runNode(args) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, args, {
      cwd: fromRoot(),
      stdio: 'inherit',
      windowsHide: true,
    });
    child.on('error', reject);
    child.on('close', (code) => {
      if (code !== 0) reject(new Error(`${args.join(' ')} exited ${code}`));
      else resolve();
    });
  });
}

console.log('Elsewhere smoke: one brief dispatch, with image, audio, and video.');
await runNode(['scripts/run.mjs', '--limit', '1', '--pool', '3', '--format', 'brief', '--media']);
console.log('Building static site…');
await runNode(['node_modules/astro/bin/astro.mjs', 'build']);
await runNode(['scripts/verify-dist.mjs']);
console.log('Smoke passed. Upload the dist/ directory to FTP.');

if (process.argv[1] && import.meta.url !== pathToFileURL(process.argv[1]).href) {
  // Imported, not executed.
}
