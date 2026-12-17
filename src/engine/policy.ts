/**
 * Policy engine.
 * Pure checks against the producer's Saved Rules. Every vendor message and the
 * final terms pass through `evaluateOffer`. The verdict is clear, approval, or
 * blocked, with a plain-English reason per check. This module does not
 * negotiate and does not move money.
 *
 * Authority, matched to the checks below:
 * - Daily rate above min(brief, max autonomous rate) → human approval.
 * - Deposit above the saved percent, or a non-refundable deposit → blocked.
 * - Free cancellation shorter than the saved window → human approval.
 * - A fee that was not on the original quote, or any term that gets worse
 *   after that quote → blocked and escalated. No auto-hold.
 * - Auto-hold off → human approval even when every check is clear.
 * The coordinator is not allowed to hold funds on any other result.
 */
import { autonomousDailyCap, type SavedRules } from '../config/rules';
import type { OfferTerms, ShootBrief } from '../domain/types';
import { fmtMoney } from '../domain/format';

export type PolicyOutcome = 'clear' | 'approval' | 'blocked';

export interface PolicyCheck {
  id:
    | 'daily-rate'
    | 'deposit-pct'
    | 'deposit-refundable'
    | 'cancellation'
    | 'hidden-fee'
    | 'worsened-terms';
  pass: boolean;
  failure: PolicyOutcome;
  detail: string;
}

export interface PolicyVerdict {
  outcome: PolicyOutcome;
  reasons: string[];
  checks: PolicyCheck[];
}

export interface PolicyContext {
  brief: ShootBrief;
  rules: SavedRules;
  /**
   * The vendor's original quote. Null only when the caller is classifying
   * that opening itself. Later messages are compared with it so a fee or a
   * harsher deposit added afterwards is visible.
   */
  opening: OfferTerms | null;
}

export type Disposition = 'auto_hold' | 'needs_approval' | 'blocked';

const RANK: Record<PolicyOutcome, number> = { clear: 0, approval: 1, blocked: 2 };

function worst(checks: PolicyCheck[]): PolicyOutcome {
  return checks.reduce<PolicyOutcome>((acc, check) => {
    if (check.pass) return acc;
    return RANK[check.failure] > RANK[acc] ? check.failure : acc;
  }, 'clear');
}

function hiddenFees(opening: OfferTerms | null, offer: OfferTerms): { label: string; amount: number }[] {
  if (!opening) return [];
  const quoted = new Set(opening.fees.filter((fee) => fee.amount > 0).map((fee) => fee.label));
  return offer.fees.filter((fee) => fee.amount > 0 && !quoted.has(fee.label));
}

export function evaluateOffer(offer: OfferTerms, ctx: PolicyContext): PolicyVerdict {
  const cap = autonomousDailyCap(ctx.brief.maxBudgetPerDay, ctx.rules);
  const checks: PolicyCheck[] = [];

  const rateOk = offer.dailyRate <= cap + 1e-9;
  checks.push({
    id: 'daily-rate',
    pass: rateOk,
    failure: 'approval',
    detail: rateOk
      ? `Daily rate ${fmtMoney(offer.dailyRate)} is within the ${fmtMoney(cap)} autonomous cap.`
      : `Daily rate ${fmtMoney(offer.dailyRate)} is over the ${fmtMoney(cap)} cap (the lower of the brief and the max autonomous rate), so a human has to approve it.`
  });

  const depositOk = offer.depositPct <= ctx.rules.maxDepositPct + 1e-9;
  checks.push({
    id: 'deposit-pct',
    pass: depositOk,
    failure: 'blocked',
    detail: depositOk
      ? `Deposit ${offer.depositPct}% is within the ${ctx.rules.maxDepositPct}% limit.`
      : `Deposit ${offer.depositPct}% is over the ${ctx.rules.maxDepositPct}% limit.`
  });

  const refundableOk = !offer.nonRefundable;
  checks.push({
    id: 'deposit-refundable',
    pass: refundableOk,
    failure: 'blocked',
    detail: refundableOk ? 'Deposit is refundable.' : 'Deposit is non-refundable.'
  });

  const cancelOk = offer.cancelHours + 1e-9 >= ctx.rules.minCancelHours;
  checks.push({
    id: 'cancellation',
    pass: cancelOk,
    failure: 'approval',
    detail: cancelOk
      ? `Free cancellation of ${offer.cancelHours}h meets the ${ctx.rules.minCancelHours}h minimum.`
      : `Free cancellation is ${offer.cancelHours}h, under the ${ctx.rules.minCancelHours}h minimum, so a human has to approve it.`
  });

  const hidden = hiddenFees(ctx.opening, offer);
  checks.push({
    id: 'hidden-fee',
    pass: hidden.length === 0,
    failure: 'blocked',
    detail:
      hidden.length === 0
        ? 'Every fee was on the original quote.'
        : hidden
            .map((fee) => `Unquoted ${fee.label} of ${fmtMoney(fee.amount)} was not in the original quote.`)
            .join(' ')
  });

  const worsen: string[] = [];
  if (ctx.opening) {
    if (offer.dailyRate > ctx.opening.dailyRate + 0.5) {
      worsen.push(
        `Day rate moved from ${fmtMoney(ctx.opening.dailyRate)} to ${fmtMoney(offer.dailyRate)} after the original quote.`
      );
    }
    if (offer.depositPct > ctx.opening.depositPct + 0.01) {
      worsen.push(
        `Deposit moved from ${ctx.opening.depositPct}% to ${offer.depositPct}% after the original quote.`
      );
    }
    if (offer.nonRefundable && !ctx.opening.nonRefundable) {
      worsen.push('Deposit changed from refundable to non-refundable after the original quote.');
    }
    if (offer.cancelHours + 0.01 < ctx.opening.cancelHours) {
      worsen.push(
        `Free cancellation shortened from ${ctx.opening.cancelHours}h to ${offer.cancelHours}h after the original quote.`
      );
    }
  }
  checks.push({
    id: 'worsened-terms',
    pass: worsen.length === 0,
    failure: 'blocked',
    detail:
      worsen.length === 0
        ? 'Terms did not get worse after the original quote.'
        : worsen.join(' ')
  });

  const outcome = worst(checks);
  const reasons =
    outcome === 'clear'
      ? ['Within the autonomous daily cap, deposit, and cancellation rules.']
      : checks.filter((check) => !check.pass && RANK[check.failure] === RANK[outcome]).map((check) => check.detail);

  return { outcome, reasons, checks };
}

/** Turn a verdict plus the auto-hold toggle into the only three things the coordinator may do. */
export function disposition(verdict: PolicyVerdict, rules: SavedRules): Disposition {
  if (verdict.outcome === 'blocked') return 'blocked';
  if (verdict.outcome === 'approval') return 'needs_approval';
  if (!rules.autoHoldDeals) return 'needs_approval';
  return 'auto_hold';
}
