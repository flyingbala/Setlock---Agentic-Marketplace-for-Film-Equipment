import { APEX_BRIEF, ARRI_BRIEF, DEMO_RULES, DEMO_SEED, NIGHTHAWK_BRIEF } from './scenarios';
import { LISTINGS, getListing } from '../domain/listings';
import type { ShootBrief, TranscriptFile } from '../domain/types';
import { getVendor } from '../agents/vendor';
import { runNegotiation } from '../engine/negotiation';

function build(listingId: string, brief: ShootBrief): TranscriptFile {
  const listing = getListing(listingId);
  const vendor = getVendor(listingId);
  if (!listing || !vendor) throw new Error(`Missing demo listing ${listingId}`);
  const result = runNegotiation({
    listing,
    vendor,
    brief,
    rules: DEMO_RULES,
    catalog: LISTINGS,
    seed: DEMO_SEED
  });
  return {
    schemaVersion: 1,
    kind: 'setlock-transcript',
    seed: DEMO_SEED,
    listingId,
    brief,
    rules: DEMO_RULES,
    status: result.status,
    escalated: result.escalated,
    summary: result.summary,
    vendorReason: result.vendorReason,
    offer: result.offer,
    transcript: result.transcript,
    committed: result.committed
  };
}

export function buildDemoTranscripts(): { arri: TranscriptFile; apex: TranscriptFile; nighthawk: TranscriptFile } {
  return {
    arri: build('arri-alexa-mini-lf', ARRI_BRIEF),
    apex: build('apex-grip-truck', APEX_BRIEF),
    nighthawk: build('nighthawk-sound-kit', NIGHTHAWK_BRIEF)
  };
}
