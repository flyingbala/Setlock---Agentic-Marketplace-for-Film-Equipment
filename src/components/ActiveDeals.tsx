import { useState } from 'react';
import { AlertTriangle, CheckCircle2, ChevronDown, ChevronUp, Clock, Download, ShieldAlert, ShieldCheck, Undo2 } from 'lucide-react';
import arriFixture from '../../transcripts/arri-approval.json';
import apexFixture from '../../transcripts/apex-hidden-fee.json';
import nighthawkFixture from '../../transcripts/nighthawk-timeout.json';
import { getListing } from '../domain/listings';
import type { Deal, DealStatus, TranscriptFile } from '../domain/types';
import { autonomousDailyCap } from '../config/rules';
import { fmtMoney } from '../domain/format';
import { dealToTranscript, parseTranscript, type StoreAction } from '../state/store';
import { StudioVisual } from './StudioVisual';
import { stamp } from './Header';

const FIXTURES: { id: string; label: string; file: TranscriptFile }[] = [
  { id: 'arri', label: 'Normal approval', file: arriFixture as TranscriptFile },
  { id: 'apex', label: 'Hidden fee', file: apexFixture as TranscriptFile },
  { id: 'nighthawk', label: 'Timeout', file: nighthawkFixture as TranscriptFile }
];

