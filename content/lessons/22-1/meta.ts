import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "two-ways-to-be-paid", title: "Two ways to be paid", line: "One bond is safe in money, the other one is safe in goods. Change the unit, and they swap places." },
    { slug: "season-in-the-breakeven", title: "A season in the breakeven", line: "The breakeven of a short bond swings with the calendar, although nobody expects anything new." },
    { slug: "a-floor-that-fades", title: "A floor that fades", line: "The promise to pay back at least 100 is worth something on the first day, and nothing after a few years of rising prices." },
  ],
  terms: [
    { id: "price-index", term: "Price index", meaning: "The cost of a fixed basket of goods, compared with its cost on a starting day. Its growth is inflation." },
    { id: "nominal-rate", term: "Nominal rate", meaning: "The growth of money in money." },
    { id: "real-rate", term: "Real rate", meaning: "The growth of money measured in what it can buy: the nominal rate less inflation, if both are continuous." },
    { id: "linked-bond", term: "Index-linked bond", meaning: "A bond whose payments are multiplied by the growth of a price index since the bond was issued." },
    { id: "breakeven", term: "Breakeven inflation", meaning: "The inflation at which an ordinary bond and an index-linked bond of the same length end with the same money." },
    { id: "inflation-swap", term: "Zero-coupon inflation swap", meaning: "A contract with one exchange at the end: the growth of a price index against a growth fixed today." },
    { id: "seasonality", term: "Seasonality", meaning: "A pattern in a series that comes back at the same time every year." },
  ],
  formulas: [
    { name: "Real, nominal and breakeven", tex: "n(T) = r(T) + b(T)", says: "Continuous rates for the same span T: nominal, real and breakeven." },
    { name: "Fixed side of an inflation swap", tex: "(1 + K)^T = \\frac{P_r(0,T)}{P_n(0,T)}", says: "The price of a linked zero over the price of an ordinary one. No model of inflation is needed." },
    { name: "Value of a running inflation swap", tex: "V_t = \\frac{I_t}{I_0}\\,P_r(t,T) - (1+K)^T\\,P_n(t,T)", says: "For the side that receives the index, per unit of notional." },
  ],
};
