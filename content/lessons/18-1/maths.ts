/** Power utility with relative risk aversion g. g = 1 is the logarithm, g = 0 counts money only. */
export const power = (x: number, g: number) => (Math.abs(g - 1) < 1e-9 ? Math.log(x) : x ** (1 - g) / (1 - g));
export const powerBack = (u: number, g: number) => (Math.abs(g - 1) < 1e-9 ? Math.exp(u) : ((1 - g) * u) ** (1 / (1 - g)));

export type Bet = { chance: number; wealth: number }[];
export const average = (bet: Bet) => bet.reduce((s, b) => s + b.chance * b.wealth, 0);
/** The sure wealth that is as good as the bet. Scaled by the average, so that large powers stay finite. */
export function sureWealth(bet: Bet, g: number): number {
  const m = average(bet);
  return m * powerBack(bet.reduce((s, b) => s + b.chance * power(b.wealth / m, g), 0), g);
}

/** The concert: 60,000 on average, more in the dry and less in the rain. */
export const CONCERT = 60000;
export const concert = (savings: number, swing: number): Bet => [
  { chance: 0.5, wealth: savings + CONCERT - swing },
  { chance: 0.5, wealth: savings + CONCERT + swing },
];
export const surePrice = (savings: number, swing: number, g: number) => sureWealth(concert(savings, swing), g) - savings;
/** Average minus half the risk aversion times the variance. */
export const quickPrice = (savings: number, swing: number, g: number) => CONCERT - (0.5 * g * swing * swing) / (savings + CONCERT);

/** Bets on a wealth of 1 with mean 0 and standard deviation sd. */
export const evenBet = (sd: number): Bet => [
  { chance: 0.5, wealth: 1 - sd },
  { chance: 0.5, wealth: 1 + sd },
];
export const crashBet = (sd: number): Bet => [
  { chance: 0.1, wealth: 1 - 3 * sd },
  { chance: 0.9, wealth: 1 + sd / 3 },
];

/** What a share x in a risky fund is worth a year above cash: average minus half of g times the variance. */
export const worth = (x: number, mu: number, vol: number, g: number) => x * mu - 0.5 * g * (x * vol) ** 2;
export const bestShare = (mu: number, vol: number, g: number) => mu / (g * vol * vol);
