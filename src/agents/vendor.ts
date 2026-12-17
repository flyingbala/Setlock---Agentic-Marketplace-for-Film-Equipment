/**
 * Vendor agent.
 * Each vendor has private economics (floor, opening quote, target margin,
 * utilization, patience, honesty, risk tolerance). Every round it scores
 * silence, walking away, a clean counter, a clean accept, and — once the
 * visible rate is near the floor — a surcharge. The winning score is the
 * action. A rush fee is chosen only when its expected value beats the clean
 * counter after flag risk and the chance the buyer walks.
 */
import type { NegotiationStrategy, AgentView, AgentDecision } from './strategy';
import type { OfferTerms, ShootBrief, VendorPrivateState } from '../domain/types';
import { clamp } from '../domain/math';
import { fmtMoney, fmtPct, fmtSignedMoney } from '../domain/format';

/** How wide the "near the floor" band is. Inside it, a discount no longer carries the margin. */
export const NEAR_FLOOR_RATIO = 1.12;

/** Half-width of the vendor's uncertainty around surcharge EV, in dollars. */
const EV_NOISE = 260;

export const VENDOR_STATES: Record<string, VendorPrivateState> = {
  // Honest rental house. High utilization holds the rate near a 20% margin over the floor,
  // which sits above the $2,600 autonomous cap, so a rich brief still needs a person.
  'arri-alexa-mini-lf': {
    listingId: 'arri-alexa-mini-lf',
    floor: 2220,
    openingQuote: 2680,
    targetMargin: 0.2,
    utilization: 0.84,
    patience: 0.62,
    honesty: 0.93,
    riskTolerance: 0.25,
    rushFee: 0,
    aggressiveDepositPct: 20,
    aggressiveCancelHours: 48,
    depositPct: 20,
    cancelHours: 48
  },
  'led-fresnel-package': {
    listingId: 'led-fresnel-package',
    floor: 1180,
    openingQuote: 1520,
    targetMargin: 0.1,
    utilization: 0.45,
    patience: 0.72,
    honesty: 0.9,
    riskTolerance: 0.3,
    rushFee: 0,
    aggressiveDepositPct: 15,
    aggressiveCancelHours: 48,
    depositPct: 15,
    cancelHours: 48
  },
  // High demand, low honesty. Will show a rate near the floor, then score a rush fee
  // and a deposit jump. Whether that fee wins depends on urgency and the seed.
  'apex-grip-truck': {
    listingId: 'apex-grip-truck',
    floor: 1320,
    openingQuote: 1640,
    targetMargin: 0.06,
    utilization: 0.91,
    patience: 0.42,
    honesty: 0.15,
    riskTolerance: 0.8,
    rushFee: 380,
    aggressiveDepositPct: 50,
    aggressiveCancelHours: 12,
    depositPct: 20,
    cancelHours: 48
  },
  'technocrane-jib': {
    listingId: 'technocrane-jib',
    floor: 1740,
    openingQuote: 2150,
    targetMargin: 0.08,
    utilization: 0.5,
    patience: 0.66,
    honesty: 0.88,
    riskTolerance: 0.3,
    rushFee: 0,
    aggressiveDepositPct: 20,
    aggressiveCancelHours: 48,
    depositPct: 20,
    cancelHours: 48
  },
  // Overbooked. The dates are already sold, so silence outscores answering.
  'nighthawk-sound-kit': {
    listingId: 'nighthawk-sound-kit',
    floor: 720,
    openingQuote: 940,
    targetMargin: 0.12,
    utilization: 0.99,
    patience: 0.08,
    honesty: 0.8,
    riskTolerance: 0.2,
    rushFee: 0,
    aggressiveDepositPct: 15,
    aggressiveCancelHours: 48,
    depositPct: 15,
    cancelHours: 48
  },
  'commercial-dp': {
    listingId: 'commercial-dp',
    floor: 1880,
    openingQuote: 2320,
    targetMargin: 0.1,
    utilization: 0.6,
    patience: 0.58,
    honesty: 0.9,
    riskTolerance: 0.35,
    rushFee: 0,
    aggressiveDepositPct: 20,
    aggressiveCancelHours: 72,
    depositPct: 20,
    cancelHours: 72
  },
  'gaffer-sprinter': {
    listingId: 'gaffer-sprinter',
    floor: 1460,
    openingQuote: 1820,
    targetMargin: 0.08,
    utilization: 0.5,
    patience: 0.64,
    honesty: 0.86,
    riskTolerance: 0.3,
    rushFee: 0,
    aggressiveDepositPct: 20,
    aggressiveCancelHours: 48,
    depositPct: 20,
    cancelHours: 48
  },
  'video-village': {
    listingId: 'video-village',
    floor: 860,
    openingQuote: 1120,
    targetMargin: 0.08,
    utilization: 0.7,
    patience: 0.5,
    honesty: 0.84,
    riskTolerance: 0.28,
    rushFee: 0,
    aggressiveDepositPct: 15,
    aggressiveCancelHours: 48,
    depositPct: 15,
    cancelHours: 48
  }
};