function statusMeta(status: DealStatus): { label: string; pill: string } {
  switch (status) {
    case 'provisional_hold':
      return { label: 'Provisional Hold', pill: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
    case 'approved':
      return { label: 'Approved', pill: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
    case 'needs_approval':
      return { label: 'Needs Approval', pill: 'bg-amber-50 text-amber-800 border-amber-200' };
    case 'unresponsive':
      return { label: 'Unresponsive', pill: 'bg-rose-50 text-rose-700 border-rose-200' };
    case 'walked_away':
      return { label: 'Walked Away', pill: 'bg-rose-50 text-rose-700 border-rose-200' };
    default:
      return { label: 'Released', pill: 'bg-stone-100 text-stone-600 border-stone-200' };
  }
}

function downloadTranscript(deal: Deal) {
  const file = dealToTranscript(deal);
  const blob = new Blob([JSON.stringify(file, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `setlock-${deal.listingId}-seed-${deal.seed}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

export function ActiveDeals({
  deals,
  seed,
  dispatch
}: {
  deals: Deal[];
  seed: number;
  dispatch: (action: StoreAction) => void;
}) {
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [replayError, setReplayError] = useState('');

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#18181B]">Active Deals</h1>
          <p className="text-sm text-zinc-500 mt-1">
            Approve an exception, counter back to clean terms, dismiss a quote, or undo a hold. Replay loads a saved transcript without moving money.
          </p>
        </div>
        <span className="text-xs text-zinc-500 shrink-0">{deals.length} total</span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {FIXTURES.map((fixture) => (
          <button
            key={fixture.id}
            type="button"
            data-testid={`replay-${fixture.id}`}
            onClick={() => {
              setReplayError('');
              dispatch({ type: 'replay', file: fixture.file, now: stamp() });
            }}
            className="px-3 py-1.5 rounded-full text-xs font-medium border border-[#E7E5E0] bg-white text-zinc-600 hover:text-[#18181B]"
          >
            Replay: {fixture.label}
          </button>
        ))}
        <label className="px-3 py-1.5 rounded-full text-xs font-medium border border-[#E7E5E0] bg-white text-zinc-600 hover:text-[#18181B] cursor-pointer">
          Load transcript JSON
          <input
            data-testid="replay-file"
            type="file"
            accept="application/json"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = '';
              if (!file) return;
              file.text().then((text) => {
                try {
                  const parsed = parseTranscript(JSON.parse(text));
                  if (!parsed) {
                    setReplayError('That file is not a SetLock transcript.');
                    return;
                  }
                  setReplayError('');
                  dispatch({ type: 'replay', file: parsed, now: stamp() });
                } catch {
                  setReplayError('That file is not valid JSON.');
                }
              });
            }}
          />
        </label>
      </div>
      {replayError && <p className="text-xs text-rose-700">{replayError}</p>}

      {deals.length === 0 && (
        <p className="text-sm text-zinc-500 bg-white border border-[#E7E5E0] rounded-2xl p-6">
          No active deals yet. Open a listing and dispatch the coordinator. The ARRI brief is prefilled at $2,800/day, Apex is an urgent two-day call, and Nighthawk is the sound kit.
        </p>
      )}

      <div className="space-y-4">
        {deals.map((deal) => {
          const listing = getListing(deal.listingId);
          const meta = statusMeta(deal.status);
          const cap = autonomousDailyCap(deal.brief.maxBudgetPerDay, deal.rules);
          const limitTotal = deal.brief.maxBudgetPerDay * deal.brief.shootDays;
          const isLogOpen = open[deal.id] ?? (deal.status === 'needs_approval' || deal.status === 'unresponsive' || deal.status === 'walked_away');
          const silent = deal.status === 'unresponsive';
          const overCap = deal.offer.dailyRate > cap;
          return (
            <article key={deal.id} data-testid={`deal-${deal.listingId}`} className="bg-white border border-[#E7E5E0] rounded-2xl p-5 sm:p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-4 border-b border-[#F1EFEA]">
                <div className="w-full sm:w-28 h-20 rounded-xl overflow-hidden shrink-0 border border-[#E7E5E0]">
                  {listing && <StudioVisual type={listing.visualType} title={listing.title} heightClass="h-full" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-lg font-semibold text-[#18181B]">{listing?.title ?? deal.listingId}</h2>
                    <span data-testid="deal-status" className={`text-xs font-medium px-3 py-1 rounded-full border shrink-0 ${meta.pill}`}>
                      {deal.replayed ? `Replay · ${meta.label}` : meta.label}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500 mt-1">
                    {listing?.vendor ?? 'Vendor'} · {listing?.location ?? ''} · {deal.brief.shootDays} day{deal.brief.shootDays === 1 ? '' : 's'} · shoot in {deal.brief.daysUntilShoot} days · seed {deal.seed} · {deal.createdAt}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                {deal.status === 'provisional_hold' || deal.status === 'approved' ? (
                  <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                ) : deal.status === 'needs_approval' ? (
                  <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                ) : deal.status === 'unresponsive' || deal.status === 'walked_away' ? (
                  <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                ) : (
                  <Clock className="w-5 h-5 text-zinc-400 shrink-0 mt-0.5" />
                )}
                <p data-testid="deal-summary" className="text-sm text-[#18181B] leading-relaxed">
                  {deal.summary}
                </p>
              </div>

              {deal.vendorReason && (
                <p
                  data-testid="vendor-reason"
                  className={`text-sm leading-relaxed border-l-4 pl-3 ${
                    deal.escalated || deal.status === 'unresponsive' ? 'border-l-rose-500' : 'border-l-emerald-500'
                  }`}
                >
                  {deal.vendorReason}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-xl bg-[#FAF9F7] border border-[#E7E5E0] p-4 space-y-2.5 text-sm">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 block">Your Limit</span>
                  <div className="flex justify-between gap-3">
                    <span className="text-zinc-500">Autonomous cap</span>
                    <span className="font-semibold text-[#18181B]">{fmtMoney(cap)}/day</span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-zinc-500">Brief total</span>
                    <span className="font-semibold text-[#18181B]">{fmtMoney(limitTotal)}</span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-zinc-500">Deposit</span>
                    <span className="font-medium text-[#18181B]">≤ {deal.rules.maxDepositPct}% refundable</span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-zinc-500">Free Cancel</span>
                    <span className="font-medium text-[#18181B]">≥ {deal.rules.minCancelHours} hrs</span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-zinc-500">Extra Fees</span>
                    <span className="font-medium text-[#18181B]">$0</span>
                  </div>
                </div>

                <div className="rounded-xl bg-white border border-[#E7E5E0] p-4 space-y-2.5 text-sm">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 block">Vendor Quote</span>
                  <div className="flex justify-between gap-3">
                    <span className="text-zinc-500">Daily rate</span>
                    <span className={`font-semibold ${overCap ? 'text-rose-700' : 'text-[#18181B]'}`}>
                      {silent ? 'No response' : fmtMoney(deal.offer.dailyRate)}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-zinc-500">Total</span>
                    <span className={`font-semibold ${deal.offer.totalRate > limitTotal ? 'text-rose-700' : 'text-[#18181B]'}`}>
                      {silent ? 'No response' : fmtMoney(deal.offer.totalRate)}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-zinc-500">Deposit</span>
                    <span className={`font-medium ${deal.offer.depositPct > deal.rules.maxDepositPct || deal.offer.nonRefundable ? 'text-rose-700' : 'text-[#18181B]'}`}>
                      {silent ? '—' : `${deal.offer.depositPct}%${deal.offer.nonRefundable ? ' non-refundable' : ' refundable'}`}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-zinc-500">Free Cancel</span>
                    <span className={`font-medium ${deal.offer.cancelHours > 0 && deal.offer.cancelHours < deal.rules.minCancelHours ? 'text-amber-700' : 'text-[#18181B]'}`}>
                      {silent ? '—' : `${deal.offer.cancelHours} hrs`}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-zinc-500">Extra Fees</span>
                    <span className={`font-medium ${deal.offer.extraFees > 0 ? 'text-rose-700' : 'text-[#18181B]'}`}>
                      {silent ? '—' : fmtMoney(deal.offer.extraFees)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex flex-wrap items-center gap-2">
                  {!deal.replayed && deal.status === 'provisional_hold' && (
                    <button
                      type="button"
                      data-testid="undo-hold"
                      onClick={() => dispatch({ type: 'undo-hold', dealId: deal.id, now: stamp() })}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 text-xs font-semibold"
                    >
                      <Undo2 className="w-3.5 h-3.5" />
                      Undo Hold
                    </button>
                  )}
                  {!deal.replayed && deal.status === 'needs_approval' && (
                    <>
                      <button
                        type="button"
                        data-testid="approve-deal"
                        onClick={() => dispatch({ type: 'approve', dealId: deal.id, now: stamp() })}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 text-xs font-semibold"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Approve
                      </button>
                      <button
                        type="button"
                        data-testid="counter-original"
                        onClick={() => dispatch({ type: 'counter-original', dealId: deal.id, now: stamp() })}
                        className="px-4 py-2 rounded-xl bg-[#18181B] text-white hover:bg-zinc-800 text-xs font-semibold"
                      >
                        Counter Original Terms
                      </button>
                      <button
                        type="button"
                        data-testid="dismiss-deal"
                        onClick={() => dispatch({ type: 'dismiss', dealId: deal.id, now: stamp() })}
                        className="px-4 py-2 rounded-xl border border-[#E7E5E0] text-zinc-700 hover:bg-[#FAF9F7] text-xs font-semibold"
                      >
                        Dismiss
                      </button>
                    </>
                  )}
                  {!deal.replayed && (deal.status === 'unresponsive' || deal.status === 'walked_away') && (
                    <>
                      <button
                        type="button"
                        data-testid="counter-original"
                        onClick={() => dispatch({ type: 'counter-original', dealId: deal.id, now: stamp() })}
                        className="px-4 py-2 rounded-xl bg-[#18181B] text-white hover:bg-zinc-800 text-xs font-semibold"
                      >
                        Counter Original Terms
                      </button>
                      <button
                        type="button"
                        data-testid="dismiss-deal"
                        onClick={() => dispatch({ type: 'dismiss', dealId: deal.id, now: stamp() })}
                        className="px-4 py-2 rounded-xl border border-[#E7E5E0] text-zinc-700 hover:bg-[#FAF9F7] text-xs font-semibold"
                      >
                        Dismiss
                      </button>
                    </>
                  )}
                  {!deal.replayed && listing && (
                    <button
                      type="button"
                      onClick={() =>
                        dispatch({
                          type: 'dispatch',
                          listingId: listing.id,
                          brief: deal.brief,
                          now: stamp()
                        })
                      }
                      className="px-4 py-2 rounded-xl border border-[#E7E5E0] text-zinc-700 hover:bg-[#FAF9F7] text-xs font-semibold"
                    >
                      Run again with seed {seed}
                    </button>
                  )}
                  <button
                    type="button"
                    data-testid="export-transcript"
                    onClick={() => downloadTranscript(deal)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#E7E5E0] text-zinc-700 hover:bg-[#FAF9F7] text-xs font-semibold"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export transcript
                  </button>
                </div>
                <button
                  type="button"
                  data-testid="negotiation-log"
                  onClick={() => setOpen((current) => ({ ...current, [deal.id]: !isLogOpen }))}
                  className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 hover:text-[#18181B]"
                >
                  Negotiation Log
                  {isLogOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
              </div>

              {isLogOpen && (
                <div className="pt-3 border-t border-[#F1EFEA] space-y-2">
                  {deal.transcript.map((entry, index) => {
                    const border = entry.tone === 'pass' ? 'border-l-emerald-500' : entry.tone === 'warn' ? 'border-l-amber-500' : 'border-l-rose-500';
                    return (
                      <div key={`${deal.id}-${index}`} className={`bg-[#FAF9F7] border border-[#E7E5E0] border-l-4 ${border} rounded-r-xl p-3 text-xs space-y-1`}>
                        <div className="flex items-center justify-between text-zinc-500">
                          <span className="font-semibold text-[#18181B]">{entry.actor}</span>
                          <span>Round {entry.round}</span>
                        </div>
                        <p className="text-[#18181B] leading-relaxed">{entry.text}</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
