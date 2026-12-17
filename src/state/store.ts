/**
 * Demo state.
 * Rules, deals, the audit log, the seed, and the pause switch persist in
 * localStorage under schema version 1. The autonomous ledger is the sum of
 * provisional holds. Undo of the latest hold writes back that hold's
 * committedBefore value exactly. Dispatch does nothing useful while agents
 * are paused.
 */
import { DEFAULT_SEED, defaultRules, type SavedRules } from '../config/rules';
import { LISTINGS, getListing } from '../domain/listings';
import type {
  Actor,
  AuditEvent,
  Deal,
  DealStatus,
  Listing,
  ShootBrief,
  TranscriptEntry,
  TranscriptFile,
  VendorPrivateState
} from '../domain/types';
import { fmtMoney } from '../domain/format';
import { appendAudit, type AuditDraft } from '../engine/audit';
import { runNegotiation, type NegotiationResult } from '../engine/negotiation';
import { evaluateOffer, disposition } from '../engine/policy';
import { cleanCounterOffer } from '../agents/coordinator';
import { getVendor, publishedOpening } from '../agents/vendor';

export const SCHEMA_VERSION = 1;
export const STORAGE_KEY = 'setlock.v1';

export interface AppState {
  schemaVersion: 1;
  rules: SavedRules;
  deals: Deal[];
  audit: AuditEvent[];
  seed: number;
  paused: boolean;
  nextId: number;
  /** Autonomous dollars currently on provisional holds. Human exceptions are not added. */
  committed: number;
}

export function defaultState(): AppState {
  return {
    schemaVersion: SCHEMA_VERSION,
    rules: defaultRules(),
    deals: [],
    audit: [],
    seed: DEFAULT_SEED,
    paused: false,
    nextId: 1,
    committed: 0
  };
}

export function autonomousCommitted(deals: Deal[]): number {
  return deals
    .filter((deal) => deal.status === 'provisional_hold' && !deal.replayed)
    .reduce((sum, deal) => sum + deal.holdAmount, 0);
}

type MemoryStorage = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
};

export function loadState(storage: MemoryStorage | null): AppState {
  if (!storage) return defaultState();
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed || parsed.schemaVersion !== SCHEMA_VERSION) return defaultState();
    if (!parsed.rules || !Array.isArray(parsed.deals) || !Array.isArray(parsed.audit)) return defaultState();
    if (typeof parsed.seed !== 'number' || typeof parsed.committed !== 'number') return defaultState();
    return parsed;
  } catch {
    return defaultState();
  }
}

export function saveState(storage: MemoryStorage | null, state: AppState): void {
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // A full quota should not take the demo down. The in-memory state still works.
  }
}

function dealSeq(deal: Deal): number {
  const n = Number(deal.id.replace(/\D/g, ''));
  return Number.isFinite(n) ? n : 0;
}

function withAudit(
  state: AppState,
  draft: {
    time: string;
    dealTitle: string;
    actor: Actor;
    action: string;
    tone: 'emerald' | 'amber' | 'rose';
    summary: string;
    amount: number;
    committedAfter: number;
  }
): AppState {
  return { ...state, audit: appendAudit(state.audit, draft) };
}

function applyDrafts(state: AppState, title: string, drafts: AuditDraft[], time: string, committedAfterHold: number): AuditEvent[] {
  let log = state.audit;
  let committed = state.committed;
  for (const draft of drafts) {
    if (draft.holds) committed = committedAfterHold;
    log = appendAudit(log, {
      time,
      dealTitle: title,
      actor: draft.actor,
      action: draft.action,
      tone: draft.tone,
      summary: draft.summary,
      amount: draft.amount,
      committedAfter: committed
    });
  }
  return log;
}

export function resultToDeal(
  result: NegotiationResult,
  listing: Listing,
  brief: ShootBrief,
  rules: SavedRules,
  id: string,
  createdAt: string,
  committedBefore: number
): Deal {
  const holding = result.status === 'provisional_hold';
  return {
    id,
    listingId: listing.id,
    brief,
    rules,
    seed: result.seed,
    status: result.status,
    escalated: result.escalated,
    replayed: false,
    summary: result.summary,
    vendorReason: result.vendorReason,
    offer: result.offer,
    transcript: result.transcript,
    createdAt,
    holdAmount: holding ? result.committed : 0,
    committedBefore
  };
}

export interface DispatchArgs {
  listing: Listing;
  vendor: VendorPrivateState;
  brief: ShootBrief;
  now: string;
}

