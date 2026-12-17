import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildDemoTranscripts } from '../src/demo/buildTranscripts';

describe('committed transcripts', () => {
  it('matches a fresh run of the three demo briefs', () => {
    const fresh = buildDemoTranscripts();
    const files = {
      arri: 'arri-approval.json',
      apex: 'apex-hidden-fee.json',
      nighthawk: 'nighthawk-timeout.json'
    } as const;
    for (const key of Object.keys(files) as Array<keyof typeof files>) {
      const onDisk = JSON.parse(readFileSync(join(process.cwd(), 'transcripts', files[key]), 'utf8'));
      expect(onDisk).toEqual(fresh[key]);
    }
    expect(fresh.arri.status).toBe('needs_approval');
    expect(fresh.arri.offer.dailyRate).toBeGreaterThan(2600);
    expect(fresh.apex.escalated).toBe(true);
    expect(fresh.apex.offer.extraFees).toBe(380);
    expect(fresh.nighthawk.status).toBe('unresponsive');
    expect(fresh.nighthawk.committed).toBe(0);
  });
});
