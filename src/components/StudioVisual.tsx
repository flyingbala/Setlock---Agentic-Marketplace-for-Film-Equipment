/** Dark-studio illustrations for each equipment and crew card. */
export function StudioVisual({
  type,
  title,
  heightClass = 'h-44'
}: {
  type: string;
  title: string;
  heightClass?: string;
}) {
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
          <text x="134" y="70" fill="#FBBF24" fontSize="8" fontFamily="monospace" fontWeight="bold">
            LF 4.5K
          </text>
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
          {type === 'gaffer' && <rect x="64" y="36" width="22" height="42" rx="3" fill="#18181B" stroke="#A1A1AA" strokeWidth="1.2" />}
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
