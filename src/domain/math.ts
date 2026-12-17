export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

export function roundDollar(n: number): number {
  return Math.round(n);
}

/** Never round a coordinator offer above the walk-away. */
export function roundDownTo10(n: number): number {
  return Math.floor(n / 10) * 10;
}

export function sumFees(fees: { amount: number }[]): number {
  return fees.reduce((sum, fee) => sum + fee.amount, 0);
}
