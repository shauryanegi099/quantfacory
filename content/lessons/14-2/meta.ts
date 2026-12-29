import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "one-tick-other-axis", title: "One tick, seen from the other axis", line: "The same step in price is a hairline of volatility at the forward and a whole range of it far away." },
    { slug: "quotes-out-of-reach", title: "Two quotes that no volatility reaches", line: "A line of prices rises from the floor to the cap and touches each possible quote exactly once." },
    { slug: "solver-on-trial", title: "Three hundred contracts, one solver", line: "A solver without protection is tried on a whole market. The map shows where it is thrown out and where it creeps." },
  ],
  terms: [
    { id: "vol-solver", term: "Volatility solver", meaning: "A program that takes an option price and returns its implied volatility, or says that there is none." },
    { id: "price-floor-cap", term: "Floor and cap of an option price", meaning: "The prices that a model approaches as the volatility goes to 0 and to infinity. They are the no-arbitrage bounds, and only prices strictly between them have an implied volatility." },
    { id: "round-trip", term: "Round trip", meaning: "A test of a solver: turn a known volatility into a price and the price back into a volatility, and compare." },
    { id: "silent-failure", term: "Silent failure", meaning: "A program that cannot answer and returns an ordinary-looking number all the same." },
    { id: "selection-by-failure", term: "Selection by failure", meaning: "When the cases that a program drops differ from those it keeps, so that the average of what is left is wrong." },
  ],
  formulas: [
    { name: "When an implied volatility exists", tex: "\\begin{aligned}\\text{call:}\\quad D\\max(F-K,0) &< C < DF \\\\ \\text{put:}\\quad D\\max(K-F,0) &< P < DK\\end{aligned}", says: "For a price strictly between the bounds there is exactly one volatility above 0. For any other price there is none." },
    { name: "How strongly the price reacts", tex: "\\mathcal V = \\frac{\\partial C}{\\partial\\sigma} = \\frac{\\partial P}{\\partial\\sigma} = D\\,F\\sqrt T\\,\\varphi(d_1)", says: "Vega, for a volatility of 1.00. Divide by 100 for one point. It is never negative, and almost zero many typical moves from the forward." },
    { name: "A price error on the volatility axis", tex: "\\Delta\\sigma \\approx \\frac{\\Delta\\text{price}}{\\mathcal V}", says: "Only for errors so small that vega hardly changes. For a tick far from the forward, use the two ends of the tick." },
  ],
};
