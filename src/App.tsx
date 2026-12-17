import React, { useState, useMemo } from 'react';
import {
  Clapperboard,
  Search,
  MapPin,
  Star,
  X,
  ArrowRight,
  Undo2,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  Minus,
  Plus,
  Clock,
  SlidersHorizontal
} from 'lucide-react';

// 8 Los Angeles film & commercial production equipment & crew listings
const LISTINGS = [
  {
    id: 'arri-alexa-mini-lf',
    title: 'ARRI Alexa Mini LF Package',
    category: 'Cameras',
    visualType: 'camera',
    vendor: 'CineGear Burbank',
    location: 'Burbank',
    dayRate: 2450,
    vendorFloor: 2220,
    openingQuote: 2680,
    rating: 4.9,
    reviewCount: 42,
    available: true,
    defaultDepositPct: 20,
    defaultCancelHours: 48,
    behavior: 'standard',
    specs: 'LPL mount, MVF-2 viewfinder, 4× 2TB Codex Compact Drives, ARRI baseplate, LMB 4×5 matte box, 4× V-Mount 150Wh batteries, OConnor 2575D fluid head.',
    policies: '20% refundable deposit · Free cancellation up to 48 hrs before pickup · COI required prior to dispatch.'
  },
  {
    id: 'sony-venice-2',
    title: 'LED Fresnel & Tungsten Lighting Package',
    category: 'Lighting & Grip',
    visualType: 'light',
    vendor: 'SunStage Lighting',
    location: 'Hollywood',
    dayRate: 1350,
    vendorFloor: 1180,
    openingQuote: 1520,
    rating: 4.8,
    reviewCount: 31,
    available: true,
    defaultDepositPct: 15,
    defaultCancelHours: 48,
    behavior: 'standard',
    specs: '2× Aputure 1200d Pro, 2× ARRI SkyPanel S60-C, 4× Fresnel 650W–2K heads, combo stands, stingers, sandbags, wireless LumenRadio CRMX transmitter.',
    policies: '15% refundable deposit · Free cancellation up to 48 hrs before load-in.'
  },
  {
    id: 'apex-grip-truck',
    title: '3-Ton Grip Truck & Doorway Dolly',
    category: 'Lighting & Grip',
    visualType: 'grip',
    vendor: 'Apex Grip & Electric',
    location: 'Van Nuys',
    dayRate: 1480,
    vendorFloor: 1320,
    openingQuote: 1640,
    rating: 4.4,
    reviewCount: 19,
    available: true,
    defaultDepositPct: 20,
    defaultCancelHours: 48,
    behavior: 'late_fee',
    specs: 'Fully stocked 3-ton grip truck, doorway dolly with 24ft straight & curved track, C-stands, 12×12 frame kit, silks, solids, apple boxes, expendables cart.',
    policies: '20% standard deposit listed · Free cancellation up to 48 hrs prior · Rush prep fees subject to schedule.'
  },
  {
    id: 'technocrane-jib',
    title: '12ft Telescoping Jib & Remote Head',
    category: 'Cameras',
    visualType: 'jib',
    vendor: 'Westside Motion Systems',
    location: 'Culver City',
    dayRate: 1950,
    vendorFloor: 1740,
    openingQuote: 2150,
    rating: 4.9,
    reviewCount: 27,
    available: true,
    defaultDepositPct: 20,
    defaultCancelHours: 48,
    behavior: 'standard',
    specs: '12ft compact telescoping arm, 3-axis stabilized remote head, Mitchell base rolling tripod, Preston hand unit integration, counterweight set.',
    policies: '20% refundable deposit · Free cancellation up to 48 hrs before call time · Technician optional.'
  },
  {
    id: 'nighthawk-sound-kit',
    title: 'Production Sound Mixer & Boom Kit',
    category: 'Audio',
    visualType: 'sound',
    vendor: 'Nighthawk Sound',
    location: 'DTLA',
    dayRate: 820,
    vendorFloor: 720,
    openingQuote: 940,
    rating: 4.5,
    reviewCount: 23,
    available: true,
    defaultDepositPct: 15,
    defaultCancelHours: 48,
    behavior: 'unresponsive',
    specs: 'Sound Devices 833 recorder, 4× Lectrosonics digital wireless lavs, Sennheiser MKH 416 shotgun, carbon boom pole, 3× Tentacle Sync timecode boxes.',
    policies: '15% refundable deposit · Free cancellation up to 48 hrs before shoot.'
  },
  {
    id: 'commercial-dp',
    title: 'Director of Photography — Commercials',
    category: 'Key Crew',
    visualType: 'crew',
    vendor: 'FrameWork Roster',
    location: 'Hollywood',
    dayRate: 2100,
    vendorFloor: 1880,
    openingQuote: 2320,
    rating: 5.0,
    reviewCount: 38,
    available: true,
    defaultDepositPct: 20,
    defaultCancelHours: 72,
    behavior: 'standard',
    specs: '10-hour commercial day rate. Automotive, tabletop, and lifestyle credits. Includes pre-light scout call, director treatment review, and lighting plot.',
    policies: '20% booking hold deposit · 72 hr cancellation window · Overtime billed at 1.5× after 10 hrs.'
  },
  {
    id: 'gaffer-sprinter',
    title: 'Commercial Gaffer & 2-Ton Sprinter',
    category: 'Key Crew',
    visualType: 'gaffer',
    vendor: 'KeyLight Production',
    location: 'Culver City',
    dayRate: 1650,
    vendorFloor: 1460,
    openingQuote: 1820,
    rating: 4.8,
    reviewCount: 29,
    available: true,
    defaultDepositPct: 20,
    defaultCancelHours: 48,
    behavior: 'standard',
    specs: 'Senior commercial gaffer (10-hr day) plus stocked 2-ton Sprinter van with Astera Titan tubes, flags, diffusion, dimmer rack, and distribution.',
    policies: '20% refundable deposit · Free cancellation up to 48 hrs prior · Includes 30-mile LA studio zone.'
  },
  {
    id: 'video-village',
    title: 'Wireless Video Village & QTake Cart',
    category: 'Cameras',
    visualType: 'village',
    vendor: 'CineGear Burbank',
    location: 'Burbank',
    dayRate: 980,
    vendorFloor: 860,
    openingQuote: 1120,
    rating: 4.9,
    reviewCount: 34,
    available: false,
    defaultDepositPct: 15,
    defaultCancelHours: 48,
    behavior: 'standard',
    specs: 'Dual SmallHD 24" OLED client monitors, Teradek Bolt 6 LT 1500 TX/RX kit, rolling Inovativ cart, V-Mount power distribution, sunhoods.',
    policies: '15% refundable deposit · Free cancellation up to 48 hrs before pickup.'
  }
];

