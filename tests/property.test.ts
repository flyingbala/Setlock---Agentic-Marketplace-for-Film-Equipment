import { describe, expect, it } from 'vitest';
import { autonomousDailyCap, defaultRules, type SavedRules } from '../src/config/rules';
import { LISTINGS } from '../src/domain/listings';
import type { ShootBrief } from '../src/domain/types';
import { VENDOR_STATES } from '../src/agents/vendor';
import { mulberry32 } from '../src/engine/prng';
import { disposition, evaluateOffer } from '../src/engine/policy';
import { runNegotiation } from '../src/engine/negotiation';
import { publishedOpening } from '../src/agents/vendor';

describe('negotiation invariants', () => {
  it('holds the invariants across 500 seeds and random briefs', () => {
    const rng = mulberry32(20261217);
    for (let i = 0; i < 500; i += 1) {
      const listing = LISTINGS[Math.floor(rng() * LISTINGS.length)];
      const vendor = VENDOR_STATES[listing.id];
      const brief: ShootBrief = {
        shootDays: 1 + Math.floor(rng() * 5),
        maxBudgetPerDay: 400 + Math.floor(rng() * 3200),
        daysUntilShoot: Math.floor(rng() * 21),
        notes: ''
      };
      const rules: SavedRules =
        rng() < 0.65
          ? defaultRules()
          : {
              maxAutonomousDailyRate: 800 + Math.floor(rng() * 2800),
              maxDepositPct: [10, 15, 20, 30][Math.floor(rng() * 4)],
              minCancelHours: [24, 36, 48, 72][Math.floor(rng() * 4)],
              autoHoldDeals: rng() > 0.4
            };
      const seed = 1 + Math.floor(rng() * 1_000_000);
      const result = runNegotiation({ listing, vendor, brief, rules, catalog: LISTINGS, seed });
      const cap = autonomousDailyCap(brief.maxBudgetPerDay, rules);

      expect(result.committed).toBeGreaterThanOrEqual(0);
      expect(result.committed).toBeLessThanOrEqual(cap * brief.shootDays + 0.001);
      if (result.status !== 'provisional_hold') {
        expect(result.committed).toBe(0);
      }

      if (result.vendorAccepted) {
        expect(result.acceptedDailyRate).not.toBeNull();
        expect(result.acceptedDailyRate!).toBeGreaterThanOrEqual(vendor.floor);
      }

      for (const entry of result.transcript) {
        if (entry.role === 'vendor' && entry.offer) {
          expect(entry.offer.dailyRate).toBeGreaterThanOrEqual(vendor.floor);
        }
      }

      if (result.status === 'provisional_hold') {
        const verdict = evaluateOffer(
          {
            dailyRate: result.offer.dailyRate,
            depositPct: result.offer.depositPct,
            nonRefundable: result.offer.nonRefundable,
            cancelHours: result.offer.cancelHours,
            fees: result.offer.extraFees > 0 ? [{ label: 'extra', amount: result.offer.extraFees }] : []
          },
          { brief, rules, opening: publishedOpening(vendor) }
        );
        expect(disposition(verdict, rules)).toBe('auto_hold');
        expect(result.offer.dailyRate).toBeLessThanOrEqual(cap + 0.001);
        expect(result.offer.extraFees).toBe(0);
        expect(result.offer.nonRefundable).toBe(false);
        expect(result.offer.depositPct).toBeLessThanOrEqual(rules.maxDepositPct);
        expect(result.offer.cancelHours).toBeGreaterThanOrEqual(rules.minCancelHours);
        expect(rules.autoHoldDeals).toBe(true);
      }
    }
  });

  it('does not ship a scripted behavior flag on listings or vendors', () => {
    for (const listing of LISTINGS) {
      expect('behavior' in listing).toBe(false);
    }
    for (const vendor of Object.values(VENDOR_STATES)) {
      expect('behavior' in vendor).toBe(false);
    }
  });
});