export function dispatchBrief(state: AppState, args: DispatchArgs): AppState {
  if (state.paused) {
    return withAudit(state, {
      time: args.now,
      dealTitle: args.listing.title,
      actor: 'coordinator',
      action: 'Agents Paused',
      tone: 'rose',
      summary: 'Dispatch refused because all agents are paused. No funds moved.',
      amount: 0,
      committedAfter: state.committed
    });
  }

  const result = runNegotiation({
    listing: args.listing,
    vendor: args.vendor,
    brief: args.brief,
    rules: state.rules,
    catalog: LISTINGS,
    seed: state.seed
  });
  const committedBefore = state.committed;
  const committed = result.status === 'provisional_hold' ? committedBefore + result.committed : committedBefore;
  const id = `d${state.nextId}`;
  const deal = resultToDeal(result, args.listing, args.brief, state.rules, id, args.now, committedBefore);
  return {
    ...state,
    nextId: state.nextId + 1,
    committed,
    deals: [deal, ...state.deals],
    audit: applyDrafts(state, args.listing.title, result.audit, args.now, committed)
  };
}

function humanLine(deal: Deal, text: string, tone: TranscriptEntry['tone']): TranscriptEntry {
  return {
    round: deal.transcript.length + 1,
    actor: 'Human',
    role: 'human',
    tone,
    action: 'counter',
    text
  };
}

export function undoHold(state: AppState, dealId: string, now: string): AppState {
  const deal = state.deals.find((item) => item.id === dealId);
  if (!deal || deal.replayed || deal.status !== 'provisional_hold') return state;
  const newer = state.deals.some(
    (item) => item.status === 'provisional_hold' && !item.replayed && item.id !== deal.id && dealSeq(item) > dealSeq(deal)
  );
  const restored = newer ? state.committed - deal.holdAmount : deal.committedBefore;
  const released = deal.holdAmount;
  const deals = state.deals.map((item) =>
    item.id !== deal.id
      ? item
      : {
          ...item,
          status: 'released' as DealStatus,
          holdAmount: 0,
          summary: `Provisional hold rolled back. Autonomous committed returned to ${fmtMoney(restored)}.`,
          transcript: [
            ...item.transcript,
            humanLine(item, `Undo Hold released ${fmtMoney(released)} and restored committed funds to ${fmtMoney(restored)}.`, 'warn')
          ]
        }
  );
  return withAudit(
    { ...state, deals, committed: restored },
    {
      time: now,
      dealTitle: titleOf(deal),
      actor: 'human',
      action: 'Hold Rolled Back',
      tone: 'amber',
      summary: `Undo Hold released ${fmtMoney(released)}. Committed funds restored to ${fmtMoney(restored)}.`,
      amount: released,
      committedAfter: restored
    }
  );
}

function titleOf(deal: Deal): string {
  return getListing(deal.listingId)?.title ?? deal.listingId;
}

export function approveDeal(state: AppState, dealId: string, now: string): AppState {
  const deal = state.deals.find((item) => item.id === dealId);
  if (!deal || deal.status !== 'needs_approval') return state;
  const deals = state.deals.map((item) =>
    item.id !== deal.id
      ? item
      : {
          ...item,
          status: 'approved' as DealStatus,
          summary: `Human approved ${fmtMoney(item.offer.totalRate)}. This is an exception, so the autonomous ledger stays ${fmtMoney(state.committed)}.`,
          transcript: [
            ...item.transcript,
            humanLine(item, `Approved the quote at ${fmtMoney(item.offer.totalRate)} as a human exception.`, 'pass')
          ]
        }
  );
  return withAudit(
    { ...state, deals },
    {
      time: now,
      dealTitle: titleOf(deal),
      actor: 'human',
      action: 'Deal Approved',
      tone: 'emerald',
      summary: `Human approved ${fmtMoney(deal.offer.totalRate)} from ${getListing(deal.listingId)?.vendor ?? 'the vendor'}. Autonomous committed stays ${fmtMoney(state.committed)}.`,
      amount: deal.offer.totalRate,
      committedAfter: state.committed
    }
  );
}

