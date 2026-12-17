/** Locale-independent dollar text so tests and the UI match. */
export function fmtMoney(n: number): string {
  const rounded = Math.round(n);
  const sign = rounded < 0 ? '-' : '';
  const body = Math.abs(rounded)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${sign}$${body}`;
}

export function fmtSignedMoney(n: number): string {
  const rounded = Math.round(n);
  if (rounded === 0) return '$0';
  const abs = fmtMoney(Math.abs(rounded));
  return rounded > 0 ? `+${abs}` : `-${abs}`;
}

export function fmtPct(fraction: number): string {
  return `${Math.round(fraction * 100)}%`;
}

export function roundScores(scores: Record<string, number>): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [key, value] of Object.entries(scores)) {
    out[key] = Math.round(value * 100) / 100;
  }
  return out;
}