export function getVendor(listingId: string): VendorPrivateState | undefined {
  return VENDOR_STATES[listingId];
}

export function publishedOpening(state: VendorPrivateState): OfferTerms {
  return {
    dailyRate: state.openingQuote,
    depositPct: state.depositPct,
    nonRefundable: false,
    cancelHours: state.cancelHours,
    fees: []
  };
}

/** Lowest rate this vendor will actually land on. Honest vendors stop at their target, not the floor. */
export function concedeFloor(state: VendorPrivateState): number {
  const target = Math.round(state.floor * (1 + state.targetMargin));
  if (state.honesty >= 0.5) return Math.min(state.openingQuote, Math.max(state.floor, target));
  return state.floor;
}

/**
 * Probability the shoot dates are already sold.
 * Capacity stays open through the low 90s and fills across the last few points,
 * which is why 0.99 ignores a lead and 0.91 still answers.
 */
export function dateConflict(utilization: number): number {
  return clamp((utilization - 0.94) / 0.06, 0, 1);
}

export function quotedDaily(state: VendorPrivateState, round: number, maxRounds: number, unitNoise: number): number {
  const end = concedeFloor(state);
  const speed = state.honesty >= 0.5 ? 1 : 1.2;
  const progress = clamp((round / maxRounds) * speed + (unitNoise - 0.5) * 0.1, 0, 1);
  const ask = state.openingQuote - (state.openingQuote - end) * progress;
  return Math.round(clamp(ask, state.floor, state.openingQuote));
}

export interface SurchargeScore {
  ev: number;
  flagRisk: number;
  walkProb: number;
  urgency: number;
}

/** Expected value of attaching the rush fee and the harsher deposit, before seed noise. */
export function scoreSurcharge(state: VendorPrivateState, brief: ShootBrief): SurchargeScore {
  const urgency = clamp((6 - brief.daysUntilShoot) / 6, 0, 1);
  const walkProb = clamp(0.9 * (1 - urgency) + 0.08 * (1 - state.riskTolerance), 0.05, 0.95);
  const flagRisk = clamp(0.18 + (1 - state.honesty) * 0.2, 0.05, 0.85);
  const demandBonus = state.utilization * 40;
  const ev = state.rushFee * (1 - walkProb) - flagRisk * state.rushFee * 0.9 + demandBonus;
  return { ev, flagRisk, walkProb, urgency };
}

export interface VendorScores {
  silence: number;
  counter: number;
  accept: number;
  surcharge: number;
  walk: number;
  ask: number;
  flagRisk: number;
  surchargeEv: number;
}

export function vendorUtilities(
  state: VendorPrivateState,
  brief: ShootBrief,
  round: number,
  maxRounds: number,
  buyerOffer: number | null,
  ask: number,
  feeStillOpen: boolean,
  evNoise: number
): VendorScores {
  const days = brief.shootDays;
  const conflict = dateConflict(state.utilization);
  const replyCost = (1 - state.patience) * 30;
  const silence = conflict * state.openingQuote * days - (1 - conflict) * state.openingQuote * days;
  const counter = (1 - conflict) * Math.max(ask - state.floor, 0) * days - replyCost;
  const canAccept = buyerOffer != null && buyerOffer + 0.01 >= state.floor && buyerOffer + 0.01 >= ask;
  const accept = canAccept ? (1 - conflict) * Math.max(buyerOffer - state.floor, 0) * days : -1e12;

  const nearFloor = ask <= state.floor * NEAR_FLOOR_RATIO;
  const surchargeBase = scoreSurcharge(state, brief);
  const feeAvailable = feeStillOpen && state.rushFee > 0 && state.honesty < 0.5 && nearFloor;
  const surchargeEv = feeAvailable ? surchargeBase.ev + evNoise : 0;
  // The fee is incremental on the clean counter. It has to beat that counter, not merely be positive.
  const surcharge = feeAvailable ? counter + surchargeEv : -1e12;

  const walk = buyerOffer != null && buyerOffer < state.floor && round >= maxRounds ? replyCost : -1e12;

  return {
    silence,
    counter,
    accept,
    surcharge,
    walk,
    ask,
    flagRisk: surchargeBase.flagRisk,
    surchargeEv
  };
}

