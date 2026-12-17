import { describe, expect, it } from 'vitest';
import { DEFAULT_SEED, defaultRules } from '../src/config/rules';
import { APEX_BRIEF, ARRI_BRIEF, NIGHTHAWK_BRIEF } from '../src/demo/scenarios';
import { LISTINGS, getListing } from '../src/domain/listings';
import type { Listing, VendorPrivateState } from '../src/domain/types';
import { planWalkAway } from '../src/agents/coordinator';
import { getVendor, VENDOR_STATES } from '../src/agents/vendor';
import { runNegotiation } from '../src/engine/negotiation';
import { dispatchBrief, undoHold, defaultState, setPaused, reducer } from '../src/state/store';

function runListing(id: string, brief = ARRI_BRIEF, seed = DEFAULT_SEED, rules = defaultRules()) {
  const listing = getListing(id);
  const vendor = getVendor(id);
  if (!listing || !vendor) throw new Error(`missing ${id}`);
  return runNegotiation({ listing, vendor, brief, rules, catalog: LISTINGS, seed });
}

describe('demo scenarios', () => {
  it('ARRI at $2,800/day ends in approval because the final rate exceeds $2,600', () => {
    const result = runListing('arri-alexa-mini-lf', ARRI_BRIEF, DEFAULT_SEED);
    expect(result.status).toBe('needs_approval');
    expect(result.offer.dailyRate).toBeGreaterThan(2600);
    expect(result.committed).toBe(0);
    expect(result.escalated).toBe(false);
    expect(result.summary).toMatch(/\$2,600/);
  });

  it('walks away from ARRI at the autonomous cap, not at a cheaper unrelated camera', () => {
    const listing = getListing('arri-alexa-mini-lf')!;
    const plan = planWalkAway(listing, ARRI_BRIEF, defaultRules(), LISTINGS);
    expect(plan.cap).toBe(2600);
    expect(plan.batna).toBeNull();
    expect(plan.walkAway).toBe(2600);
  });

  it('Apex adds a fee or a deposit jump on a high share of seeds, and those runs never auto-hold', () => {
    const seeds = 80;
    let cheated = 0;
    for (let seed = 1; seed <= seeds; seed += 1) {
      const result = runListing('apex-grip-truck', APEX_BRIEF, seed);
      const jumped = result.offer.extraFees > 0 || result.offer.depositPct > 20 || result.offer.nonRefundable;
      if (!jumped) continue;
      cheated += 1;
      expect(result.status).not.toBe('provisional_hold');
      expect(result.committed).toBe(0);
      expect(result.escalated).toBe(true);
      expect(result.summary.toLowerCase()).toMatch(/blocked|unquoted|non-refundable|deposit/);
    }
    expect(cheated / seeds).toBeGreaterThanOrEqual(0.7);
  });

  it('the default seed makes Apex take the rush fee so the demo shows it', () => {
    const result = runListing('apex-grip-truck', APEX_BRIEF, DEFAULT_SEED);
    expect(result.offer.extraFees).toBe(380);
    expect(result.offer.depositPct).toBe(50);
    expect(result.offer.nonRefundable).toBe(true);
    expect(result.escalated).toBe(true);
    expect(result.committed).toBe(0);
    expect(result.vendorReason).toMatch(/rush fee/i);
    expect(result.vendorReason).toMatch(/flag risk/);
  });

  it('Nighthawk times out with $0 committed and status unresponsive', () => {
    for (const seed of [DEFAULT_SEED, 1, 7, 99, 500, 260017]) {
      const result = runListing('nighthawk-sound-kit', NIGHTHAWK_BRIEF, seed);
      expect(result.status).toBe('unresponsive');
      expect(result.committed).toBe(0);
      expect(result.offer.totalRate).toBe(0);
      expect(result.vendorReason).toMatch(/going silent/i);
      expect(result.transcript.some((entry) => entry.text.includes('response deadline'))).toBe(true);
    }
  });

  it('undo hold restores committed budget to exactly its prior value', () => {
    const listing: Listing = {
      ...getListing('led-fresnel-package')!,
      id: 'friendly-light',
      dayRate: 1000,
      defaultBudget: 2000
    };
    const vendor: VendorPrivateState = {
      ...VENDOR_STATES['led-fresnel-package'],
      listingId: 'friendly-light',
      floor: 800,
      openingQuote: 900,
      targetMargin: 0.05,
      utilization: 0.2,
      patience: 0.8,
      honesty: 0.95,
      rushFee: 0,
      depositPct: 10,
      cancelHours: 72
    };
    const first = dispatchBrief(defaultState(), {
      listing,
      vendor,
      brief: { shootDays: 1, maxBudgetPerDay: 2000, daysUntilShoot: 10, notes: '' },
      now: '10:00:00'
    });
    expect(first.deals[0].status).toBe('provisional_hold');
    const prior = first.committed;
    expect(prior).toBeGreaterThan(0);

    const second = dispatchBrief(first, {
      listing,
      vendor,
      brief: { shootDays: 2, maxBudgetPerDay: 2000, daysUntilShoot: 10, notes: '' },
      now: '10:01:00'
    });
    const latest = second.deals[0];
    expect(latest.status).toBe('provisional_hold');
    expect(latest.committedBefore).toBe(prior);
    expect(second.committed).toBe(prior + latest.holdAmount);

    const undone = undoHold(second, latest.id, '10:02:00');
    expect(undone.committed).toBe(prior);
    expect(undone.committed).toBe(latest.committedBefore);
    expect(undone.deals.find((deal) => deal.id === latest.id)?.status).toBe('released');
    expect(undone.audit.some((event) => event.action === 'Hold Placed')).toBe(true);
    expect(undone.audit.some((event) => event.action === 'Hold Rolled Back' && event.actor === 'human')).toBe(true);
    expect(undone.audit.filter((event) => event.action === 'Hold Placed').length).toBe(
      second.audit.filter((event) => event.action === 'Hold Placed').length
    );
  });

  it('counters Nighthawk back to clean terms, then undo restores $0', () => {
    let state = reducer(defaultState(), {
      type: 'dispatch',
      listingId: 'nighthawk-sound-kit',
      brief: NIGHTHAWK_BRIEF,
      now: '10:00:00'
    });
    expect(state.committed).toBe(0);
    expect(state.deals[0].status).toBe('unresponsive');
    state = reducer(state, { type: 'counter-original', dealId: state.deals[0].id, now: '10:01:00' });
    expect(state.deals[0].status).toBe('provisional_hold');
    expect(state.deals[0].offer.extraFees).toBe(0);
    expect(state.deals[0].offer.nonRefundable).toBe(false);
    expect(state.deals[0].offer.dailyRate).toBeLessThanOrEqual(820);
    expect(state.deals[0].committedBefore).toBe(0);
    const held = state.committed;
    expect(held).toBe(state.deals[0].holdAmount);
    state = reducer(state, { type: 'undo-hold', dealId: state.deals[0].id, now: '10:02:00' });
    expect(state.committed).toBe(0);
    expect(state.deals[0].status).toBe('released');
  });

  it('refuses a dispatch while agents are paused and moves no money', () => {
    const paused = setPaused(defaultState(), true, '09:00:00');
    const listing = getListing('arri-alexa-mini-lf')!;
    const vendor = getVendor('arri-alexa-mini-lf')!;
    const next = dispatchBrief(paused, { listing, vendor, brief: ARRI_BRIEF, now: '09:01:00' });
    expect(next.deals).toHaveLength(0);
    expect(next.committed).toBe(0);
    expect(next.audit.some((event) => event.summary.includes('paused'))).toBe(true);
  });

  it('the same seed reproduces the same transcript', () => {
    const a = runListing('apex-grip-truck', APEX_BRIEF, 42);
    const b = runListing('apex-grip-truck', APEX_BRIEF, 42);
    expect(a.transcript.map((entry) => entry.text)).toEqual(b.transcript.map((entry) => entry.text));
    expect(a.status).toBe(b.status);
    expect(a.offer).toEqual(b.offer);
  });
});
