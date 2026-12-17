/**
 * Saved Rules defaults.
 *
 * These are product assumptions for this prototype, not verified market
 * statistics. The policy engine reads them as the producer's autonomous
 * authority. A human can tighten or loosen them in Saved Rules.
 */

/** Above a typical camera-package day, a human should look before anyone holds funds. */
export const DEFAULT_MAX_AUTONOMOUS_DAILY_RATE = 2600;

/**
 * A refundable deposit around a fifth of the rental is a common LA rental-house
 * practice in this product. It caps exposure if the shoot moves.
 */
export const DEFAULT_MAX_DEPOSIT_PCT = 20;

/**
 * Two days of free cancellation matches a typical rental window in this product
 * and leaves room for weather or a location change.
 */
export const DEFAULT_MIN_CANCEL_HOURS = 48;

/** When this is off, even a clean quote waits for a person. */
export const DEFAULT_AUTO_HOLD = true;

/** How long the coordinator waits for a vendor message before stopping with $0 held. */
export const RESPONSE_DEADLINE_MS = 8000;

/** Rounds in one dispatch. The vendor's choice each round is scored, not scripted to a round number. */
export const MAX_ROUNDS = 4;

/**
 * Default PRNG seed. The same seed, brief, and rules reproduce the same transcript.
 * Chosen so the Apex demo (urgent brief) adds a rush fee. Other seeds can decline it.
 */
export const DEFAULT_SEED = 260017;

export interface SavedRules {
  maxAutonomousDailyRate: number;
  maxDepositPct: number;
  minCancelHours: number;
  autoHoldDeals: boolean;
}

export function defaultRules(): SavedRules {
  return {
    maxAutonomousDailyRate: DEFAULT_MAX_AUTONOMOUS_DAILY_RATE,
    maxDepositPct: DEFAULT_MAX_DEPOSIT_PCT,
    minCancelHours: DEFAULT_MIN_CANCEL_HOURS,
    autoHoldDeals: DEFAULT_AUTO_HOLD
  };
}

/** The daily rate the coordinator may hold without a person: the lower of the brief and the saved cap. */
export function autonomousDailyCap(maxBudgetPerDay: number, rules: SavedRules): number {
  return Math.min(maxBudgetPerDay, rules.maxAutonomousDailyRate);
}
