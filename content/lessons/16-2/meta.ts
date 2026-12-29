import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "ruler-through-averages", title: "Two trains that keep the same notes", line: "Both have the right average speed at every station. In between, one drives steadily and the other races and brakes." },
    { slug: "six-quotes-one-curve", title: "Six quotes, one curve", line: "A curve grows contract by contract, and two ways to fill the gaps draw a staircase and a saw." },
    { slug: "who-notices-a-quote", title: "One quote moves, and who notices", line: "Raise one market rate by ten basis points and watch which years of the curve move, and how far." },
  ],
  terms: [
    { id: "curve-bootstrap", term: "Bootstrapping a curve", meaning: "Finding discount factors one date after the other, from the shortest quote to the longest, so that each contract comes out at its market price. It has nothing to do with drawing samples again." },
    { id: "interpolation", term: "Interpolation", meaning: "A rule for the values between two known points. The rule is a choice, not information." },
    { id: "flat-forward", term: "Flat forward rates", meaning: "A rule for the gaps in a curve: one constant forward rate between two quoted dates. The logarithm of the discount factor is then a straight line." },
    { id: "libor", term: "LIBOR", meaning: "A family of lending rates between banks, built from what a panel of banks submitted. The last settings were published in September 2024." },
    { id: "overnight-index-swap", term: "Overnight index swap", meaning: "A swap of a fixed rate against an overnight rate that is compounded day by day. Its rates are the usual raw material for a curve today." },
    { id: "repo", term: "Repo", meaning: "A loan secured by bonds: one side sells bonds and agrees to buy them back later at a fixed price. Short for repurchase agreement." },
  ],
  formulas: [
    { name: "Next discount factor, yearly quotes without a gap", tex: "D_n = \\frac{1 - S_n\\,(D_1 + \\dots + D_{n-1})}{1 + S_n}", says: "The quote S_n and the earlier discount factors fix the next one." },
    { name: "Flat forward rates between two dates", tex: "\\ln D(T) = \\ln D_a + \\frac{T - T_a}{T_b - T_a}\\,\\ln\\frac{D_b}{D_a}, \\qquad f = \\frac{\\ln (D_a / D_b)}{T_b - T_a}", says: "Straight lines through the logarithm of the discount factor." },
    { name: "Straight lines in the zero rate", tex: "z(T) = z_a + m\\,(T - T_a) \\;\\Rightarrow\\; f(T) = z_a + m\\,(2T - T_a)", says: "The forward rate climbs twice as fast as the zero rate, and jumps by T_b times the change of slope at a quoted date." },
  ],
};
