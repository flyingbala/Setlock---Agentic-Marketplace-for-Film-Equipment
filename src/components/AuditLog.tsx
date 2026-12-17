import { Search } from 'lucide-react';
import { AUDIT_ACTIONS, type AuditEvent } from '../domain/types';
import { fmtMoney } from '../domain/format';

export function AuditLog({
  events,
  search,
  filter,
  onSearch,
  onFilter
}: {
  events: AuditEvent[];
  search: string;
  filter: string;
  onSearch: (value: string) => void;
  onFilter: (value: string) => void;
}) {
  const q = search.trim().toLowerCase();
  const rows = [...events].reverse().filter((event) => {
    const actionMatch = filter === 'All' || event.action === filter;
    const textMatch =
      !q ||
      event.dealTitle.toLowerCase().includes(q) ||
      event.actor.toLowerCase().includes(q) ||
      event.action.toLowerCase().includes(q) ||
      event.summary.toLowerCase().includes(q);
    return actionMatch && textMatch;
  });

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#18181B]">Audit Log</h1>
          <p className="text-sm text-zinc-500 mt-1">
            Append-only record of autonomous actions, escalations, human decisions, and rollbacks. Each row names the actor and the dollars involved. It stays in this browser after a reload.
          </p>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(event) => onSearch(event.target.value)}
            placeholder="Search audit log…"
            className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-[#E7E5E0] rounded-xl focus:outline-none focus:border-[#18181B]"
          />
        </div>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto">
        {AUDIT_ACTIONS.map((action) => (
          <button
            key={action}
            type="button"
            onClick={() => onFilter(action)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border transition-colors ${
              filter === action ? 'bg-[#18181B] text-white border-[#18181B]' : 'bg-white text-zinc-600 border-[#E7E5E0] hover:text-[#18181B]'
            }`}
          >
            {action}
          </button>
        ))}
      </div>

      <div className="bg-white border border-[#E7E5E0] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E7E5E0] bg-[#FAF9F7] text-zinc-500">
                <th className="py-3 px-4 font-semibold">Timestamp</th>
                <th className="py-3 px-4 font-semibold">Action</th>
                <th className="py-3 px-4 font-semibold">Deal</th>
                <th className="py-3 px-4 font-semibold">Actor</th>
                <th className="py-3 px-4 font-semibold">Amount</th>
                <th className="py-3 px-4 font-semibold">Committed after</th>
                <th className="py-3 px-4 font-semibold">Summary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1EFEA]">
              {rows.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 px-4 text-zinc-500">
                    No audit events yet. Dispatch a coordinator from the marketplace.
                  </td>
                </tr>
              )}
              {rows.map((event) => {
                const badge =
                  event.tone === 'emerald'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : event.tone === 'amber'
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : 'bg-rose-50 text-rose-700 border-rose-200';
                return (
                  <tr key={event.id} data-testid="audit-row" className="hover:bg-[#FAF9F7]/60">
                    <td className="py-3 px-4 font-mono text-zinc-500 whitespace-nowrap">{event.time}</td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded-full border font-medium ${badge}`}>{event.action}</span>
                    </td>
                    <td className="py-3 px-4 font-semibold text-[#18181B] whitespace-nowrap">{event.dealTitle}</td>
                    <td className="py-3 px-4 text-zinc-600 whitespace-nowrap capitalize">{event.actor}</td>
                    <td className="py-3 px-4 font-medium whitespace-nowrap">{fmtMoney(event.amount)}</td>
                    <td className="py-3 px-4 whitespace-nowrap">{fmtMoney(event.committedAfter)}</td>
                    <td className="py-3 px-4 text-[#18181B] min-w-[260px]">{event.summary}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
