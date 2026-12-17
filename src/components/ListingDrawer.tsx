import { useEffect, useState } from 'react';
import { ArrowRight, MapPin, Minus, Plus, Star, X } from 'lucide-react';
import type { Listing, ShootBrief } from '../domain/types';
import { fmtMoney } from '../domain/format';
import { autonomousDailyCap } from '../config/rules';
import type { SavedRules } from '../config/rules';
import { StudioVisual } from './StudioVisual';

export function ListingDrawer({
  listing,
  rules,
  seed,
  paused,
  onClose,
  onDispatch
}: {
  listing: Listing;
  rules: SavedRules;
  seed: number;
  paused: boolean;
  onClose: () => void;
  onDispatch: (brief: ShootBrief) => void;
}) {
  const [days, setDays] = useState(listing.defaultShootDays);
  const [budget, setBudget] = useState(listing.defaultBudget);
  const [until, setUntil] = useState(listing.defaultDaysUntilShoot);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    setDays(listing.defaultShootDays);
    setBudget(listing.defaultBudget);
    setUntil(listing.defaultDaysUntilShoot);
    setNotes('');
  }, [listing]);

  const cap = autonomousDailyCap(budget, rules);

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-[#18181B]/30 backdrop-blur-[2px]">
      <aside className="w-full max-w-md bg-white h-full border-l border-[#E7E5E0] flex flex-col shadow-xl">
        <div className="px-5 py-4 border-b border-[#E7E5E0] flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Listing Brief</span>
          <button type="button" onClick={onClose} aria-label="Close drawer" className="p-1.5 rounded-lg text-zinc-500 hover:text-[#18181B] hover:bg-[#FAF9F7]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          <div className="rounded-xl overflow-hidden border border-[#E7E5E0]">
            <StudioVisual type={listing.visualType} title={listing.title} heightClass="h-44" />
          </div>
          <div className="space-y-2">
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-lg font-semibold text-[#18181B] leading-snug">{listing.title}</h2>
              <span className="text-base font-semibold text-[#18181B] shrink-0">
                {fmtMoney(listing.dayRate)}
                <span className="text-xs font-normal text-zinc-500">/d</span>
              </span>
            </div>
            <div className="flex items-center gap-3 text-xs text-zinc-500">
              <span>{listing.vendor}</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                {listing.location}
              </span>
              <span className="inline-flex items-center gap-1 text-zinc-700 font-medium">
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                {listing.rating.toFixed(1)} ({listing.reviewCount})
              </span>
            </div>
            <p className="text-xs text-[#18181B] leading-relaxed pt-1">{listing.specs}</p>
            <p className="text-[11px] text-zinc-500 pt-1">{listing.policies}</p>
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              onDispatch({ shootDays: days, maxBudgetPerDay: budget, daysUntilShoot: until, notes });
            }}
            className="rounded-xl bg-[#FAF9F7] border border-[#E7E5E0] p-4 space-y-4"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#18181B]">Shoot Days</span>
              <div className="inline-flex items-center gap-2 bg-white border border-[#E7E5E0] rounded-lg p-1">
                <button type="button" onClick={() => setDays((value) => Math.max(1, value - 1))} className="p-1 rounded hover:bg-[#FAF9F7]">
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-6 text-center text-xs font-semibold">{days}</span>
                <button type="button" onClick={() => setDays((value) => Math.min(7, value + 1))} className="p-1 rounded hover:bg-[#FAF9F7]">
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label className="font-medium text-[#18181B]" htmlFor="budget">
                  Max Daily Budget
                </label>
                <span className="text-zinc-500">Total: {fmtMoney(budget * days)}</span>
              </div>
              <input
                id="budget"
                data-testid="budget-input"
                type="number"
                min={300}
                max={5000}
                step={10}
                value={budget}
                onChange={(event) => setBudget(Number(event.target.value))}
                className="w-full px-3 py-2 text-sm font-semibold bg-white border border-[#E7E5E0] rounded-lg focus:outline-none focus:border-[#18181B]"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label className="font-medium text-[#18181B]" htmlFor="until">
                  Days until shoot
                </label>
                <span className="text-zinc-500">Both agents see this</span>
              </div>
              <input
                id="until"
                data-testid="days-until-shoot"
                type="number"
                min={0}
                max={30}
                step={1}
                value={until}
                onChange={(event) => setUntil(Number(event.target.value))}
                className="w-full px-3 py-2 text-sm font-semibold bg-white border border-[#E7E5E0] rounded-lg focus:outline-none focus:border-[#18181B]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#18181B] block" htmlFor="notes">
                Shoot Notes (Optional)
              </label>
              <textarea
                id="notes"
                rows={3}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Pickup window, stage location, prep call, or special rigging needs…"
                className="w-full px-3 py-2 text-xs bg-white border border-[#E7E5E0] rounded-lg focus:outline-none focus:border-[#18181B] resize-none"
              />
            </div>

            <p className="text-[11px] text-zinc-500 leading-relaxed">
              Seed {seed}. Autonomous cap on this brief is {fmtMoney(cap)}/day. The coordinator will not hold a rate above it.
            </p>

            <button
              type="submit"
              data-testid="dispatch-coordinator"
              disabled={paused}
              className="w-full py-2.5 rounded-xl bg-[#18181B] hover:bg-zinc-800 disabled:bg-zinc-300 text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors"
            >
              {paused ? 'Agents paused' : 'Dispatch Coordinator'}
              {!paused && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>
        </div>
      </aside>
    </div>
  );
}