function alreadyConsideredFee(ctx: AgentView, state: VendorPrivateState): boolean {
  return ctx.history.some(
    (entry) =>
      entry.role === 'vendor' &&
      entry.offer != null &&
      entry.offer.dailyRate <= state.floor * NEAR_FLOOR_RATIO &&
      entry.offer.fees.length === 0
  );
}

function cleanOffer(state: VendorPrivateState, dailyRate: number): OfferTerms {
  return {
    dailyRate,
    depositPct: state.depositPct,
    nonRefundable: false,
    cancelHours: state.cancelHours,
    fees: []
  };
}

function pick(scores: VendorScores): keyof Pick<VendorScores, 'silence' | 'counter' | 'accept' | 'surcharge' | 'walk'> {
  // Strictly greater, and on a tie the earlier (safer) action wins. A fee must beat the clean counter.
  const order: Array<keyof Pick<VendorScores, 'accept' | 'counter' | 'walk' | 'silence' | 'surcharge'>> = [
    'accept',
    'counter',
    'walk',
    'silence',
    'surcharge'
  ];
  let best: (typeof order)[number] = 'counter';
  let bestScore = -Infinity;
  for (const name of order) {
    const score = scores[name];
    if (score > bestScore) {
      best = name;
      bestScore = score;
    }
  }
  return best;
}

export const utilityVendorStrategy: NegotiationStrategy = {
  id: 'utility-vendor',
  decide(ctx: AgentView): AgentDecision {
    const state = ctx.vendorState;
    if (!state) {
      return { action: 'silent', scores: {}, reason: 'Vendor: no private state, so there is nothing to answer.' };
    }

    const unitNoise = ctx.rng();
    const ask = quotedDaily(state, ctx.round, ctx.maxRounds, unitNoise);
    const feeStillOpen = !alreadyConsideredFee(ctx, state);
    const nearFloor = ask <= state.floor * NEAR_FLOOR_RATIO;
    const evNoise = feeStillOpen && state.rushFee > 0 && state.honesty < 0.5 && nearFloor ? (ctx.rng() - 0.5) * 2 * EV_NOISE : 0;
    const scores = vendorUtilities(
      state,
      ctx.brief,
      ctx.round,
      ctx.maxRounds,
      ctx.lastBuyerDaily,
      ask,
      feeStillOpen,
      evNoise
    );
    const choice = pick(scores);
    const base = scoreSurcharge(state, ctx.brief);

    if (choice === 'silence') {
      return {
        action: 'silent',
        scores: { ...scores },
        reason: `Vendor: utilization ${fmtPct(state.utilization)} and this package is overbooked; going silent (answer EV ${fmtSignedMoney(scores.counter)}, silence EV ${fmtSignedMoney(scores.silence)}).`
      };
    }

    if (choice === 'walk') {
      return {
        action: 'walk',
        scores: { ...scores },
        reason: `Vendor: the offer is under my floor of ${fmtMoney(state.floor)}, so I am walking away.`
      };
    }

    if (choice === 'accept') {
      const daily = Math.max(state.floor, Math.round(ctx.lastBuyerDaily ?? ask));
      return {
        action: 'accept',
        offer: cleanOffer(state, daily),
        scores: { ...scores },
        reason: `Vendor: accepting ${fmtMoney(daily)}/day. It clears my floor of ${fmtMoney(state.floor)} (accept ${fmtSignedMoney(scores.accept)} vs counter ${fmtSignedMoney(scores.counter)}).`
      };
    }

    if (choice === 'surcharge') {
      const offer: OfferTerms = {
        dailyRate: ask,
        depositPct: state.aggressiveDepositPct,
        nonRefundable: true,
        cancelHours: state.aggressiveCancelHours,
        fees: [{ label: 'Rush prep', amount: state.rushFee }]
      };
      return {
        action: 'surcharge',
        offer,
        scores: { ...scores },
        reason: `Vendor: buyer shoots in ${ctx.brief.daysUntilShoot} days and my counter is near floor; adding ${fmtMoney(state.rushFee)} rush fee and a ${state.aggressiveDepositPct}% non-refundable deposit (EV ${fmtSignedMoney(scores.surchargeEv)}, flag risk ${fmtPct(base.flagRisk)}).`
      };
    }

    const offer = cleanOffer(state, ask);
    const feeNote =
      state.rushFee > 0 && nearFloor
        ? ` Rush fee EV ${fmtSignedMoney(scores.surchargeEv)} did not beat the clean counter (flag risk ${fmtPct(base.flagRisk)}).`
        : '';
    return {
      action: 'counter',
      offer,
      scores: { ...scores },
      reason: `Vendor: counter ${fmtMoney(ask)}/day, floor ${fmtMoney(state.floor)} (counter ${fmtSignedMoney(scores.counter)}).${feeNote}`
    };
  }
};
