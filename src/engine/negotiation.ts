/**
 * Negotiation loop.
 * Runs one seeded exchange between the coordinator strategy and the vendor
 * strategy. Each vendor message is checked by the policy engine before the
 * coordinator can accept it. A blocked message stops the loop and escalates.
 * Silence is a missed response deadline, and that path commits $0.
 */
import { MAX_ROUNDS, RESPONSE_DEADLINE_MS, type SavedRules } from '../config/rules';
import type {
  DealOffer,
  DealStatus,
  Listing,
  OfferTerms,
  ShootBrief,
  TranscriptEntry,
  VendorPrivateState
} from '../domain/types';
import { sumFees } from '../domain/math';
import { fmtMoney, roundScores } from '../domain/format';
import { mulberry32 } from './prng';
import { disposition, evaluateOffer, type PolicyVerdict } from './policy';
import type { AuditDraft } from './audit';
import type { AgentView, NegotiationStrategy } from '../agents/strategy';
import { openingLine, planWalkAway, utilityCoordinatorStrategy } from '../agents/coordinator';
import { publishedOpening, utilityVendorStrategy } from '../agents/vendor';

export interface NegotiationResult {
  status: Extract<DealStatus, 'provisional_hold' | 'needs_approval' | 'unresponsive' | 'walked_away'>;
  escalated: boolean;
  summary: string;
  vendorReason: string;
  offer: DealOffer;
  transcript: TranscriptEntry[];
  committed: number;
  seed: number;
  vendorAccepted: boolean;
  acceptedDailyRate: number | null;
  audit: AuditDraft[];
}

export interface NegotiationInput {
  listing: Listing;
  vendor: VendorPrivateState;
  brief: ShootBrief;
  rules: SavedRules;
  catalog: Listing[];
  seed: number;
  vendorStrategy?: NegotiationStrategy;
  coordinatorStrategy?: NegotiationStrategy;
  maxRounds?: number;
  deadlineMs?: number;
}

function zeroOffer(): DealOffer {
  return { dailyRate: 0, totalRate: 0, depositPct: 0, nonRefundable: false, cancelHours: 0, extraFees: 0 };
}

function toDealOffer(offer: OfferTerms, days: number): DealOffer {
  const extraFees = sumFees(offer.fees);
  return {
    dailyRate: offer.dailyRate,
    totalRate: offer.dailyRate * days + extraFees,
    depositPct: offer.depositPct,
    nonRefundable: offer.nonRefundable,
    cancelHours: offer.cancelHours,
    extraFees
  };
}

function vendorActor(listing: Listing): string {
  return `Vendor Agent (${listing.vendor})`;
}

function toneFor(verdict: PolicyVerdict): 'pass' | 'warn' | 'block' {
  if (verdict.outcome === 'blocked') return 'block';
  if (verdict.outcome === 'approval') return 'warn';
  return 'pass';
}

function auditTone(tone: 'pass' | 'warn' | 'block'): 'emerald' | 'amber' | 'rose' {
  if (tone === 'pass') return 'emerald';
  if (tone === 'warn') return 'amber';
  return 'rose';
}

/** Drop the sentinel scores so a transcript stays readable. */
function visibleScores(scores: Record<string, number>): Record<string, number> {
  const rounded = roundScores(scores);
  const out: Record<string, number> = {};
  for (const [key, value] of Object.entries(rounded)) {
    if (value > -1e9) out[key] = value;
  }
  return out;
}