const CATEGORIES = ['All', 'Cameras', 'Lighting & Grip', 'Key Crew', 'Audio'];
const AUDIT_ACTIONS = ['All', 'Hold Placed', 'Escalation Flagged', 'Counter Sent', 'Deal Approved', 'Hold Rolled Back', 'Vendor Timeout'];

function fmtMoney(n) {
  return '$' + Math.round(n).toLocaleString();
}

function nowTime() {
  return new Date().toLocaleTimeString([], {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
}

// Bespoke dark-studio minimalist SVG illustrations for each equipment/crew category
function StudioVisual({ type, title, heightClass = 'h-44' }) {
  return (
    <div className={`relative w-full ${heightClass} bg-[#18181B] overflow-hidden flex items-center justify-center`}>
      <div
        className="absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            type === 'light' || type === 'gaffer'
              ? 'radial-gradient(circle at 50% 28%, rgba(251,191,36,0.34), transparent 64%)'
              : type === 'sound'
              ? 'radial-gradient(circle at 68% 35%, rgba(56,189,248,0.28), transparent 60%)'
              : type === 'grip' || type === 'jib'
              ? 'radial-gradient(circle at 35% 70%, rgba(16,185,129,0.22), transparent 60%)'
              : type === 'village'
              ? 'radial-gradient(circle at 50% 45%, rgba(148,163,184,0.25), transparent 62%)'
              : 'radial-gradient(circle at 32% 28%, rgba(251,191,36,0.22), transparent 62%)'
        }}
      />

      {type === 'camera' && (
        <svg viewBox="0 0 320 140" className="w-[78%] max-w-[260px] h-auto relative z-10" aria-label={title}>
          <rect x="64" y="102" width="186" height="5" rx="2" fill="#52525B" />
          <polygon points="44,54 74,62 74,98 44,104" fill="#27272A" stroke="#71717A" strokeWidth="1.5" />
          <rect x="74" y="66" width="44" height="28" rx="3" fill="#18181B" stroke="#A1A1AA" strokeWidth="1.5" />
          <rect x="118" y="48" width="96" height="50" rx="6" fill="#27272A" stroke="#D4D4D8" strokeWidth="1.5" />
          <rect x="129" y="58" width="42" height="18" rx="2" fill="#09090B" stroke="#52525B" />
          <text x="134" y="70" fill="#FBBF24" fontSize="8" fontFamily="monospace" fontWeight="bold">LF 4.5K</text>
          <path d="M136 48 L136 34 L198 34 L198 48" fill="none" stroke="#A1A1AA" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="214" y="54" width="22" height="40" rx="3" fill="#18181B" stroke="#71717A" strokeWidth="1.5" />
          <circle cx="225" cy="84" r="3" fill="#10B981" />
        </svg>
      )}

      {(type === 'light' || type === 'gaffer') && (
        <svg viewBox="0 0 320 140" className="w-[74%] max-w-[240px] h-auto relative z-10" aria-label={title}>
          <line x1="160" y1="78" x2="122" y2="124" stroke="#71717A" strokeWidth="2" strokeLinecap="round" />
          <line x1="160" y1="78" x2="198" y2="124" stroke="#71717A" strokeWidth="2" strokeLinecap="round" />
          <line x1="160" y1="78" x2="160" y2="126" stroke="#52525B" strokeWidth="2" strokeLinecap="round" />
          <rect x="108" y="28" width="104" height="50" rx="5" fill="#27272A" stroke="#D4D4D8" strokeWidth="1.5" />
          <rect x="116" y="36" width="88" height="34" rx="3" fill="#FEF3C7" opacity="0.9" />
          <line x1="160" y1="36" x2="160" y2="70" stroke="#F59E0B" strokeWidth="1" opacity="0.45" />
          {type === 'gaffer' && (
            <rect x="64" y="36" width="22" height="42" rx="3" fill="#18181B" stroke="#A1A1AA" strokeWidth="1.2" />
          )}
        </svg>
      )}

      {type === 'grip' && (
        <svg viewBox="0 0 320 140" className="w-[78%] max-w-[250px] h-auto relative z-10" aria-label={title}>
          <line x1="40" y1="108" x2="280" y2="108" stroke="#71717A" strokeWidth="3" strokeLinecap="round" />
          <line x1="40" y1="98" x2="280" y2="98" stroke="#52525B" strokeWidth="2" strokeLinecap="round" />
          <rect x="96" y="64" width="128" height="24" rx="4" fill="#27272A" stroke="#D4D4D8" strokeWidth="1.5" />
          <circle cx="116" cy="96" r="8" fill="#18181B" stroke="#A1A1AA" strokeWidth="1.5" />
          <circle cx="204" cy="96" r="8" fill="#18181B" stroke="#A1A1AA" strokeWidth="1.5" />
          <rect x="128" y="38" width="10" height="26" rx="2" fill="#52525B" />
          <rect x="148" y="26" width="38" height="16" rx="2" fill="#27272A" stroke="#A1A1AA" strokeWidth="1.2" />
        </svg>
      )}

      {type === 'jib' && (
        <svg viewBox="0 0 320 140" className="w-[78%] max-w-[250px] h-auto relative z-10" aria-label={title}>
          <line x1="90" y1="122" x2="112" y2="86" stroke="#71717A" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="134" y1="122" x2="112" y2="86" stroke="#71717A" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="62" y1="96" x2="242" y2="34" stroke="#D4D4D8" strokeWidth="4" strokeLinecap="round" />
          <rect x="50" y="88" width="22" height="18" rx="2" fill="#27272A" stroke="#A1A1AA" strokeWidth="1.5" />
          <rect x="234" y="34" width="28" height="24" rx="3" fill="#27272A" stroke="#10B981" strokeWidth="1.5" />
          <circle cx="112" cy="80" r="6" fill="#18181B" stroke="#D4D4D8" strokeWidth="1.5" />
        </svg>
      )}

      {type === 'sound' && (
        <svg viewBox="0 0 320 140" className="w-[78%] max-w-[250px] h-auto relative z-10" aria-label={title}>
          <rect x="76" y="34" width="168" height="72" rx="6" fill="#27272A" stroke="#A1A1AA" strokeWidth="1.5" />
          <rect x="90" y="46" width="66" height="22" rx="3" fill="#09090B" stroke="#52525B" />
          <rect x="96" y="54" width="22" height="4" rx="1" fill="#10B981" />
          <rect x="122" y="54" width="14" height="4" rx="1" fill="#F59E0B" />
          <rect x="96" y="61" width="32" height="3" rx="1" fill="#38BDF8" />
          {[178, 198, 218].map((cx) => (
            <circle key={cx} cx={cx} cy="56" r="7" fill="#18181B" stroke="#D4D4D8" strokeWidth="1.2" />
          ))}
          {[100, 126, 152, 178, 204].map((cx) => (
            <circle key={`k-${cx}`} cx={cx} cy="86" r="6" fill="#18181B" stroke="#71717A" strokeWidth="1.2" />
          ))}
        </svg>
      )}

      {type === 'crew' && (
        <svg viewBox="0 0 320 140" className="w-[72%] max-w-[220px] h-auto relative z-10" aria-label={title}>
          <circle cx="160" cy="48" r="18" fill="#27272A" stroke="#D4D4D8" strokeWidth="1.5" />
          <path d="M116 114 C116 86, 204 86, 204 114" fill="#27272A" stroke="#D4D4D8" strokeWidth="1.5" />
          <path d="M142 46 A18 18 0 0 1 178 46" fill="none" stroke="#10B981" strokeWidth="2.5" />
          <rect x="137" y="45" width="5" height="10" rx="2" fill="#10B981" />
          <rect x="178" y="45" width="5" height="10" rx="2" fill="#10B981" />
          <text x="160" y="128" textAnchor="middle" fill="#A1A1AA" fontSize="8" fontFamily="monospace" letterSpacing="1.4">
            DIRECTOR OF PHOTOGRAPHY
          </text>
        </svg>
      )}

      {type === 'village' && (
        <svg viewBox="0 0 320 140" className="w-[80%] max-w-[260px] h-auto relative z-10" aria-label={title}>
          <rect x="52" y="34" width="98" height="62" rx="4" fill="#09090B" stroke="#D4D4D8" strokeWidth="1.5" />
          <rect x="170" y="34" width="98" height="62" rx="4" fill="#09090B" stroke="#D4D4D8" strokeWidth="1.5" />
          <rect x="62" y="44" width="78" height="42" rx="2" fill="#27272A" />
          <rect x="180" y="44" width="78" height="42" rx="2" fill="#27272A" />
          <line x1="101" y1="96" x2="101" y2="112" stroke="#71717A" strokeWidth="3" />
          <line x1="219" y1="96" x2="219" y2="112" stroke="#71717A" strokeWidth="3" />
          <line x1="44" y1="112" x2="276" y2="112" stroke="#A1A1AA" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
}

// Pre-seeded active provisional hold so Active Deals and Audit Log feel alive immediately
const INITIAL_DEAL = {
  id: 'deal-initial-1',
  listing: LISTINGS[0],
  brief: {
    shootDays: 2,
    maxBudgetPerDay: 2450,
    notes: 'Stage prep morning prior, standard 10-hour shoot days.'
  },
  status: 'provisional_hold', // provisional_hold | needs_approval | unresponsive | released | approved
  summary: 'Provisional hold secured within your daily rate ceiling and deposit limits. You may undo this hold anytime within the grace window.',
  offer: {
    dailyRate: 2380,
    totalRate: 4760,
    depositPct: 20,
    nonRefundable: false,
    cancelHours: 48,
    extraFees: 0
  },
  transcript: [
    {
      round: 1,
      actor: 'Coordinator Agent',
      tone: 'pass',
      text: 'Dispatched brief for ARRI Alexa Mini LF Package (2 days). Ceiling: $2,450/day ($4,900 total), max 20% deposit, 48h free cancel.'
    },
    {
      round: 1,
      actor: 'Vendor Agent (CineGear Burbank)',
      tone: 'warn',
      text: 'Opened at $2,680/day ($5,360 total) with 20% refundable deposit and 48h cancellation window.'
    },
    {
      round: 2,
      actor: 'Coordinator Agent',
      tone: 'pass',
      text: 'Countered at $2,320/day for consecutive 2-day booking with standard refundable deposit.'
    },
    {
      round: 3,
      actor: 'Vendor Agent (CineGear Burbank)',
      tone: 'pass',
      text: 'Confirmed $2,380/day ($4,760 total), 20% refundable deposit, 48h free cancel, $0 additional fees.'
    }
  ],
  createdAt: '09:14:22'
};

export default function App() {
  const [activeTab, setActiveTab] = useState('marketplace'); // marketplace | deals | rules | audit

  // Marketplace filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Slide-over Listing Brief Drawer
  const [drawerListing, setDrawerListing] = useState(null);
  const [briefDays, setBriefDays] = useState(2);
  const [briefBudget, setBriefBudget] = useState(2450);
  const [briefNotes, setBriefNotes] = useState('');

  // Saved Rules (Global Autonomous Authority Limits)
  const [rules, setRules] = useState({
    maxAutonomousDailyRate: 2600,
    maxDepositPct: 20,
    minCancelHours: 48,
    autoHoldDeals: true
  });
  const [rulesSavedNotice, setRulesSavedNotice] = useState(false);

  // Active Deals
  const [deals, setDeals] = useState([INITIAL_DEAL]);
  const [openLogIds, setOpenLogIds] = useState({});

  // Audit Log
  const [auditSearch, setAuditSearch] = useState('');
  const [auditFilter, setAuditFilter] = useState('All');
  const [auditEvents, setAuditEvents] = useState([
    {
      id: 'aud-seed-2',
      time: '09:14:22',
      dealTitle: 'ARRI Alexa Mini LF Package',
      actor: 'Coordinator',
      action: 'Hold Placed',
      tone: 'emerald',
      summary: 'Secured 2-day provisional hold at $2,380/day ($4,760 total) with CineGear Burbank.'
    },
    {
      id: 'aud-seed-1',
      time: '09:14:18',
      dealTitle: 'ARRI Alexa Mini LF Package',
      actor: 'Coordinator',
      action: 'Counter Sent',
      tone: 'amber',
      summary: 'Countered $2,680/day opening quote down to $2,320/day within producer rules.'
    }
  ]);

  const appendAudit = (dealTitle, actor, action, tone, summary) => {
    setAuditEvents((prev) => [
      {
        id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        time: nowTime(),
        dealTitle,
        actor,
        action,
        tone,
        summary
      },
      ...prev
    ]);
  };

  // Escalation badge count for Active Deals link
  const attentionCount = useMemo(
    () => deals.filter((d) => d.status === 'needs_approval' || d.status === 'unresponsive').length,
    [deals]
  );

  // Filtered Marketplace listings
  const filteredListings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return LISTINGS.filter((item) => {
      const catMatch = selectedCategory === 'All' || item.category === selectedCategory;
      const textMatch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.vendor.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [searchQuery, selectedCategory]);

  // Filtered Audit Log
  const filteredAudit = useMemo(() => {
    const q = auditSearch.trim().toLowerCase();
    return auditEvents.filter((ev) => {
      const actionMatch = auditFilter === 'All' || ev.action === auditFilter;
      const textMatch =
        !q ||
        ev.dealTitle.toLowerCase().includes(q) ||
        ev.actor.toLowerCase().includes(q) ||
        ev.action.toLowerCase().includes(q) ||
        ev.summary.toLowerCase().includes(q);
      return actionMatch && textMatch;
    });
  }, [auditEvents, auditSearch, auditFilter]);

  const openListingDrawer = (listing) => {
    setDrawerListing(listing);
    setBriefDays(2);
    setBriefBudget(listing.dayRate);
    setBriefNotes('');
  };

  const toggleLog = (dealId) => {
    setOpenLogIds((prev) => ({ ...prev, [dealId]: !prev[dealId] }));
  };

  // Deterministic negotiation engine driven by realistic vendor behavior + Saved Rules
  const evaluateNegotiation = (listing, shootDays, maxBudgetPerDay, notes, overrideBehavior = null) => {
    const behavior = overrideBehavior || listing.behavior;
    const totalLimit = maxBudgetPerDay * shootDays;
    const effectiveDailyCap = Math.min(maxBudgetPerDay, rules.maxAutonomousDailyRate);

    const transcript = [
      {
        round: 1,
        actor: 'Coordinator Agent',
        tone: 'pass',
        text: `Dispatched brief for ${listing.title} (${shootDays} day${shootDays > 1 ? 's' : ''}). Daily limit: ${fmtMoney(maxBudgetPerDay)}/day · Deposit rule: ≤${rules.maxDepositPct}% · Free cancel: ≥${rules.minCancelHours}h.${notes ? ` Notes: "${notes}"` : ''}`
      },
      {
        round: 1,
        actor: `Vendor Agent (${listing.vendor})`,
        tone: listing.openingQuote > maxBudgetPerDay ? 'warn' : 'pass',
        text: `Opening quote: ${fmtMoney(listing.openingQuote)}/day (${fmtMoney(listing.openingQuote * shootDays)} total), ${listing.defaultDepositPct}% deposit, ${listing.defaultCancelHours}h cancellation window.`
      }
    ];

    // Vendor unresponsive / timeout
    if (behavior === 'unresponsive') {
      transcript.push({
        round: 2,
        actor: 'Coordinator Agent',
        tone: 'pass',
        text: `Sent counter at ${fmtMoney(Math.round(maxBudgetPerDay * 0.94))}/day with ${rules.maxDepositPct}% refundable deposit.`
      });
      transcript.push({
        round: 3,
        actor: `Vendor Agent (${listing.vendor})`,
        tone: 'block',
        text: 'No response received after 8s timeout window. Coordinator stopped cleanly with $0 committed.'
      });

      return {
        status: 'unresponsive',
        summary: `${listing.vendor} did not respond before the quote window closed. No funds were held and no booking was made.`,
        offer: {
          dailyRate: 0,
          totalRate: 0,
          depositPct: 0,
          nonRefundable: false,
          cancelHours: 0,
          extraFees: 0
        },
        transcript,
        auditAction: 'Vendor Timeout',
        auditTone: 'rose',
        auditSummary: `${listing.vendor} failed to respond on round 3. Negotiation stopped with $0 held.`
      };
    }

    // Vendor slips in unquoted rush prep fee & stricter deposit on final round
    if (behavior === 'late_fee') {
      const agreedDaily = Math.round(Math.max(listing.vendorFloor, Math.min(maxBudgetPerDay, listing.dayRate)));
      const extraFees = 380;
      transcript.push({
        round: 2,
        actor: 'Coordinator Agent',
        tone: 'pass',
        text: `Countered at ${fmtMoney(agreedDaily)}/day, ${rules.maxDepositPct}% refundable deposit, $0 additional fees.`
      });
      transcript.push({
        round: 3,
        actor: `Vendor Agent (${listing.vendor})`,
        tone: 'block',
        text: `Final quote added an unquoted $380 rush prep fee and raised deposit to 50% non-refundable with 12h cancellation.`
      });

      return {
        status: 'needs_approval',
        summary: `${listing.vendor} added an unquoted $380 rush prep fee and changed the deposit to 50% non-refundable on the final round. Auto-hold was blocked for your review.`,
        offer: {
          dailyRate: agreedDaily,
          totalRate: agreedDaily * shootDays + extraFees,
          depositPct: 50,
          nonRefundable: true,
          cancelHours: 12,
          extraFees
        },
        transcript,
        auditAction: 'Escalation Flagged',
        auditTone: 'rose',
        auditSummary: `Flagged unquoted $380 rush prep fee and 50% non-refundable deposit from ${listing.vendor}.`
      };
    }

    // Standard vendor convergence
    const multiDayFactor = shootDays >= 3 ? 0.96 : 1;
    const finalDaily = Math.round(Math.max(listing.vendorFloor * multiDayFactor, maxBudgetPerDay * 0.97));
    const finalTotal = finalDaily * shootDays;

    transcript.push({
      round: 2,
      actor: 'Coordinator Agent',
      tone: 'pass',
      text: `Countered at ${fmtMoney(Math.round(maxBudgetPerDay * 0.94))}/day for ${shootDays} day${shootDays > 1 ? 's' : ''}, requesting standard ≤${rules.maxDepositPct}% deposit and ≥${rules.minCancelHours}h free cancel.`
    });

    const reasons = [];
    if (finalDaily > effectiveDailyCap) {
      reasons.push(`final daily rate (${fmtMoney(finalDaily)}) exceeds your ${fmtMoney(effectiveDailyCap)}/day limit`);
    }
    if (listing.defaultDepositPct > rules.maxDepositPct) {
      reasons.push(`deposit (${listing.defaultDepositPct}%) exceeds your ${rules.maxDepositPct}% rule`);
    }
    if (listing.defaultCancelHours < rules.minCancelHours) {
      reasons.push(`cancellation window (${listing.defaultCancelHours}h) is shorter than your ${rules.minCancelHours}h rule`);
    }
    if (!rules.autoHoldDeals) {
      reasons.push('auto-hold is turned off in your Saved Rules');
    }

    if (reasons.length > 0) {
      transcript.push({
        round: 3,
        actor: 'Coordinator Agent',
        tone: 'warn',
        text: `Vendor quoted ${fmtMoney(finalDaily)}/day (${fmtMoney(finalTotal)} total). Paused for approval: ${reasons.join('; ')}.`
      });

      return {
        status: 'needs_approval',
        summary: `Needs your decision — ${reasons.join(' and ')}.`,
        offer: {
          dailyRate: finalDaily,
          totalRate: finalTotal,
          depositPct: listing.defaultDepositPct,
          nonRefundable: false,
          cancelHours: listing.defaultCancelHours,
          extraFees: 0
        },
        transcript,
        auditAction: 'Escalation Flagged',
        auditTone: 'amber',
        auditSummary: `Paused for producer approval: ${reasons.join('; ')}.`
      };
    }

    transcript.push({
      round: 3,
      actor: `Vendor Agent (${listing.vendor})`,
      tone: 'pass',
      text: `Confirmed ${fmtMoney(finalDaily)}/day (${fmtMoney(finalTotal)} total), ${listing.defaultDepositPct}% refundable deposit, ${listing.defaultCancelHours}h free cancellation, $0 extra fees.`
    });

    return {
      status: 'provisional_hold',
      summary: `Provisional hold secured within your ${fmtMoney(totalLimit)} budget and all Saved Rules.`,
      offer: {
        dailyRate: finalDaily,
        totalRate: finalTotal,
        depositPct: listing.defaultDepositPct,
        nonRefundable: false,
        cancelHours: listing.defaultCancelHours,
        extraFees: 0
      },
      transcript,
      auditAction: 'Hold Placed',
      auditTone: 'emerald',
      auditSummary: `Secured ${shootDays}-day provisional hold at ${fmtMoney(finalDaily)}/day (${fmtMoney(finalTotal)} total).`
    };
  };

  const handleDispatchCoordinator = (e) => {
    e.preventDefault();
    if (!drawerListing) return;

    const result = evaluateNegotiation(drawerListing, briefDays, briefBudget, briefNotes);
    const newDeal = {
      id: `deal-${Date.now()}`,
      listing: drawerListing,
      brief: {
        shootDays: briefDays,
        maxBudgetPerDay: briefBudget,
        notes: briefNotes
      },
      status: result.status,
      summary: result.summary,
      offer: result.offer,
      transcript: result.transcript,
      createdAt: nowTime()
    };

    setDeals((prev) => [newDeal, ...prev]);
    if (result.status !== 'provisional_hold') {
      setOpenLogIds((prev) => ({ ...prev, [newDeal.id]: true }));
    }
    appendAudit(drawerListing.title, 'Coordinator', result.auditAction, result.auditTone, result.auditSummary);
    setDrawerListing(null);
    setActiveTab('deals');
  };

  // Deal actions
  const handleUndoHold = (deal) => {
    setDeals((prev) =>
      prev.map((d) =>
        d.id !== deal.id
          ? d
          : {
              ...d,
              status: 'released',
              summary: 'Provisional hold rolled back and released. No charges remain.',
              transcript: [
                ...d.transcript,
                {
                  round: d.transcript.length + 1,
                  actor: 'Producer',
                  tone: 'warn',
                  text: `Released provisional hold (${fmtMoney(d.offer.totalRate)}) via 1-click Undo Hold.`
                }
              ]
            }
      )
    );
    appendAudit(
      deal.listing.title,
      'Producer',
      'Hold Rolled Back',
      'amber',
      `1-click undo released ${fmtMoney(deal.offer.totalRate)} provisional hold with ${deal.listing.vendor}.`
    );
  };

  const handleCounterOriginal = (deal) => {
    const cleanTotal = deal.brief.maxBudgetPerDay * deal.brief.shootDays;
    setDeals((prev) =>
      prev.map((d) =>
        d.id !== deal.id
          ? d
          : {
              ...d,
              status: 'provisional_hold',
              summary: `Countered original clean terms (${fmtMoney(deal.brief.maxBudgetPerDay)}/day, ${rules.maxDepositPct}% deposit, $0 extra fees). Provisional hold secured.`,
              offer: {
                dailyRate: d.brief.maxBudgetPerDay,
                totalRate: cleanTotal,
                depositPct: rules.maxDepositPct,
                nonRefundable: false,
                cancelHours: rules.minCancelHours,
                extraFees: 0
              },
              transcript: [
                ...d.transcript,
                {
                  round: d.transcript.length + 1,
                  actor: 'Producer',
                  tone: 'pass',
                  text: `Countered back to original terms: ${fmtMoney(d.brief.maxBudgetPerDay)}/day, ${rules.maxDepositPct}% refundable deposit, $0 fees.`
                }
              ]
            }
      )
    );
    appendAudit(
      deal.listing.title,
      'Producer',
      'Counter Sent',
      'emerald',
      `Countered original clean terms with ${deal.listing.vendor} and secured ${fmtMoney(cleanTotal)} hold.`
    );
  };

  const handleApproveDeal = (deal) => {
    setDeals((prev) =>
      prev.map((d) =>
        d.id !== deal.id
          ? d
          : {
              ...d,
              status: 'approved',
              summary: `Approved quote at ${fmtMoney(d.offer.totalRate)} total. Booking confirmed.`,
              transcript: [
                ...d.transcript,
                {
                  round: d.transcript.length + 1,
                  actor: 'Producer',
                  tone: 'pass',
                  text: `Approved final quote (${fmtMoney(d.offer.totalRate)} total).`
                }
              ]
            }
      )
    );
    appendAudit(
      deal.listing.title,
      'Producer',
      'Deal Approved',
      'emerald',
      `Approved quote from ${deal.listing.vendor} at ${fmtMoney(deal.offer.totalRate)} total.`
    );
  };

  const handleDismissDeal = (deal) => {
    setDeals((prev) =>
      prev.map((d) =>
        d.id !== deal.id
          ? d
          : {
              ...d,
              status: 'released',
              summary: 'Deal dismissed by producer. No funds held.',
              transcript: [
                ...d.transcript,
                {
                  round: d.transcript.length + 1,
                  actor: 'Producer',
                  tone: 'warn',
                  text: 'Dismissed quote and closed negotiation.'
                }
              ]
            }
      )
    );
    appendAudit(
      deal.listing.title,
      'Producer',
      'Hold Rolled Back',
      'amber',
      `Dismissed quote from ${deal.listing.vendor} with $0 held.`
    );
  };

  const handleRetryUnresponsive = (deal) => {
    const result = evaluateNegotiation(
      deal.listing,
      deal.brief.shootDays,
      deal.brief.maxBudgetPerDay,
      deal.brief.notes,
      'standard'
    );
    setDeals((prev) =>
      prev.map((d) =>
        d.id !== deal.id
          ? d
          : {
              ...d,
              status: result.status,
              summary: result.summary,
              offer: result.offer,
              transcript: result.transcript
            }
      )
    );
    appendAudit(deal.listing.title, 'Coordinator', result.auditAction, result.auditTone, result.auditSummary);
  };

  const handleSaveRules = (e) => {
    e.preventDefault();
    setRulesSavedNotice(true);
    appendAudit(
      'Global Authority Rules',
      'Producer',
      'Deal Approved',
      'emerald',
      `Saved limits: ${fmtMoney(rules.maxAutonomousDailyRate)}/day max, ${rules.maxDepositPct}% deposit, ${rules.minCancelHours}h cancel, auto-hold ${rules.autoHoldDeals ? 'on' : 'off'}.`
    );
    setTimeout(() => setRulesSavedNotice(false), 2600);
  };

  const getStatusMeta = (status) => {
    switch (status) {
      case 'provisional_hold':
        return { label: 'Provisional Hold', pill: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
      case 'approved':
        return { label: 'Approved', pill: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
      case 'needs_approval':
        return { label: 'Needs Approval', pill: 'bg-amber-50 text-amber-800 border-amber-200' };
      case 'unresponsive':
        return { label: 'Unresponsive', pill: 'bg-rose-50 text-rose-700 border-rose-200' };
      case 'released':
        return { label: 'Released', pill: 'bg-stone-100 text-stone-600 border-stone-200' };
      default:
        return { label: status, pill: 'bg-stone-100 text-stone-600 border-stone-200' };
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F7] text-[#18181B] flex flex-col">
      {/* Top Navigation Bar */}
      <header className="bg-[#FFFFFF] border-b border-[#E7E5E0] sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setActiveTab('marketplace')}
            className="flex items-center gap-2.5 shrink-0"
          >
            <div className="w-8 h-8 rounded-lg bg-[#18181B] text-white flex items-center justify-center">
              <Clapperboard className="w-4 h-4 text-emerald-400" />
            </div>
            <span className="text-base font-semibold tracking-tight text-[#18181B]">SetLock</span>
          </button>

          <nav className="flex items-center gap-1 overflow-x-auto">
            {[
              { id: 'marketplace', label: 'Marketplace' },
              { id: 'deals', label: 'Active Deals', badge: attentionCount },
              { id: 'rules', label: 'Saved Rules' },
              { id: 'audit', label: 'Audit Log' }
            ].map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                    active
                      ? 'bg-[#FAF9F7] text-[#18181B] border border-[#E7E5E0]'
                      : 'text-zinc-500 hover:text-[#18181B]'
                  }`}
                >
                  {item.label}
                  {item.badge > 0 && (
                    <span className="text-[11px] font-semibold px-1.5 py-0.2 rounded-full bg-amber-500 text-white">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        {/* 1. MARKETPLACE VIEW */}
        {activeTab === 'marketplace' && (
          <div className="space-y-8">
            <div className="space-y-1">
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#18181B]">
                Production Marketplace
              </h1>
              <p className="text-sm text-zinc-500">
                Book Los Angeles camera packages, lighting, grip, audio, and key crew under your autonomous spending rules.
              </p>
            </div>

            {/* Search & Category Pills */}
            <div className="flex flex-col lg:flex-row gap-3 lg:items-center lg:justify-between">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search equipment, vendor, or neighborhood…"
                  className="w-full pl-9 pr-3 py-2 text-sm bg-[#FFFFFF] border border-[#E7E5E0] rounded-xl focus:outline-none focus:border-[#18181B]"
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border transition-colors ${
                      selectedCategory === cat
                        ? 'bg-[#18181B] text-white border-[#18181B]'
                        : 'bg-[#FFFFFF] text-zinc-600 border-[#E7E5E0] hover:text-[#18181B]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Responsive Listing Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {filteredListings.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openListingDrawer(item)}
                  className="text-left bg-[#FFFFFF] border border-[#E7E5E0] rounded-2xl overflow-hidden flex flex-col hover:border-zinc-400 transition-colors"
                >
                  <StudioVisual type={item.visualType} title={item.title} />

                  <div className="p-4 flex-1 flex flex-col gap-3 w-full">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-[11px] text-zinc-500 font-medium">{item.category}</span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-600">
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              item.available ? 'bg-emerald-500' : 'bg-amber-500'
                            }`}
                          />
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
        )}

        {/* 3. ACTIVE DEALS VIEW */}
        {activeTab === 'deals' && (
          <div className="space-y-6 max-w-5xl">
            <div className="flex items-end justify-between gap-4">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-[#18181B]">Active Deals</h1>
                <p className="text-sm text-zinc-500 mt-1">
                  Review provisional holds, respond to vendor escalations, or roll back any hold in one click.
                </p>
              </div>
              <span className="text-xs text-zinc-500 shrink-0">{deals.length} total</span>
            </div>

            <div className="space-y-4">
              {deals.map((deal) => {
                const meta = getStatusMeta(deal.status);
                const limitTotal = deal.brief.maxBudgetPerDay * deal.brief.shootDays;
                const isLogOpen = Boolean(openLogIds[deal.id]);

                return (
                  <article
                    key={deal.id}
                    className="bg-[#FFFFFF] border border-[#E7E5E0] rounded-2xl p-5 sm:p-6 space-y-5"
                  >
                    {/* Header Row */}
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-4 border-b border-[#F1EFEA]">
                      <div className="w-full sm:w-28 h-20 rounded-xl overflow-hidden shrink-0 border border-[#E7E5E0]">
                        <StudioVisual type={deal.listing.visualType} title={deal.listing.title} heightClass="h-full" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h2 className="text-lg font-semibold text-[#18181B]">{deal.listing.title}</h2>
                          <span className={`text-xs font-medium px-3 py-1 rounded-full border shrink-0 ${meta.pill}`}>
                            {meta.label}
                          </span>
                        </div>
                        <p className="text-xs text-zinc-500 mt-1">
                          {deal.listing.vendor} · {deal.listing.location} · {deal.brief.shootDays} day
                          {deal.brief.shootDays > 1 ? 's' : ''} · Created {deal.createdAt}
                        </p>
                      </div>
                    </div>

                    {/* Plain-English Status Summary */}
                    <div className="flex items-start gap-2.5">
                      {deal.status === 'provisional_hold' || deal.status === 'approved' ? (
                        <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                      ) : deal.status === 'needs_approval' ? (
                        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                      ) : deal.status === 'unresponsive' ? (
                        <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                      ) : (
                        <Clock className="w-5 h-5 text-zinc-400 shrink-0 mt-0.5" />
                      )}
                      <p className="text-sm text-[#18181B] leading-relaxed">{deal.summary}</p>
                    </div>

                    {/* Side-by-Side Limit vs Quote */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="rounded-xl bg-[#FAF9F7] border border-[#E7E5E0] p-4 space-y-2.5 text-sm">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 block">
                          Your Limit
                        </span>
                        <div className="flex justify-between">
                          <span className="text-zinc-500">Total Rate</span>
                          <span className="font-semibold text-[#18181B]">{fmtMoney(limitTotal)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-zinc-500">Deposit</span>
                          <span className="font-medium text-[#18181B]">≤ {rules.maxDepositPct}% refundable</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-zinc-500">Free Cancel</span>
                          <span className="font-medium text-[#18181B]">≥ {rules.minCancelHours} hrs</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-zinc-500">Extra Fees</span>
                          <span className="font-medium text-[#18181B]">$0</span>
                        </div>
                      </div>

                      <div className="rounded-xl bg-[#FFFFFF] border border-[#E7E5E0] p-4 space-y-2.5 text-sm">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 block">
                          Vendor Quote
                        </span>
                        <div className="flex justify-between">
                          <span className="text-zinc-500">Total Rate</span>
                          <span
                            className={`font-semibold ${
                              deal.offer.totalRate > limitTotal ? 'text-rose-700' : 'text-[#18181B]'
                            }`}
                          >
                            {deal.status === 'unresponsive' ? 'No response' : fmtMoney(deal.offer.totalRate)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-zinc-500">Deposit</span>
                          <span
                            className={`font-medium ${
                              deal.offer.depositPct > rules.maxDepositPct || deal.offer.nonRefundable
                                ? 'text-rose-700'
                                : 'text-[#18181B]'
                            }`}
                          >
                            {deal.status === 'unresponsive'
                              ? '—'
                              : `${deal.offer.depositPct}%${deal.offer.nonRefundable ? ' non-refundable' : ' refundable'}`}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-zinc-500">Free Cancel</span>
                          <span
                            className={`font-medium ${
                              deal.offer.cancelHours > 0 && deal.offer.cancelHours < rules.minCancelHours
                                ? 'text-amber-700'
                                : 'text-[#18181B]'
                            }`}
                          >
                            {deal.status === 'unresponsive' ? '—' : `${deal.offer.cancelHours} hrs`}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-zinc-500">Extra Fees</span>
                          <span
                            className={`font-medium ${
                              deal.offer.extraFees > 0 ? 'text-rose-700' : 'text-[#18181B]'
                            }`}
                          >
                            {deal.status === 'unresponsive' ? '—' : fmtMoney(deal.offer.extraFees)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {deal.status === 'provisional_hold' && (
                          <button
                            type="button"
                            onClick={() => handleUndoHold(deal)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 text-xs font-semibold transition-colors"
                          >
                            <Undo2 className="w-3.5 h-3.5" />
                            Undo Hold
                          </button>
                        )}

                        {deal.status === 'needs_approval' && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleApproveDeal(deal)}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 text-xs font-semibold transition-colors"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => handleCounterOriginal(deal)}
                              className="px-4 py-2 rounded-xl bg-[#18181B] text-white hover:bg-zinc-800 text-xs font-semibold transition-colors"
                            >
                              Counter Original Terms
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDismissDeal(deal)}
                              className="px-4 py-2 rounded-xl border border-[#E7E5E0] text-zinc-700 hover:bg-[#FAF9F7] text-xs font-semibold transition-colors"
                            >
                              Dismiss
                            </button>
                          </>
                        )}

                        {deal.status === 'unresponsive' && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleRetryUnresponsive(deal)}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#18181B] text-white hover:bg-zinc-800 text-xs font-semibold transition-colors"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              Counter Original Terms
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDismissDeal(deal)}
                              className="px-4 py-2 rounded-xl border border-[#E7E5E0] text-zinc-700 hover:bg-[#FAF9F7] text-xs font-semibold transition-colors"
                            >
                              Dismiss
                            </button>
                          </>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleLog(deal.id)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 hover:text-[#18181B]"
                      >
                        Negotiation Log
                        {isLogOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                    </div>

                    {/* Toggleable Negotiation Log */}
                    {isLogOpen && (
                      <div className="pt-3 border-t border-[#F1EFEA] space-y-2">
                        {deal.transcript.map((entry, idx) => {
                          const border =
                            entry.tone === 'pass'
                              ? 'border-l-emerald-500'
                              : entry.tone === 'warn'
                              ? 'border-l-amber-500'
                              : 'border-l-rose-500';
                          return (
                            <div
                              key={idx}
                              className={`bg-[#FAF9F7] border border-[#E7E5E0] border-l-4 ${border} rounded-r-xl p-3 text-xs space-y-1`}
                            >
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
        )}

        {/* 4. SAVED RULES VIEW */}
        {activeTab === 'rules' && (
          <div className="max-w-2xl space-y-6">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-[#18181B]">Saved Rules</h1>
              <p className="text-sm text-zinc-500 mt-1">
                Configure global autonomous authority limits. Changes apply to every new negotiation immediately.
              </p>
            </div>

            <form
              onSubmit={handleSaveRules}
              className="bg-[#FFFFFF] border border-[#E7E5E0] rounded-2xl p-6 space-y-6"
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
                  onChange={(e) => setRules((r) => ({ ...r, maxAutonomousDailyRate: Number(e.target.value) }))}
                  className="w-full accent-[#18181B]"
                />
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
                  onChange={(e) => setRules((r) => ({ ...r, maxDepositPct: Number(e.target.value) }))}
                  className="w-full accent-[#18181B]"
                />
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
                  onChange={(e) => setRules((r) => ({ ...r, minCancelHours: Number(e.target.value) }))}
                  className="w-full accent-[#18181B]"
                />
              </div>

              <div className="pt-4 border-t border-[#F1EFEA] flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-[#18181B]">Auto-Hold Provisional Deals</p>
                  <p className="text-xs text-zinc-500">
                    Automatically place an undoable provisional hold when a quote meets all limits above.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setRules((r) => ({ ...r, autoHoldDeals: !r.autoHoldDeals }))}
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
                <span className="text-xs font-medium text-emerald-700">
                  {rulesSavedNotice ? 'Saved rules applied to new negotiations.' : ''}
                </span>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#18181B] text-white text-sm font-medium hover:bg-zinc-800 transition-colors"
                >
                  Save Rules
                </button>
              </div>
            </form>
          </div>
        )}

        {/* 5. AUDIT LOG VIEW */}
        {activeTab === 'audit' && (
          <div className="space-y-6 max-w-6xl">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-[#18181B]">Audit Log</h1>
                <p className="text-sm text-zinc-500 mt-1">
                  Searchable record of holds placed, escalations flagged, counters sent, approvals, rollbacks, and vendor timeouts.
                </p>
              </div>
              <div className="relative w-full md:w-72">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={auditSearch}
                  onChange={(e) => setAuditSearch(e.target.value)}
                  placeholder="Search audit log…"
                  className="w-full pl-9 pr-3 py-2 text-xs bg-[#FFFFFF] border border-[#E7E5E0] rounded-xl focus:outline-none focus:border-[#18181B]"
                />
              </div>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto">
              {AUDIT_ACTIONS.map((act) => (
                <button
                  key={act}
                  type="button"
                  onClick={() => setAuditFilter(act)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border transition-colors ${
                    auditFilter === act
                      ? 'bg-[#18181B] text-white border-[#18181B]'
                      : 'bg-[#FFFFFF] text-zinc-600 border-[#E7E5E0] hover:text-[#18181B]'
                  }`}
                >
                  {act}
                </button>
              ))}
            </div>

            <div className="bg-[#FFFFFF] border border-[#E7E5E0] rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#E7E5E0] bg-[#FAF9F7] text-zinc-500">
                      <th className="py-3 px-4 font-semibold">Timestamp</th>
                      <th className="py-3 px-4 font-semibold">Action</th>
                      <th className="py-3 px-4 font-semibold">Deal Title</th>
                      <th className="py-3 px-4 font-semibold">Actor</th>
                      <th className="py-3 px-4 font-semibold">Summary</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1EFEA]">
                    {filteredAudit.map((ev) => {
                      const badge =
                        ev.tone === 'emerald'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : ev.tone === 'amber'
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : 'bg-rose-50 text-rose-700 border-rose-200';
                      return (
                        <tr key={ev.id} className="hover:bg-[#FAF9F7]/60">
                          <td className="py-3 px-4 font-mono text-zinc-500 whitespace-nowrap">{ev.time}</td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <span className={`px-2 py-0.5 rounded-full border font-medium ${badge}`}>
                              {ev.action}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-semibold text-[#18181B] whitespace-nowrap">{ev.dealTitle}</td>
                          <td className="py-3 px-4 text-zinc-600 whitespace-nowrap">{ev.actor}</td>
                          <td className="py-3 px-4 text-[#18181B] min-w-[260px]">{ev.summary}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* SLIDE-OVER LISTING BRIEF DRAWER */}
      {drawerListing && (
        <div className="fixed inset-0 z-40 flex justify-end bg-[#18181B]/30 backdrop-blur-[2px]">
          <aside className="w-full max-w-md bg-[#FFFFFF] h-full border-l border-[#E7E5E0] flex flex-col shadow-xl">
            <div className="px-5 py-4 border-b border-[#E7E5E0] flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Listing Brief
              </span>
              <button
                type="button"
                onClick={() => setDrawerListing(null)}
                aria-label="Close drawer"
                className="p-1.5 rounded-lg text-zinc-500 hover:text-[#18181B] hover:bg-[#FAF9F7]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              <div className="rounded-xl overflow-hidden border border-[#E7E5E0]">
                <StudioVisual type={drawerListing.visualType} title={drawerListing.title} heightClass="h-44" />
              </div>

              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-lg font-semibold text-[#18181B] leading-snug">{drawerListing.title}</h2>
                  <span className="text-base font-semibold text-[#18181B] shrink-0">
                    {fmtMoney(drawerListing.dayRate)}
                    <span className="text-xs font-normal text-zinc-500">/d</span>
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs text-zinc-500">
                  <span>{drawerListing.vendor}</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {drawerListing.location}
                  </span>
                  <span className="inline-flex items-center gap-1 text-zinc-700 font-medium">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    {drawerListing.rating.toFixed(1)} ({drawerListing.reviewCount})
                  </span>
                </div>
                <p className="text-xs text-[#18181B] leading-relaxed pt-1">{drawerListing.specs}</p>
                <p className="text-[11px] text-zinc-500 pt-1">{drawerListing.policies}</p>
              </div>

              <form
                onSubmit={handleDispatchCoordinator}
                className="rounded-xl bg-[#FAF9F7] border border-[#E7E5E0] p-4 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#18181B]">Shoot Days</span>
                  <div className="inline-flex items-center gap-2 bg-[#FFFFFF] border border-[#E7E5E0] rounded-lg p-1">
                    <button
                      type="button"
                      onClick={() => setBriefDays((d) => Math.max(1, d - 1))}
                      className="p-1 rounded hover:bg-[#FAF9F7]"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-6 text-center text-xs font-semibold">{briefDays}</span>
                    <button
                      type="button"
                      onClick={() => setBriefDays((d) => Math.min(7, d + 1))}
                      className="p-1 rounded hover:bg-[#FAF9F7]"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <label className="font-medium text-[#18181B]">Max Daily Budget</label>
                    <span className="text-zinc-500">Total: {fmtMoney(briefBudget * briefDays)}</span>
                  </div>
                  <input
                    type="number"
                    min={300}
                    max={5000}
                    step={25}
                    value={briefBudget}
                    onChange={(e) => setBriefBudget(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm font-semibold bg-[#FFFFFF] border border-[#E7E5E0] rounded-lg focus:outline-none focus:border-[#18181B]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#18181B] block">Shoot Notes (Optional)</label>
                  <textarea
                    rows={3}
                    value={briefNotes}
                    onChange={(e) => setBriefNotes(e.target.value)}
                    placeholder="Pickup window, stage location, prep call, or special rigging needs…"
                    className="w-full px-3 py-2 text-xs bg-[#FFFFFF] border border-[#E7E5E0] rounded-lg focus:outline-none focus:border-[#18181B] resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-[#18181B] hover:bg-zinc-800 text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors"
                >
                  Dispatch Coordinator
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}