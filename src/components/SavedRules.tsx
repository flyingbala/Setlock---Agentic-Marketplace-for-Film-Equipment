import { useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import type { SavedRules } from '../config/rules';
import { fmtMoney } from '../domain/format';
import type { StoreAction } from '../state/store';
import { stamp } from './Header';

export function SavedRulesView({
  rules,
  notice,
  dispatch
}: {
  rules: SavedRules;
  notice: boolean;
  dispatch: (action: StoreAction) => void;
}) {
  const [saved, setSaved] = useState(notice);

  const update = (next: SavedRules) => {
    setSaved(false);
    dispatch({ type: 'set-rules', rules: next });
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#18181B]">Saved Rules</h1>
        <p className="text-sm text-zinc-500 mt-1">
          These limits are the coordinator&apos;s autonomous authority. They are product assumptions for this prototype, not a survey of rental houses. Changes apply to the next dispatch.
        </p>
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          dispatch({ type: 'audit-rules', now: stamp() });
          setSaved(true);
        }}
        className="bg-white border border-[#E7E5E0] rounded-2xl p-6 space-y-6"
      >
        <div className="flex items-center gap-2 pb-3 border-b border-[#F1EFEA]">
          <SlidersHorizontal className="w-4 h-4 text-zinc-600" />
          <span className="text-sm font-semibold text-[#18181B]">Autonomous Authority Limits</span>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <label className="font-medium text-[#18181B]">Max Autonomous Daily Rate</label>
            <span className="font-semibold">{fmtMoney(rules.maxAutonomousDailyRate)}/day</span>
          </div>
          <input
            type="range"
            min={800}
            max={4000}
            step={50}
            value={rules.maxAutonomousDailyRate}
            onChange={(event) => update({ ...rules, maxAutonomousDailyRate: Number(event.target.value) })}
            className="w-full accent-[#18181B]"
          />
          <p className="text-xs text-zinc-500">
            Above a typical camera-package day, a person should look before funds are held. The coordinator uses the lower of this cap and the brief.
          </p>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <label className="font-medium text-[#18181B]">Max Refundable Deposit %</label>
            <span className="font-semibold">{rules.maxDepositPct}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={50}
            step={5}
            value={rules.maxDepositPct}
            onChange={(event) => update({ ...rules, maxDepositPct: Number(event.target.value) })}
            className="w-full accent-[#18181B]"
          />
          <p className="text-xs text-zinc-500">
            A refundable deposit around a fifth of the rental caps exposure if the shoot moves. A higher percent, or any non-refundable deposit, is blocked from auto-hold.
          </p>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <label className="font-medium text-[#18181B]">Minimum Free-Cancellation Window</label>
            <span className="font-semibold">{rules.minCancelHours} hrs</span>
          </div>
          <input
            type="range"
            min={12}
            max={72}
            step={12}
            value={rules.minCancelHours}
            onChange={(event) => update({ ...rules, minCancelHours: Number(event.target.value) })}
            className="w-full accent-[#18181B]"
          />
          <p className="text-xs text-zinc-500">
            Two days matches a typical rental cancellation window here and leaves room for weather or a location change. A shorter window waits for approval.
          </p>
        </div>

        <div className="pt-4 border-t border-[#F1EFEA] flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-[#18181B]">Auto-Hold Provisional Deals</p>
            <p className="text-xs text-zinc-500">When this is off, even a quote inside every limit waits for you. The coordinator still cannot hold a blocked quote.</p>
          </div>
          <button
            type="button"
            onClick={() => update({ ...rules, autoHoldDeals: !rules.autoHoldDeals })}
            aria-pressed={rules.autoHoldDeals}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
              rules.autoHoldDeals ? 'bg-[#18181B]' : 'bg-zinc-300'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                rules.autoHoldDeals ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="pt-4 border-t border-[#F1EFEA] flex items-center justify-between">
          <span className="text-xs font-medium text-emerald-700">{saved ? 'Saved rules applied to new negotiations.' : ''}</span>
          <button type="submit" className="px-5 py-2 rounded-xl bg-[#18181B] text-white text-sm font-medium hover:bg-zinc-800 transition-colors">
            Save Rules
          </button>
        </div>
      </form>
    </div>
  );
}
