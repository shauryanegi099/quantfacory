/** Bayes' rule, used by the animations and the facts of lesson 2.2. */

/** Belief after a positive result. `hit` and `alarm` are the chances of one when the claim is true and when it is false. */
export const bayes = (prior: number, hit: number, alarm: number) => (prior * hit) / (prior * hit + (1 - prior) * alarm);

export const logOdds = (p: number) => Math.log(p / (1 - p));
export const fromLogOdds = (x: number) => 1 / (1 + Math.exp(-x));

/** What one day adds to the log of the odds when a real strategy wins with chance `win` and luck wins half the time. */
export const evidence = (win: number, won: boolean) => Math.log((won ? win : 1 - win) / 0.5);
/** The average of that per day, if the strategy is real or if it is luck. */
export const evidenceIfReal = (win: number) => win * evidence(win, true) + (1 - win) * evidence(win, false);
export const evidenceIfLuck = (win: number) => (evidence(win, true) + evidence(win, false)) / 2;

/** Days until the average log odds of a real strategy stand for the belief `goal`. */
export const daysToBelieve = (prior: number, goal: number, win: number) => (logOdds(goal) - logOdds(prior)) / evidenceIfReal(win);
