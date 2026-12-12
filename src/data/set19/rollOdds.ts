export interface RollOddsRow {
  level: number;
  odds: [number, number, number, number, number]; // 1-cost to 5-cost %
}

export const ROLL_ODDS: RollOddsRow[] = [
  { level: 2, odds: [100, 0, 0, 0, 0] },
  { level: 3, odds: [75, 25, 0, 0, 0] },
  { level: 4, odds: [55, 30, 15, 0, 0] },
  { level: 5, odds: [45, 33, 20, 2, 0] },
  { level: 6, odds: [30, 40, 25, 5, 0] },
  { level: 7, odds: [19, 30, 40, 10, 1] },
  { level: 8, odds: [17, 24, 32, 24, 3] },
  { level: 9, odds: [15, 18, 25, 30, 12] },
  { level: 10, odds: [5, 10, 20, 40, 25] },
];

export const BAG_SIZES: { cost: number; copies: number }[] = [
  { cost: 1, copies: 30 },
  { cost: 2, copies: 25 },
  { cost: 3, copies: 18 },
  { cost: 4, copies: 10 },
  { cost: 5, copies: 9 },
];
