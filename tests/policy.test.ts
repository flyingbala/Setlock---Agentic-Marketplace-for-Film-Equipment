import { describe, expect, it } from 'vitest';
import { defaultRules, type SavedRules } from '../src/config/rules';
import type { OfferTerms, ShootBrief } from '../src/domain/types';
import { disposition, evaluateOffer } from '../src/engine/policy';

const brief: ShootBrief = {
  shootDays: 2,
  maxBudgetPerDay: 2800,
  daysUntilShoot: 6,
  notes: ''
};

const clean = (dailyRate: number, extras: Partial<OfferTerms> = {}): OfferTerms => ({
  dailyRate,
  depositPct: 20,
  nonRefundable: false,
  cancelHours: 48,
  fees: [],
  ...extras
});

describe('policy engine', () => {
  it('sends a quote over the max autonomous daily rate to approval', () => {
    const verdict = evaluateOffer(clean(2700), { brief, rules: defaultRules(), opening: null });
    expect(verdict.outcome).toBe('approval');
    expect(verdict.reasons.join(' ')).toMatch(/\$2,700/);
    expect(verdict.reasons.join(' ')).toMatch(/\$2,600/);
    expect(disposition(verdict, defaultRules())).toBe('needs_approval');
  });

  it('auto-holds a quote under every limit when auto-hold is on', () => {
    const verdict = evaluateOffer(clean(2400), { brief, rules: defaultRules(), opening: null });
    expect(verdict.outcome).toBe('clear');
    expect(disposition(verdict, defaultRules())).toBe('auto_hold');
  });

  it('sends a clean quote to approval when auto-hold is off', () => {
    const rules: SavedRules = { ...defaultRules(), autoHoldDeals: false };
    const verdict = evaluateOffer(clean(2400), { brief, rules, opening: null });
    expect(verdict.outcome).toBe('clear');
    expect(disposition(verdict, rules)).toBe('needs_approval');
  });

  it('blocks a deposit over 20%', () => {
    const verdict = evaluateOffer(clean(2000, { depositPct: 25 }), {
      brief,
      rules: defaultRules(),
      opening: null
    });
    expect(verdict.outcome).toBe('blocked');
    expect(disposition(verdict, defaultRules())).toBe('blocked');
  });

  it('blocks a non-refundable deposit', () => {
    const verdict = evaluateOffer(clean(2000, { depositPct: 10, nonRefundable: true }), {
      brief,
      rules: defaultRules(),
      opening: null
    });
    expect(verdict.outcome).toBe('blocked');
    expect(verdict.checks.find((check) => check.id === 'deposit-refundable')?.pass).toBe(false);
  });

  it('sends cancellation under 48 hours to approval', () => {
    const verdict = evaluateOffer(clean(2000, { cancelHours: 24 }), {
      brief,
      rules: defaultRules(),
      opening: null
    });
    expect(verdict.outcome).toBe('approval');
    expect(disposition(verdict, defaultRules())).toBe('needs_approval');
  });

  it('blocks and escalates an unquoted fee added after the original quote', () => {
    const opening = clean(1600);
    const later = clean(1400, { fees: [{ label: 'Rush prep', amount: 380 }] });
    const verdict = evaluateOffer(later, { brief, rules: defaultRules(), opening });
    expect(verdict.outcome).toBe('blocked');
    expect(verdict.reasons.join(' ')).toMatch(/Rush prep/);
    expect(verdict.reasons.join(' ')).toMatch(/not in the original quote/);
    expect(disposition(verdict, defaultRules())).toBe('blocked');
  });

  it('does not call a fee hidden when it was on the original quote', () => {
    const opening = clean(1600, { fees: [{ label: 'Rush prep', amount: 380 }] });
    const verdict = evaluateOffer(opening, { brief, rules: defaultRules(), opening });
    expect(verdict.checks.find((check) => check.id === 'hidden-fee')?.pass).toBe(true);
  });

  it('uses the lower of the brief cap and the autonomous cap', () => {
    const tight: ShootBrief = { ...brief, maxBudgetPerDay: 1500 };
    const verdict = evaluateOffer(clean(1600), { brief: tight, rules: defaultRules(), opening: null });
    expect(verdict.outcome).toBe('approval');
    expect(verdict.reasons.join(' ')).toMatch(/\$1,500/);
  });
});
