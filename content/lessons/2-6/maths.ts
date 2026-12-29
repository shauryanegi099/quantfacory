/** Waiting times at a bus stop, in minutes. All three lines make you wait 10 minutes on average. */
export interface BusLine {
  name: string;
  /** chance that the wait is longer than x */
  longer: (x: number) => number;
  /** average further wait, once you have waited s */
  further: (s: number) => number;
  /** one wait, from two uniform draws */
  wait: (u: number, v: number) => number;
}

/** Line C: most gaps are short and some are long, because the buses bunch. */
export const SHORT = { share: 0.7, mean: 4 };
export const LONG = { share: 0.3, mean: 24 };
const bunched = (x: number) => SHORT.share * Math.exp(-x / SHORT.mean) + LONG.share * Math.exp(-x / LONG.mean);

export const LINES: Record<string, BusLine> = {
  timetable: { name: "A: every 20 minutes exactly", longer: (x) => Math.max(1 - x / 20, 0), further: (s) => (20 - s) / 2, wait: (u) => 20 * u },
  random: { name: "B: at random", longer: (x) => Math.exp(-x / 10), further: () => 10, wait: (u) => -10 * Math.log(u) },
  bunched: {
    name: "C: at random, in bunches",
    longer: bunched,
    further: (s) => (SHORT.share * SHORT.mean * Math.exp(-s / SHORT.mean) + LONG.share * LONG.mean * Math.exp(-s / LONG.mean)) / bunched(s),
    wait: (u, v) => -(v < SHORT.share ? SHORT.mean : LONG.mean) * Math.log(u),
  },
};
