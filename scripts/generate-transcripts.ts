import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDemoTranscripts } from '../src/demo/buildTranscripts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'transcripts');
mkdirSync(root, { recursive: true });

const files = buildDemoTranscripts();
const names = {
  arri: 'arri-approval.json',
  apex: 'apex-hidden-fee.json',
  nighthawk: 'nighthawk-timeout.json'
} as const;

for (const key of Object.keys(names) as Array<keyof typeof names>) {
  writeFileSync(join(root, names[key]), `${JSON.stringify(files[key], null, 2)}\n`);
}

console.log(`Wrote ${Object.values(names).join(', ')} to transcripts/`);
