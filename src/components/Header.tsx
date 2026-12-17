import { Clapperboard, Pause, Play, RotateCcw } from 'lucide-react';
import { fmtMoney } from '../domain/format';
import { rollSeed } from '../engine/prng';
import type { StoreAction } from '../state/store';

export type TabId = 'marketplace' | 'deals' | 'rules' | 'audit';

export function Header({
  tab,
  attention,
  seed,
  paused,
  committed,
  onTab,
  dispatch
}: {
  tab: TabId;
  attention: number;
  seed: number;
  paused: boolean;
  committed: number;
  onTab: (tab: TabId) => void;
  dispatch: (action: StoreAction) => void;
}) {
  return (
    <header className="bg-white border-b border-[#E7E5E0] sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-4">
          <button type="button" onClick={() => onTab('marketplace')} className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-[#18181B] text-white flex items-center justify-center">
              <Clapperboard className="w-4 h-4 text-emerald-400" />
            </div>
            <span className="text-base font-semibold tracking-tight text-[#18181B]">SetLock</span>
          </button>

          <nav className="flex items-center gap-1 overflow-x-auto">
            {(
              [
                ['marketplace', 'Marketplace'],
                ['deals', 'Active Deals'],
                ['rules', 'Saved Rules'],
                ['audit', 'Audit Log']
              ] as const
            ).map(([id, label]) => {
              const active = tab === id;
              return (
                <button
                  key={id}
                  type="button"
                  data-testid={`tab-${id}`}
                  onClick={() => onTab(id)}
                  className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                    active ? 'bg-[#FAF9F7] text-[#18181B] border border-[#E7E5E0]' : 'text-zinc-500 hover:text-[#18181B]'
                  }`}
                >
                  {label}
                  {id === 'deals' && attention > 0 && (
                    <span className="text-[11px] font-semibold px-1.5 py-0.2 rounded-full bg-amber-500 text-white">{attention}</span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <label className="inline-flex items-center gap-2 bg-[#FAF9F7] border border-[#E7E5E0] rounded-lg px-2 py-1">
            <span className="text-zinc-500 font-medium">Seed</span>
            <input
              data-testid="seed-input"
              type="number"
              min={1}
              step={1}
              value={seed}
              onChange={(event) => dispatch({ type: 'set-seed', seed: Number(event.target.value) })}
              className="w-24 bg-transparent font-mono font-semibold text-[#18181B] focus:outline-none"
            />
          </label>
          <button
            type="button"
            data-testid="new-seed"
            onClick={() => dispatch({ type: 'set-seed', seed: rollSeed() })}
            className="px-2.5 py-1 rounded-lg border border-[#E7E5E0] text-zinc-600 hover:text-[#18181B]"
          >
            New seed
          </button>
          <span data-testid="committed-budget" className="px-2.5 py-1 rounded-lg bg-[#FAF9F7] border border-[#E7E5E0] text-zinc-600">
            Autonomous committed <span className="font-semibold text-[#18181B]">{fmtMoney(committed)}</span>
          </span>
          <button
            type="button"
            data-testid="pause-agents"
            aria-pressed={paused}
            onClick={() => dispatch({ type: 'pause', paused: !paused, now: stamp() })}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-medium ${
              paused ? 'border-rose-300 bg-rose-50 text-rose-700' : 'border-[#E7E5E0] text-zinc-600 hover:text-[#18181B]'
            }`}
          >
            {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            {paused ? 'Resume agents' : 'Pause all agents'}
          </button>
          <button
            type="button"
            data-testid="reset-demo"
            onClick={() => dispatch({ type: 'reset' })}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[#E7E5E0] text-zinc-600 hover:text-[#18181B] ml-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Demo
          </button>
        </div>
        {paused && (
          <p className="text-xs text-rose-700">Agents are paused. Dispatch is refused and no new funds can be held until you resume.</p>
        )}
      </div>
    </header>
  );
}

export function stamp(): string {
  return new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
}