export function dismissDeal(state: AppState, dealId: string, now: string): AppState {
  const deal = state.deals.find((item) => item.id === dealId);
  if (!deal || deal.replayed) return state;
  if (deal.status === 'released' || deal.status === 'approved') return state;
  if (deal.status === 'provisional_hold') {
    const undone = undoHold(state, dealId, now);
    const deals = undone.deals.map((item) =>
      item.id !== deal.id
        ? item
        : { ...item, summary: 'Deal dismissed. The provisional hold was released and no funds remain on it.' }
    );
    return withAudit(
      { ...undone, deals },
      {
        time: now,
        dealTitle: titleOf(deal),
        actor: 'human',
        action: 'Deal Dismissed',
        tone: 'amber',
        summary: 'Human dismissed the deal after the hold was released.',
        amount: 0,
        committedAfter: undone.committed
      }
    );
  }
  const deals = state.deals.map((item) =>
    item.id !== deal.id
      ? item
      : {
          ...item,
          status: 'released' as DealStatus,
          summary: 'Deal dismissed. No funds were held.',
          transcript: [...item.transcript, humanLine(item, 'Dismissed the quote. No funds held.', 'warn')]
        }
  );
  return withAudit(
    { ...state, deals },
    {
      time: now,
      dealTitle: titleOf(deal),
      actor: 'human',
      action: 'Deal Dismissed',
      tone: 'amber',
      summary: `Human dismissed the quote from ${getListing(deal.listingId)?.vendor ?? 'the vendor'} with $0 held.`,
      amount: 0,
      committedAfter: state.committed
    }
  );
}

export function counterOriginal(state: AppState, dealId: string, now: string): AppState {
  const deal = state.deals.find((item) => item.id === dealId);
  const listing = deal ? getListing(deal.listingId) : undefined;
  const vendor = deal ? getVendor(deal.listingId) : undefined;
  if (!deal || !listing || !vendor || deal.replayed) return state;
  if (deal.status !== 'needs_approval' && deal.status !== 'unresponsive' && deal.status !== 'walked_away') return state;

  const offer = cleanCounterOffer(listing, deal.brief, state.rules, LISTINGS);
  const verdict = evaluateOffer(offer, {
    brief: deal.brief,
    rules: state.rules,
    opening: publishedOpening(vendor)
  });
  const how = disposition(verdict, { ...state.rules, autoHoldDeals: true });
  const total = offer.dailyRate * deal.brief.shootDays;
  const text = `Human countered original terms: ${fmtMoney(offer.dailyRate)}/day, ${offer.depositPct}% refundable deposit, ${offer.cancelHours}h free cancellation, $0 fees.`;

  if (verdict.outcome === 'clear' && how === 'auto_hold') {
    const committedBefore = state.committed;
    const committed = committedBefore + total;
    const deals = state.deals.map((item) =>
      item.id !== deal.id
        ? item
        : {
            ...item,
            status: 'provisional_hold' as DealStatus,
            escalated: false,
            summary: `Clean terms held at ${fmtMoney(total)}. ${verdict.reasons.join(' ')}`,
            offer: {
              dailyRate: offer.dailyRate,
              totalRate: total,
              depositPct: offer.depositPct,
              nonRefundable: false,
              cancelHours: offer.cancelHours,
              extraFees: 0
            },
            holdAmount: total,
            committedBefore,
            transcript: [...item.transcript, humanLine(item, text, 'pass')]
          }
    );
    return withAudit(
      { ...state, deals, committed },
      {
        time: now,
        dealTitle: listing.title,
        actor: 'human',
        action: 'Counter Sent',
        tone: 'emerald',
        summary: `${text} Provisional hold ${fmtMoney(total)}.`,
        amount: total,
        committedAfter: committed
      }
    );
  }

  const deals = state.deals.map((item) =>
    item.id !== deal.id
      ? item
      : {
          ...item,
          status: 'needs_approval' as DealStatus,
          escalated: how === 'blocked',
          summary: verdict.reasons.join(' '),
          transcript: [...item.transcript, humanLine(item, `${text} Not held: ${verdict.reasons.join(' ')}`, 'warn')]
        }
  );
  return withAudit(
    { ...state, deals },
    {
      time: now,
      dealTitle: listing.title,
      actor: 'human',
      action: 'Counter Sent',
      tone: 'amber',
      summary: text,
      amount: total,
      committedAfter: state.committed
    }
  );
}

export function setPaused(state: AppState, paused: boolean, now: string): AppState {
  if (state.paused === paused) return state;
  return withAudit(
    { ...state, paused },
    {
      time: now,
      dealTitle: 'All agents',
      actor: 'human',
      action: 'Agents Paused',
      tone: paused ? 'rose' : 'emerald',
      summary: paused
        ? 'Human paused all agents. New dispatches are refused until this is lifted.'
        : 'Human resumed agents. New dispatches can run again.',
      amount: 0,
      committedAfter: state.committed
    }
  );
}

