import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "one-look-or-each-box", title: "One look, or each box", line: "Guess the weight of a household at a glance or box by box. Each guess is just as bad, and the total is ten times better." },
    { slug: "hedge-by-hand", title: "Hedge by hand", line: "You have sold a hundred calls. Choose your shares four times a year, then see what the rule would have done." },
    { slug: "fees-against-error", title: "Fees against error", line: "Trade often and the fees eat you. Trade rarely and the error does. Between them lies a wide, flat valley." },
  ],
  terms: [
    { id: "hedging-error", term: "Hedging error", meaning: "What is left at expiry for somebody who has sold an option at its model price and copied it by trading only at separate times. Gains and losses average out if the volatility is right." },
    { id: "hedging-band", term: "Hedging band", meaning: "A rule that trades only when the shares held differ from the delta by more than a fixed amount, and not at fixed times." },
  ],
  formulas: [
    { name: "Error of one step", tex: "e = \\tfrac12\\,\\Gamma S^2\\sigma^2\\Delta t\\,(1 - Z^2)", says: "For the seller, main term. Z is the move of the share in units of its standard deviation. Average 0." },
    { name: "Hedging error of n steps", tex: "\\operatorname{SD} \\approx \\sqrt{\\frac{\\pi}{4}}\\;\\frac{\\sigma\\,\\mathcal V}{\\sqrt n}", says: "Leading term for many dates and a strike near the forward price, with a constant volatility that is known, and without fees. For another strike the constant is different, the root of n stays." },
    { name: "Average fees of n steps", tex: "c\\,\\sqrt{\\frac2\\pi}\\;\\mathcal V\\,\\sqrt{\\frac nT}", says: "A fee c on each amount traded, without the first purchase. European options with one sign of gamma." },
    { name: "Best number of trades", tex: "n^* \\approx 1.11\\,k\\,\\frac{\\sigma\\sqrt T}{c}", says: "For a strike near the forward price, for the smallest sum of average fees and k standard deviations of the error." },
  ],
};
