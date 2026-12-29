import { NEW_TERMS } from "./generated/lists";

/** Every term in one or two plain sentences. Also shown as notes inside lessons. */
export interface Term {
  id: string;
  term: string;
  meaning: string;
  lesson?: string;
}

const FIRST: Term[] = [
  { id: "almost-surely", term: "Almost surely", meaning: "With probability 1. Exceptions can be imagined, but together they have probability 0.", lesson: "5.4" },
  { id: "at-the-money", term: "At the money", meaning: "An option whose strike equals the current price, or the forward price.", lesson: "9.5" },
  { id: "autocorrelation", term: "Autocorrelation", meaning: "How strongly a series resembles its own recent past. High autocorrelation means neighbouring days repeat much of the same information.", lesson: "3.9" },
  { id: "brownian-motion", term: "Brownian motion", meaning: "A random path that never jumps, whose moves over separate time spans are independent and normal, with variance equal to the time elapsed.", lesson: "6.2" },
  { id: "call", term: "Call option", meaning: "The right, but not the duty, to buy something at a fixed price on or before a set date.", lesson: "9.5" },
  { id: "cauchy", term: "Cauchy distribution", meaning: "A bell-shaped distribution with tails so heavy that it has no mean. Averages of its draws never settle.", lesson: "2.7" },
  { id: "confidence-interval", term: "95% confidence interval", meaning: "A range built so that, if you repeated the whole exercise many times, about 95% of the ranges would contain the true value.", lesson: "3.3" },
  { id: "converge-in-probability", term: "Convergence in probability", meaning: "For any error you name, the chance of being further away than that shrinks to zero as the sample grows.", lesson: "5.4" },
  { id: "diffusion", term: "Diffusion", meaning: "Random movement without jumps, driven by Brownian motion.", lesson: "8.1" },
  { id: "discount-factor", term: "Discount factor", meaning: "What one unit of money paid at a future date is worth today.", lesson: "9.2" },
  { id: "drift", term: "Drift", meaning: "The average direction of a random process, per unit of time.", lesson: "6.8" },
  { id: "expected-value", term: "Expected value", meaning: "The average of all possible outcomes, each weighted by its probability. Also called the mean.", lesson: "2.4" },
  { id: "forward", term: "Forward price", meaning: "The price agreed today for a purchase on a later date, set so that nobody pays anything now.", lesson: "9.4" },
  { id: "iid", term: "Independent and identically distributed", meaning: "Every draw comes from the same distribution, and no draw tells you anything about another. Shortened to i.i.d.", lesson: "2.8" },
  { id: "implied-volatility", term: "Implied volatility", meaning: "The volatility you must put into the Black-Scholes formula to get the price the option actually trades at.", lesson: "14.1" },
  { id: "ito-lemma", term: "Itô's lemma", meaning: "The chain rule for functions of a Brownian path. It has an extra term, because squared moves add up instead of vanishing.", lesson: "7.4" },
  { id: "jump", term: "Jump", meaning: "A sudden move with no prices traded in between. No amount of zooming in turns it into small steps.", lesson: "8.8" },
  { id: "lognormal", term: "Lognormal", meaning: "Describes a quantity whose logarithm is normal. It is always positive and has a long right tail.", lesson: "2.6" },
  { id: "moneyness", term: "Moneyness", meaning: "How far a strike is from the forward price. Often measured as the log of strike over forward.", lesson: "9.5" },
  { id: "monte-carlo", term: "Monte Carlo", meaning: "Estimating a quantity by simulating it many times and averaging.", lesson: "15.1" },
  { id: "newey-west", term: "Newey-West standard error", meaning: "A standard error that allows for each day resembling the days before it. It is usually larger than the ordinary one.", lesson: "3.6" },
  { id: "partition", term: "Partition", meaning: "A way of cutting a time span into pieces.", lesson: "6.4" },
  { id: "payoff", term: "Payoff", meaning: "What an option is worth at the moment it expires.", lesson: "9.5" },
  { id: "placebo", term: "Placebo date", meaning: "A date on which nothing happened, tested as if something had. If fake dates give results as large as the real one, the real one proves little.", lesson: "3.3" },
  { id: "put", term: "Put option", meaning: "The right, but not the duty, to sell something at a fixed price on or before a set date.", lesson: "9.5" },
  { id: "put-call-parity", term: "Put-call parity", meaning: "A fixed link between the prices of a call and a put with the same strike and expiry. If it breaks, there is free money.", lesson: "9.7" },
  { id: "quadratic-variation", term: "Quadratic variation", meaning: "What the squared moves of a path add up to as you measure more and more often. For Brownian motion it equals the time elapsed.", lesson: "6.4" },
  { id: "risk-neutral", term: "Risk-neutral measure", meaning: "A re-weighting of probabilities, written Q, under which every asset grows at the interest rate on average. It is for pricing, not for forecasting.", lesson: "10.2" },
  { id: "sample-average", term: "Sample average", meaning: "The sum of the values you observed divided by how many there are.", lesson: "2.13" },
  { id: "seed", term: "Seed", meaning: "A starting number for a random number generator. The same seed gives the same random numbers, so results can be repeated.", lesson: "1.6" },
  { id: "skew", term: "Skew", meaning: "How much more volatility the market charges for low strikes than for high ones.", lesson: "14.3" },
  { id: "smile", term: "Volatility smile", meaning: "The curve you get by plotting implied volatility against strike. Black-Scholes says it should be flat. It is not.", lesson: "14.3" },
  { id: "spot", term: "Spot price", meaning: "The price for buying something right now.", lesson: "9.3" },
  { id: "standard-deviation", term: "Standard deviation", meaning: "The typical distance of an outcome from the mean, in the same units as the outcome. The square root of the variance.", lesson: "2.4" },
  { id: "standard-error", term: "Standard error", meaning: "The standard deviation of an estimate: how far it would typically move if you collected a new sample. For an average it is σ/√n.", lesson: "3.1" },
  { id: "strike", term: "Strike price", meaning: "The fixed price at which an option lets you buy or sell.", lesson: "9.5" },
  { id: "variance", term: "Variance", meaning: "The average squared distance from the mean.", lesson: "2.4" },
  { id: "volatility", term: "Volatility", meaning: "The standard deviation of log returns, scaled to one year.", lesson: "14.1" },
];

const known = new Set(FIRST.map((g) => g.id));
/** The first words, and those the lessons add in their meta.ts. If two lessons explain a word, the first one counts. */
export const GLOSSARY: Term[] = [...FIRST, ...NEW_TERMS.filter((g) => !known.has(g.id) && known.add(g.id))].sort((a, b) => a.term.localeCompare(b.term, "en"));

export const term = (id: string) => {
  const found = GLOSSARY.find((g) => g.id === id);
  if (!found) throw new Error(`No glossary term "${id}"`);
  return found;
};