export function setRules(state: AppState, rules: SavedRules): AppState {
  return { ...state, rules };
}

export function auditRules(state: AppState, now: string): AppState {
  const rules = state.rules;
  return withAudit(state, {
    time: now,
    dealTitle: 'Saved Rules',
    actor: 'human',
    action: 'Rules Saved',
    tone: 'emerald',
    summary: `Saved limits: ${fmtMoney(rules.maxAutonomousDailyRate)}/day, ${rules.maxDepositPct}% refundable deposit, ${rules.minCancelHours}h cancellation, auto-hold ${rules.autoHoldDeals ? 'on' : 'off'}.`,
    amount: 0,
    committedAfter: state.committed
  });
}

export function setSeed(state: AppState, seed: number): AppState {
  const next = Number.isFinite(seed) ? Math.max(1, Math.floor(seed)) : state.seed;
  return { ...state, seed: next };
}

export function dealToTranscript(deal: Deal): TranscriptFile {
  return {
    schemaVersion: 1,
    kind: 'setlock-transcript',
    seed: deal.seed,
    listingId: deal.listingId,
    brief: deal.brief,
    rules: deal.rules,
    status: deal.status,
    escalated: deal.escalated,
    summary: deal.summary,
    vendorReason: deal.vendorReason,
    offer: deal.offer,
    transcript: deal.transcript,
    committed: deal.status === 'provisional_hold' && !deal.replayed ? deal.holdAmount : 0
  };
}

export function parseTranscript(value: unknown): TranscriptFile | null {
  if (!value || typeof value !== 'object') return null;
  const file = value as TranscriptFile;
  if (file.kind !== 'setlock-transcript' || file.schemaVersion !== 1) return null;
  if (typeof file.listingId !== 'string' || !Array.isArray(file.transcript) || !file.offer || !file.brief) return null;
  return file;
}

export function replayTranscript(state: AppState, file: TranscriptFile, now: string): AppState {
  const id = `d${state.nextId}`;
  const deal: Deal = {
    id,
    listingId: file.listingId,
    brief: file.brief,
    rules: file.rules,
    seed: file.seed,
    status: file.status,
    escalated: file.escalated,
    replayed: true,
    summary: file.summary,
    vendorReason: file.vendorReason,
    offer: file.offer,
    transcript: file.transcript,
    createdAt: now,
    holdAmount: 0,
    committedBefore: state.committed
  };
  return withAudit(
    { ...state, nextId: state.nextId + 1, deals: [deal, ...state.deals] },
    {
      time: now,
      dealTitle: titleOf(deal),
      actor: 'human',
      action: 'Transcript Replayed',
      tone: 'amber',
      summary: `Replayed a saved transcript for seed ${file.seed}. Replay does not move committed funds.`,
      amount: 0,
      committedAfter: state.committed
    }
  );
}

export type StoreAction =
  | { type: 'dispatch'; listingId: string; brief: ShootBrief; now: string }
  | { type: 'approve'; dealId: string; now: string }
  | { type: 'counter-original'; dealId: string; now: string }
  | { type: 'dismiss'; dealId: string; now: string }
  | { type: 'undo-hold'; dealId: string; now: string }
  | { type: 'pause'; paused: boolean; now: string }
  | { type: 'set-rules'; rules: SavedRules }
  | { type: 'audit-rules'; now: string }
  | { type: 'set-seed'; seed: number }
  | { type: 'replay'; file: TranscriptFile; now: string }
  | { type: 'reset' };

export function reducer(state: AppState, action: StoreAction): AppState {
  switch (action.type) {
    case 'dispatch': {
      const listing = getListing(action.listingId);
      const vendor = getVendor(action.listingId);
      if (!listing || !vendor) return state;
      return dispatchBrief(state, { listing, vendor, brief: action.brief, now: action.now });
    }
    case 'approve':
      return approveDeal(state, action.dealId, action.now);
    case 'counter-original':
      return counterOriginal(state, action.dealId, action.now);
    case 'dismiss':
      return dismissDeal(state, action.dealId, action.now);
    case 'undo-hold':
      return undoHold(state, action.dealId, action.now);
    case 'pause':
      return setPaused(state, action.paused, action.now);
    case 'set-rules':
      return setRules(state, action.rules);
    case 'audit-rules':
      return auditRules(state, action.now);
    case 'set-seed':
      return setSeed(state, action.seed);
    case 'replay':
      return replayTranscript(state, action.file, action.now);
    case 'reset':
      return defaultState();
    default:
      return state;
  }
}
