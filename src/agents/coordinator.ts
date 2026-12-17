/**
 * Coordinator agent.
 * Sets a target from the brief and the Saved Rules, concedes on a fixed
 * schedule, and walks away at the BATNA: the cheapest comparable listing in
 * the same category, when one exists inside a 15% rate band. It never asks
 * to hold a quote the policy engine does not clear. The negotiation loop
 * enforces that even if a strategy says otherwise.
 */
import type { AgentDecision, AgentView, NegotiationStrategy } from './strategy';
import type { Listing, OfferTerms, SavedRules, ShootBrief } from '../domain/types';
import { autonomousDailyCap } from '../config/rules';
import { roundDownTo10 } from '../domain/math';
import { fmtMoney } from '../domain/format';
import type { PolicyVerdict } from '../engine/policy';
import { disposition } from '../engine/policy';

/** A substitute has to be in the same category and within this fraction of the posted day rate. */
export const BATNA_BAND = 0.15;

const CONCESSION = [0.9, 0.95, 1, 1];

export interface WalkAwayPlan {
  cap: number;
  batna: number | null;
  batnaTitle: string | null;
  walkAway: number;
  reason: string;
}

export function findBatna(listing: Listing, catalog: Listing[]): { rate: number; title: string } | null {
  const low = listing.dayRate * (1 - BATNA_BAND);
  const high = listing.dayRate * (1 + BATNA_BAND);
  const alternatives = catalog.filter(
    (other) =>
      other.id !== listing.id &&
      other.category === listing.category &&
      other.available &&
      other.dayRate >= low &&
      other.dayRate <= high
  );
  if (alternatives.length === 0) return null;
  const best = alternatives.reduce((cheapest, other) => (other.dayRate < cheapest.dayRate ? other : cheapest));
  return { rate: best.dayRate, title: best.title };
}

export function planWalkAway(listing: Listing, brief: ShootBrief, rules: SavedRules, catalog: Listing[]): WalkAwayPlan {
  const cap = autonomousDailyCap(brief.maxBudgetPerDay, rules);
  const batna = findBatna(listing, catalog);
  const walkAway = batna == null ? cap : Math.min(cap, batna.rate);
  const batnaText =
    batna == null
      ? `no comparable listing in ${listing.category} within ${Math.round(BATNA_BAND * 100)}% of ${fmtMoney(listing.dayRate)}`
      : `BATNA ${fmtMoney(batna.rate)} (${batna.title})`;
  const reason = `walk-away ${fmtMoney(walkAway)} (cap ${fmtMoney(cap)}, the lower of the ${fmtMoney(brief.maxBudgetPerDay)} brief and the ${fmtMoney(rules.maxAutonomousDailyRate)} rule; ${batnaText})`;
  return { cap, batna: batna?.rate ?? null, batnaTitle: batna?.title ?? null, walkAway, reason };
}

export function targetForRound(walkAway: number, round: number): number {
  const factor = CONCESSION[Math.min(round, CONCESSION.length) - 1] ?? 1;
  return Math.min(walkAway, roundDownTo10(walkAway * factor));
}

function requiredTerms(rules: SavedRules, listing: Listing, dailyRate: number): OfferTerms {
  return {
    dailyRate,
    // Never ask for a harsher deposit or a shorter window than the listing already printed.
    depositPct: Math.min(listing.depositPct, rules.maxDepositPct),
    nonRefundable: false,
    cancelHours: Math.max(listing.cancelHours, rules.minCancelHours),
    fees: []
  };
}

export function openingLine(seed: number, listing: Listing, brief: ShootBrief, plan: WalkAwayPlan): string {
  const notes = brief.notes ? ` Notes: "${brief.notes}"` : '';
  return `Coordinator: seeded run ${seed}. Dispatched ${listing.title} for ${brief.shootDays} day${brief.shootDays === 1 ? '' : 's'}, shoot in ${brief.daysUntilShoot} days. ${plan.reason}.${notes}`;
}

export const utilityCoordinatorStrategy: NegotiationStrategy = {
  id: 'utility-coordinator',
  decide(ctx: AgentView): AgentDecision {
    const plan = planWalkAway(ctx.listing, ctx.brief, ctx.rules, ctx.catalog);
    const target = targetForRound(plan.walkAway, ctx.round);
    const verdict: PolicyVerdict | null = ctx.verdict;
    const offer = ctx.lastVendorOffer;
    const scores: Record<string, number> = {
      cap: plan.cap,
      walkAway: plan.walkAway,
      batna: plan.batna ?? 0,
      target
    };

    if (!offer || !verdict) {
      return {
        action: 'counter',
        offer: requiredTerms(ctx.rules, ctx.listing, target),
        scores,
        reason: `Coordinator: opening target ${fmtMoney(target)}. ${plan.reason}.`
      };
    }

    const how = disposition(verdict, ctx.rules);
    const priceOk = offer.dailyRate <= plan.walkAway + 0.01;
    const atTarget = offer.dailyRate <= target + 0.01 || ctx.round >= ctx.maxRounds;

    if (how === 'blocked') {
      return {
        action: 'escalate',
        scores: { ...scores, vendorDaily: offer.dailyRate },
        reason: `Coordinator: blocked, so I will not hold funds. ${verdict.reasons.join(' ')}`
      };
    }

    if (how === 'auto_hold' && priceOk && atTarget) {
      return {
        action: 'hold',
        scores: { ...scores, vendorDaily: offer.dailyRate },
        reason: `Coordinator: ${fmtMoney(offer.dailyRate)}/day is at or under the ${fmtMoney(plan.walkAway)} walk-away and every rule passes. Placing a provisional hold.`
      };
    }

    if (how === 'needs_approval' && priceOk && atTarget && verdict.outcome === 'clear') {
      return {
        action: 'escalate',
        scores: { ...scores, vendorDaily: offer.dailyRate },
        reason: `Coordinator: ${fmtMoney(offer.dailyRate)}/day fits the rules, but auto-hold is off, so this waits for a person.`
      };
    }

    if (ctx.round >= ctx.maxRounds) {
      return {
        action: 'escalate',
        scores: { ...scores, vendorDaily: offer.dailyRate },
        reason: `Coordinator: stopping. Vendor is at ${fmtMoney(offer.dailyRate)}/day against a ${fmtMoney(plan.walkAway)} walk-away. ${verdict.reasons.join(' ')}`
      };
    }

    const counter = requiredTerms(ctx.rules, ctx.listing, target);
    return {
      action: 'counter',
      offer: counter,
      scores: { ...scores, vendorDaily: offer.dailyRate },
      reason: priceOk
        ? `Coordinator: target ${fmtMoney(target)} this round. ${plan.reason}. Terms are not ready to hold.`
        : `Coordinator: target ${fmtMoney(target)} this round. ${plan.reason}. Vendor ask ${fmtMoney(offer.dailyRate)} is above the walk-away, so I counter instead of accepting.`
    };
  }
};

/** Human "counter original terms": clean terms inside the rules, at the walk-away. */
export function cleanCounterOffer(
  listing: Listing,
  brief: ShootBrief,
  rules: SavedRules,
  catalog: Listing[]
): OfferTerms {
  const plan = planWalkAway(listing, brief, rules, catalog);
  return requiredTerms(rules, listing, plan.walkAway);
}
