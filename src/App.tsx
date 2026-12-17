import { useState } from 'react';
import type { Category, Listing, ShootBrief } from './domain/types';
import { useSetlock } from './state/useSetlock';
import { Header, stamp, type TabId } from './components/Header';
import { Marketplace } from './components/Marketplace';
import { ListingDrawer } from './components/ListingDrawer';
import { ActiveDeals } from './components/ActiveDeals';
import { SavedRulesView } from './components/SavedRules';
import { AuditLog } from './components/AuditLog';

export default function App() {
  const { state, dispatch } = useSetlock();
  const [tab, setTab] = useState<TabId>('marketplace');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | Category>('All');
  const [drawer, setDrawer] = useState<Listing | null>(null);
  const [auditSearch, setAuditSearch] = useState('');
  const [auditFilter, setAuditFilter] = useState('All');

  const attention = state.deals.filter((deal) => deal.status === 'needs_approval' || deal.status === 'unresponsive').length;

  const dispatchListing = (listing: Listing, brief: ShootBrief) => {
    dispatch({ type: 'dispatch', listingId: listing.id, brief, now: stamp() });
    setDrawer(null);
    if (!state.paused) setTab('deals');
  };

  return (
    <div className="min-h-screen bg-[#FAF9F7] text-[#18181B] flex flex-col">
      <Header
        tab={tab}
        attention={attention}
        seed={state.seed}
        paused={state.paused}
        committed={state.committed}
        onTab={setTab}
        dispatch={dispatch}
      />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        {tab === 'marketplace' && (
          <Marketplace search={search} category={category} onSearch={setSearch} onCategory={setCategory} onOpen={setDrawer} />
        )}
        {tab === 'deals' && <ActiveDeals deals={state.deals} seed={state.seed} dispatch={dispatch} />}
        {tab === 'rules' && <SavedRulesView rules={state.rules} notice={false} dispatch={dispatch} />}
        {tab === 'audit' && (
          <AuditLog events={state.audit} search={auditSearch} filter={auditFilter} onSearch={setAuditSearch} onFilter={setAuditFilter} />
        )}
      </main>
      {drawer && (
        <ListingDrawer
          listing={drawer}
          rules={state.rules}
          seed={state.seed}
          paused={state.paused}
          onClose={() => setDrawer(null)}
          onDispatch={(brief) => dispatchListing(drawer, brief)}
        />
      )}
    </div>
  );
}
