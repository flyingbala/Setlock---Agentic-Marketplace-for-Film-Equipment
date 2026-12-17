import { MapPin, Search, Star } from 'lucide-react';
import { CATEGORIES, LISTINGS } from '../domain/listings';
import type { Category, Listing } from '../domain/types';
import { fmtMoney } from '../domain/format';
import { StudioVisual } from './StudioVisual';

export function Marketplace({
  search,
  category,
  onSearch,
  onCategory,
  onOpen
}: {
  search: string;
  category: 'All' | Category;
  onSearch: (value: string) => void;
  onCategory: (value: 'All' | Category) => void;
  onOpen: (listing: Listing) => void;
}) {
  const q = search.trim().toLowerCase();
  const listings = LISTINGS.filter((item) => {
    const catMatch = category === 'All' || item.category === category;
    const textMatch =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.vendor.toLowerCase().includes(q) ||
      item.location.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q);
    return catMatch && textMatch;
  });

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#18181B]">Production Marketplace</h1>
        <p className="text-sm text-zinc-500">
          Book Los Angeles camera packages, lighting, grip, audio, and key crew. The coordinator negotiates inside your Saved Rules and will not hold anything those rules reject.
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-3 lg:items-center lg:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(event) => onSearch(event.target.value)}
            placeholder="Search equipment, vendor, or neighborhood…"
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#E7E5E0] rounded-xl focus:outline-none focus:border-[#18181B]"
          />
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => onCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border transition-colors ${
                category === cat ? 'bg-[#18181B] text-white border-[#18181B]' : 'bg-white text-zinc-600 border-[#E7E5E0] hover:text-[#18181B]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {listings.length === 0 && <p className="text-sm text-zinc-500">No listings match that search.</p>}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {listings.map((item) => (
          <button
            key={item.id}
            type="button"
            data-testid={`listing-${item.id}`}
            onClick={() => onOpen(item)}
            className="text-left bg-white border border-[#E7E5E0] rounded-2xl overflow-hidden flex flex-col hover:border-zinc-400 transition-colors"
          >
            <StudioVisual type={item.visualType} title={item.title} />
            <div className="p-4 flex-1 flex flex-col gap-3 w-full">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[11px] text-zinc-500 font-medium">{item.category}</span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-600">
                    <span className={`w-1.5 h-1.5 rounded-full ${item.available ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                    {item.available ? 'Available' : 'Waitlist'}
                  </span>
                </div>
                <h2 className="text-sm font-semibold text-[#18181B] leading-snug">{item.title}</h2>
                <p className="text-xs text-zinc-500 mt-1">{item.vendor}</p>
              </div>
              <div className="mt-auto pt-3 border-t border-[#F1EFEA] flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1 text-zinc-500">
                  <MapPin className="w-3 h-3" />
                  {item.location}
                </span>
                <span className="inline-flex items-center gap-1 font-medium text-zinc-700">
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                  {item.rating.toFixed(1)}
                </span>
                <span className="text-sm font-semibold text-[#18181B]">
                  {fmtMoney(item.dayRate)}
                  <span className="text-[11px] font-normal text-zinc-500">/d</span>
                </span>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