export function runNegotiation(input: NegotiationInput): NegotiationResult {
  const rng = mulberry32(input.seed >>> 0);
  const maxRounds = input.maxRounds ?? MAX_ROUNDS;
  const deadlineMs = input.deadlineMs ?? RESPONSE_DEADLINE_MS;
  const deadlineSec = Math.round(deadlineMs / 1000);
  const vendorStrategy = input.vendorStrategy ?? utilityVendorStrategy;
  const coordinatorStrategy = input.coordinatorStrategy ?? utilityCoordinatorStrategy;
  const plan = planWalkAway(input.listing, input.brief, input.rules, input.catalog);
  const opening = publishedOpening(input.vendor);
  const days = Math.max(1, Math.round(input.brief.shootDays));
  const brief = { ...input.brief, shootDays: days };

  const transcript: TranscriptEntry[] = [
    {
      round: 1,
      actor: 'Coordinator Agent',
      role: 'coordinator',
      tone: 'pass',
      action: 'counter',
      text: openingLine(input.seed, input.listing, brief, plan)
    }
  ];
  const audit: AuditDraft[] = [
    {
      actor: 'coordinator',
      action: 'Brief Dispatched',
      tone: 'emerald',
      summary: `Dispatched ${input.listing.title} at seed ${input.seed}. ${plan.reason}.`,
      amount: 0
    }
  ];

  let lastBuyer: number | null = null;
  let vendorAccepted = false;
  let acceptedDailyRate: number | null = null;
  let vendorReason = '';

  const finish = (
    status: NegotiationResult['status'],
    escalated: boolean,
    summary: string,
    offer: DealOffer,
    committed: number
  ): NegotiationResult => ({
    status,
    escalated,
    summary,
    vendorReason,
    offer,
    transcript,
    committed,
    seed: input.seed,
    vendorAccepted,
    acceptedDailyRate,
    audit
  });

  for (let round = 1; round <= maxRounds; round += 1) {
    const vendorView: AgentView = {
      role: 'vendor',
      round,
      maxRounds,
      seed: input.seed,
      brief,
      rules: input.rules,
      listing: input.listing,
      catalog: input.catalog,
      history: transcript,
      lastBuyerDaily: lastBuyer,
      lastVendorOffer: null,
      verdict: null,
      vendorState: input.vendor,
      rng
    };
    const decision = vendorStrategy.decide(vendorView);
    vendorReason = decision.reason;

    if (decision.action === 'silent') {
      transcript.push({
        round,
        actor: vendorActor(input.listing),
        role: 'vendor',
        tone: 'block',
        action: 'silent',
        text: decision.reason,
        scores: visibleScores(decision.scores)
      });
      const timeout = `Coordinator: no vendor message before the ${deadlineSec}s response deadline. Stopped with $0 committed.`;
      transcript.push({
        round,
        actor: 'Coordinator Agent',
        role: 'coordinator',
        tone: 'block',
        action: 'escalate',
        text: timeout
      });
      audit.push({
        actor: 'vendor',
        action: 'Vendor Timeout',
        tone: 'rose',
        summary: decision.reason,
        amount: 0
      });
      audit.push({
        actor: 'coordinator',
        action: 'Vendor Timeout',
        tone: 'rose',
        summary: timeout,
        amount: 0
      });
      return finish(
        'unresponsive',
        false,
        `${input.listing.vendor} did not answer before the ${deadlineSec}s response deadline. No funds were held.`,
        zeroOffer(),
        0
      );
    }

    if (decision.action === 'walk' || !decision.offer) {
      transcript.push({
        round,
        actor: vendorActor(input.listing),
        role: 'vendor',
        tone: 'block',
        action: 'walk',
        text: decision.reason,
        scores: visibleScores(decision.scores)
      });
      audit.push({
        actor: 'vendor',
        action: 'Vendor Quote',
        tone: 'rose',
        summary: decision.reason,
        amount: 0
      });
      return finish(
        'walked_away',
        false,
        `${input.listing.vendor} walked away. No funds were held.`,
        zeroOffer(),
        0
      );
    }

    let offer = decision.offer;
    let vendorAction = decision.action;
    // A vendor agent is not allowed to accept, or even to quote, under its floor.
    if (offer.dailyRate + 0.01 < input.vendor.floor) {
      offer = { ...offer, dailyRate: input.vendor.floor };
      if (vendorAction === 'accept') vendorAction = 'counter';
    }
    if (vendorAction === 'accept') {
      vendorAccepted = true;
      acceptedDailyRate = offer.dailyRate;
    }

    const verdict = evaluateOffer(offer, { brief, rules: input.rules, opening });
    const tone = toneFor(verdict);
    transcript.push({
      round,
      actor: vendorActor(input.listing),
      role: 'vendor',
      tone,
      action: vendorAction,
      text: decision.reason,
      scores: visibleScores(decision.scores),
      offer
    });
    const dealt = toDealOffer(offer, days);
    audit.push({
      actor: 'vendor',
      action: 'Vendor Quote',
      tone: auditTone(tone),
      summary: decision.reason,
      amount: dealt.totalRate
    });

    const how = disposition(verdict, input.rules);
    const priceOk = offer.dailyRate <= plan.walkAway + 0.01;

    const coordView: AgentView = {
      role: 'coordinator',
      round,
      maxRounds,
      seed: input.seed,
      brief,
      rules: input.rules,
      listing: input.listing,
      catalog: input.catalog,
      history: transcript,
      lastBuyerDaily: lastBuyer,
      lastVendorOffer: offer,
      verdict,
      rng
    };
    const coord = coordinatorStrategy.decide(coordView);

    const refuseHold = (reason: string, escalated: boolean): NegotiationResult => {
      transcript.push({
        round,
        actor: 'Coordinator Agent',
        role: 'coordinator',
        tone: escalated ? 'block' : 'warn',
        action: 'escalate',
        text: reason,
        scores: visibleScores(coord.scores)
      });
      audit.push({
        actor: 'coordinator',
        action: 'Escalation Flagged',
        tone: escalated ? 'rose' : 'amber',
        summary: reason,
        amount: dealt.totalRate
      });
      const summary = escalated
        ? `${verdict.reasons.join(' ')} Auto-hold is blocked and the deal is escalated.`
        : verdict.outcome === 'clear'
          ? reason
          : verdict.reasons.join(' ');
      return finish('needs_approval', escalated, summary, dealt, 0);
    };

    // Structural guard: a blocked quote is never held, whatever the strategy returned.
    if (how === 'blocked') {
      const reason = `Coordinator: blocked, so I will not hold funds. ${verdict.reasons.join(' ')}`;
      return refuseHold(reason, true);
    }

    if ((coord.action === 'hold' || coord.action === 'accept') && how === 'auto_hold' && priceOk) {
      const reason = coord.reason;
      transcript.push({
        round,
        actor: 'Coordinator Agent',
        role: 'coordinator',
        tone: 'pass',
        action: 'hold',
        text: reason,
        scores: visibleScores(coord.scores)
      });
      audit.push({
        actor: 'coordinator',
        action: 'Hold Placed',
        tone: 'emerald',
        summary: reason,
        amount: dealt.totalRate,
        holds: true
      });
      return finish(
        'provisional_hold',
        false,
        `Provisional hold at ${fmtMoney(dealt.totalRate)} inside the walk-away and the Saved Rules. You can undo it.`,
        dealt,
        dealt.totalRate
      );
    }

    if (coord.action === 'hold' || coord.action === 'accept' || coord.action === 'escalate' || round >= maxRounds) {
      const reason =
        how === 'needs_approval' && verdict.outcome === 'clear'
          ? coord.reason
          : `Coordinator: not holding. ${verdict.reasons.join(' ')} ${plan.reason}.`;
      return refuseHold(reason, false);
    }

    if (coord.action === 'walk' || !coord.offer) {
      transcript.push({
        round,
        actor: 'Coordinator Agent',
        role: 'coordinator',
        tone: 'warn',
        action: 'walk',
        text: coord.reason,
        scores: visibleScores(coord.scores)
      });
      return finish('walked_away', false, coord.reason, dealt, 0);
    }

    lastBuyer = coord.offer.dailyRate;
    transcript.push({
      round,
      actor: 'Coordinator Agent',
      role: 'coordinator',
      tone: 'pass',
      action: 'counter',
      text: coord.reason,
      scores: visibleScores(coord.scores),
      offer: coord.offer
    });
    audit.push({
      actor: 'coordinator',
      action: 'Counter Sent',
      tone: 'amber',
      summary: coord.reason,
      amount: coord.offer.dailyRate * days
    });
  }

  return finish('needs_approval', false, 'Negotiation ended without a hold.', zeroOffer(), 0);
}
