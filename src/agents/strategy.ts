import type { Listing, OfferTerms, SavedRules, ShootBrief, TranscriptEntry, VendorPrivateState } from '../domain/types';
import type { PolicyVerdict } from '../engine/policy';

/**
 * One side of a negotiation.
 *
 * An LLM-backed strategy can implement this later and be passed into
 * `runNegotiation`. The app ships only the utility strategies in
 * `vendor.ts` and `coordinator.ts`. Nothing in this project calls a model
 * or reads an API key.
 */
export interface AgentView {
  role: 'coordinator' | 'vendor';
  round: number;
  maxRounds: number;
  seed: number;
  brief: ShootBrief;
  rules: SavedRules;
  listing: Listing;
  catalog: Listing[];
  history: TranscriptEntry[];
  lastBuyerDaily: number | null;
  lastVendorOffer: OfferTerms | null;
  verdict: PolicyVerdict | null;
  /** Present for the vendor role only. The coordinator does not receive it. */
  vendorState?: VendorPrivateState;
  rng: () => number;
}

export interface AgentDecision {
  action: 'counter' | 'accept' | 'surcharge' | 'walk' | 'silent' | 'hold' | 'escalate';
  offer?: OfferTerms;
  scores: Record<string, number>;
  reason: string;
}

export interface NegotiationStrategy {
  readonly id: string;
  decide(ctx: AgentView): AgentDecision;
}
