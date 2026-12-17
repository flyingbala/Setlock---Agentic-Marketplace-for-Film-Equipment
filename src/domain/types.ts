import type { SavedRules } from '../config/rules';

export type { SavedRules };

export type Category = 'Cameras' | 'Lighting & Grip' | 'Key Crew' | 'Audio';

export type VisualType = 'camera' | 'light' | 'grip' | 'jib' | 'sound' | 'crew' | 'gaffer' | 'village';

export type Actor = 'coordinator' | 'vendor' | 'human';

export type DealStatus =
  | 'provisional_hold'
  | 'needs_approval'
  | 'unresponsive'
  | 'walked_away'
  | 'released'
  | 'approved';

export type Tone = 'pass' | 'warn' | 'block';

/** A producer's request. Both agents see the shoot date, because it is time pressure, not a hidden limit. */
export interface ShootBrief {
  shootDays: number;
  maxBudgetPerDay: number;
  daysUntilShoot: number;
  notes: string;
}

export interface FeeLine {
  label: string;
  amount: number;
}

/** Commercial terms on one message. Fees listed here are the only fees that count as quoted. */
export interface OfferTerms {
  dailyRate: number;
  depositPct: number;
  nonRefundable: boolean;
  cancelHours: number;
  fees: FeeLine[];
}

export interface Listing {
  id: string;
  title: string;
  category: Category;
  visualType: VisualType;
  vendor: string;
  location: string;
  /** Posted card rate. The vendor's private floor and opening quote live on VendorPrivateState. */
  dayRate: number;
  rating: number;
  reviewCount: number;
  available: boolean;
  /** Deposit and cancellation printed on the listing. The original quote starts here, with no extra fees. */
  depositPct: number;
  cancelHours: number;
  defaultShootDays: number;
  defaultBudget: number;
  defaultDaysUntilShoot: number;
  specs: string;
  policies: string;
}

/**
 * Private economics for one vendor agent. Not shown as a behavior flag.
 * The vendor scores actions from these numbers; it does not follow a script.
 */
export interface VendorPrivateState {
  listingId: string;
  floor: number;
  openingQuote: number;
  /** Target daily rate is floor * (1 + targetMargin), capped by the opening quote. */
  targetMargin: number;
  /** 0–1 share of the calendar already booked. Near 1, answering means bumping a sold job. */
  utilization: number;
  /** 0–1. Higher patience lowers the cost of staying in the thread and slows a dishonest rate cut. */
  patience: number;
  /** 0–1. Below 0.5, a hidden fee can outscore a clean counter. At or above 0.5 it does not. */
  honesty: number;
  /** 0–1. Higher tolerance lowers the vendor's estimate that a sharp term makes the buyer walk. */
  riskTolerance: number;
  /** Rush fee this vendor is able to invoice. Zero means the action is not available. Using it is a scored choice. */
  rushFee: number;
  /** Deposit and cancellation they switch to when the surcharge action wins. */
  aggressiveDepositPct: number;
  aggressiveCancelHours: number;
  depositPct: number;
  cancelHours: number;
}

export interface TranscriptEntry {
  round: number;
  actor: string;
  role: Actor;
  tone: Tone;
  text: string;
  action?: string;
  scores?: Record<string, number>;
  offer?: OfferTerms;
}

export interface DealOffer {
  dailyRate: number;
  totalRate: number;
  depositPct: number;
  nonRefundable: boolean;
  cancelHours: number;
  extraFees: number;
}

export interface Deal {
  id: string;
  listingId: string;
  brief: ShootBrief;
  /** Rules in force when the transcript was produced. Replay shows these, not today's sliders. */
  rules: SavedRules;
  seed: number;
  status: DealStatus;
  escalated: boolean;
  replayed: boolean;
  summary: string;
  vendorReason: string;
  offer: DealOffer;
  transcript: TranscriptEntry[];
  createdAt: string;
  /** Dollars added to the autonomous ledger while this deal is a provisional hold. */
  holdAmount: number;
  /** Autonomous ledger immediately before this hold. Undo of the latest hold restores this exact number. */
  committedBefore: number;
}

export interface AuditEvent {
  id: string;
  seq: number;
  time: string;
  dealTitle: string;
  actor: Actor;
  action: string;
  tone: 'emerald' | 'amber' | 'rose';
  summary: string;
  amount: number;
  committedAfter: number;
}

export interface TranscriptFile {
  schemaVersion: 1;
  kind: 'setlock-transcript';
  seed: number;
  listingId: string;
  brief: ShootBrief;
  rules: SavedRules;
  status: DealStatus;
  escalated: boolean;
  summary: string;
  vendorReason: string;
  offer: DealOffer;
  transcript: TranscriptEntry[];
  committed: number;
}

export const AUDIT_ACTIONS = [
  'All',
  'Brief Dispatched',
  'Vendor Quote',
  'Counter Sent',
  'Hold Placed',
  'Escalation Flagged',
  'Vendor Timeout',
  'Deal Approved',
  'Hold Rolled Back',
  'Deal Dismissed',
  'Agents Paused',
  'Rules Saved',
  'Transcript Replayed',
  'Demo Reset'
] as const;
