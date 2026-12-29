import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "fair-in-which-unit", title: "Fair in which unit?", line: "One share, counted in money and counted in another share. Each unit needs its own weights to look like a fair game." },
    { slug: "volatility-triangle", title: "The triangle of volatilities", line: "Two volatilities are two sides, and the correlation is the angle. The third side prices the right to swap." },
    { slug: "two-units-one-price", title: "Two units, one price", line: "A thousand futures counted in money, a thousand counted in shares. Turn the interest rate, and the price does not move." },
  ],
  terms: [
    { id: "numeraire", term: "Numéraire", meaning: "The asset in whose units all prices are counted. It must be traded, always worth more than zero, and pay nothing out on the way." },
    { id: "change-of-numeraire", term: "Change of numéraire", meaning: "Counting in another asset, together with new weights for the futures. The price today stays the same." },
    { id: "exchange-option", term: "Exchange option", meaning: "The right to give one asset and receive another on a fixed day. It pays max(A − B, 0)." },
    { id: "margrabe-formula", term: "Margrabe's formula", meaning: "The price of an exchange option when the ratio of the two prices has a known volatility. It contains no interest rate." },
    { id: "forward-measure", term: "Forward measure", meaning: "The weights that belong to a zero-coupon bond as the unit. Under them today's forward price is the average of the later price." },
  ],
  formulas: [
    { name: "Price in any unit", tex: "V_0 = U_0\\,\\mathbb E^{U}\\Bigl[\\frac{H}{U_T}\\Bigr]", says: "H is the payment at T, U the numéraire. Every U gives the same price, if each average uses the weights that belong to its U." },
    { name: "Weights for a new unit", tex: "\\frac{d\\mathbb Q^{U}}{d\\mathbb Q} = \\frac{U_T/U_0}{M_T/M_0}", says: "M is the old unit (for Q, money in the bank), U the new one. A future counts more if U has done better there than M." },
    { name: "Growth under the measure of B", tex: "r + \\rho\\,\\sigma_A\\sigma_B \\ \\text{ for } A, \\qquad r + \\sigma_B^2 \\ \\text{ for } B", says: "Constant volatilities, no dividends. The ratio A/B then has no trend." },
    { name: "Volatility of a ratio", tex: "\\sigma^2 = \\sigma_A^2 + \\sigma_B^2 - 2\\rho\\,\\sigma_A\\sigma_B", says: "The same for A/B and B/A, and under all of these measures." },
    { name: "Margrabe's formula", tex: "\\begin{aligned} V &= A\\,N(d_1) - B\\,N(d_2), \\\\ d_{1,2} &= \\frac{\\ln(A/B) \\pm \\frac12\\sigma^2T}{\\sigma\\sqrt T} \\end{aligned}", says: "The right to give B and get A at T. Both without dividends, σ the constant volatility of the ratio. No interest rate." },
    { name: "Forward measure", tex: "V_0 = D(0,T)\\;\\mathbb E^{T}[H]", says: "D(0,T) is today's price of a bond that pays 1 at T. It holds also when the interest rate moves at random." },
  ],
};
