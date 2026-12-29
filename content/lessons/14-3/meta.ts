import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "one-market-four-rulers", title: "One market, four rulers", line: "Three smiles slide from one axis to the next. The heights never change, and the steepest becomes the flattest." },
    { slug: "jumps-or-random-volatility", title: "Two causes, one approaching expiry", line: "Two smiles that look alike at three months part ways as the calendar runs down." },
    { slug: "nothing-happened-here", title: "Nothing happened here", line: "A market stands still for five months, and the chart of its nearest expiry shows five crises." },
  ],
  terms: [
    { id: "log-moneyness", term: "Log-moneyness", meaning: "The logarithm of the strike divided by the forward price. Below the forward it is negative, and −0.03 is about 3% below." },
    { id: "typical-moves", term: "Distance in typical moves", meaning: "Log-moneyness divided by the at-the-money volatility times the root of the time to expiry. Also called standardised moneyness." },
    { id: "smile-curvature", term: "Curvature of a smile", meaning: "How far the average of the two sides lies above the middle. In these lessons: at one typical move on each side." },
    { id: "vol-term-structure", term: "Term structure of volatility", meaning: "Implied volatility as a function of the time to expiry, at the same relative strike." },
    { id: "total-implied-variance", term: "Total implied variance", meaning: "Implied variance times the time to expiry. It says how much variance a price contains, and not how fast it comes." },
    { id: "forward-volatility", term: "Forward volatility", meaning: "The volatility between two expiries that fits the prices of both, if it is known in advance." },
    { id: "risk-reversal", term: "Risk reversal", meaning: "Among dealers: the implied volatility of a call minus that of a put with the same size of delta, often 0.25. A way to quote skew." },
  ],
  formulas: [
    { name: "Distance in typical moves", tex: "d = \\frac{\\log(K/F)}{\\sigma_{\\text{ATM}}\\sqrt T}", says: "How many typical moves until expiry lie between the forward and the strike." },
    { name: "Level, skew and curvature", tex: "\\begin{aligned}\\text{level} &= \\sigma(0) \\\\ \\text{skew} &= \\sigma(-1) - \\sigma(+1) \\\\ \\text{curvature} &= \\tfrac12\\bigl(\\sigma(-1)+\\sigma(+1)\\bigr) - \\sigma(0)\\end{aligned}", says: "One common choice, with the smile as a function of the distance d in typical moves. Others choose other points or another sign." },
    { name: "Slope on two rulers", tex: "\\frac{\\partial\\sigma}{\\partial d} = \\sigma_{\\text{ATM}}\\sqrt T\\;\\frac{\\partial\\sigma}{\\partial k}", says: "The same smile. If its slope per percent stays, its slope per typical move shrinks with the root of the time." },
    { name: "A fixed maturity", tex: "w(k,T) = w_1(k) + \\frac{T-T_1}{T_2-T_1}\\bigl(w_2(k) - w_1(k)\\bigr), \\quad w = \\sigma^2 T", says: "Total variance on a straight line between two expiries, at the same k and with each expiry's own forward. Only if w₂(k) is not below w₁(k)." },
    { name: "Forward volatility", tex: "\\sigma_{12}^2 = \\frac{\\sigma_2^2T_2 - \\sigma_1^2T_1}{T_2 - T_1}", says: "The variance between two expiries, per year. It exists only if total variance does not fall." },
  ],
};
