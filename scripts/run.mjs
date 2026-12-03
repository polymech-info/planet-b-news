import { parseArgs } from 'node:util';
import { pathToFileURL } from 'node:url';
import { discover } from './discover.mjs';
import { research } from './extract.mjs';
import { selectStories } from './editorial.mjs';
import { finishAssignment, withLock } from './lib/pipeline.mjs';

const { values } = parseArgs({
  options: {
    limit: { type: 'string', default: '1' },
    media: { type: 'boolean', default: false },
    format: { type: 'string', default: '' },
    pool: { type: 'string', default: '4' },
  },
});

const limit = Math.max(1, Number(values.limit) || 1);
const pool = Math.max(limit, Number(values.pool) || 4);

export async function runPipeline() {
  return withLock(async () => {
    console.log('Discovering sources…');
    const candidates = await discover({ perSource: 6 });
    console.log(`  ${candidates.length} candidates`);
    if (!candidates.length) throw new Error('No candidates. Check network and config/sources.json.');

    console.log('Researching events…');
    const events = await research(candidates, { limit: pool });
    console.log(`  ${events.length} events (${events.filter((event) => event.sensitive).length} held for human review)`);

    console.log('Selecting stories…');
    const assignments = await selectStories(events, { limit, format: values.format });
    console.log(`  ${assignments.length} assignments`);
    const published = [];
    for (const assignment of assignments) {
      const result = await finishAssignment(assignment, { media: values.media });
      if (result) published.push(result);
    }
    if (!published.length) throw new Error('Nothing was published.');
    return published;
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await runPipeline();
}
