/** Chart scales: where the ticks go. Safe to use in browser code. */

const STEPS = [1, 2, 3, 4, 5, 10, 15, 20, 25, 30, 40, 45, 50, 60, 75, 100, 125, 150, 200, 250];

/** Five round ticks from 0 that the largest count fits under. `room` keeps a little space above it, for a label. */
export function countTicks(max: number, room = false): number[] {
  const needed = (max * (room ? 1.03 : 1)) / 4;
  const step = STEPS.find(s => s >= needed) ?? Math.ceil(needed / 100) * 100;
  return [0, 1, 2, 3, 4].map(i => i * step);
}

/** Ticks every 20%, up to the first line that leaves room above the tallest bar for its label. */
export function percentTicks(shares: number[]): number[] {
  const top = Math.ceil((Math.max(...shares) + 5) / 20) * 20;
  return Array.from({ length: top / 20 + 1 }, (_, i) => i * 20);
}
