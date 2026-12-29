import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "every-curve-fits", title: "All of these curves fit", line: "More than a hundred curves pass the same eight quotes and part where there are none. Most of them give away free money." },
    { slug: "five-numbers-test-line", title: "Five numbers and a test line", line: "Each number of an SVI curve changes its shape in its own way. A second line shows at once when free money appears." },
    { slug: "more-time-costs-less", title: "When more time costs less", line: "A surface of total variance sinks at its far edge until 60 days of insurance cost less than the first 30." },
  ],
  terms: [
    { id: "volatility-surface", term: "Volatility surface", meaning: "Implied volatility for all strikes and all expiries at one moment." },
    { id: "svi", term: "SVI", meaning: "A curve with five numbers for the total implied variance of one expiry. It bends once and becomes a straight line on both sides. The name stands for stochastic volatility inspired." },
    { id: "butterfly-arbitrage", term: "Butterfly arbitrage", meaning: "Prices at one expiry on which some butterfly costs less than nothing. The density read from them is negative somewhere." },
    { id: "calendar-arbitrage", term: "Calendar arbitrage", meaning: "Prices at two expiries on which the longer option costs less than the shorter one, at the same distance from its forward." },
    { id: "lee-bound", term: "Lee's bound", meaning: "Total implied variance cannot grow faster than twice the log-moneyness, far out on either side. It is necessary, and far from sufficient." },
  ],
  formulas: [
    { name: "SVI for one expiry", tex: "w(k) = a + b\\left(\\rho(k-m) + \\sqrt{(k-m)^2 + s^2}\\right)", says: "Total implied variance against log-moneyness. b ≥ 0, |ρ| < 1, s > 0, and the lowest point a + b s √(1 − ρ²) above 0. Papers write σ for s." },
    { name: "Test for butterfly arbitrage", tex: "g(k) = \\Bigl(1 - \\frac{k\\,w'}{2w}\\Bigr)^2 - \\frac{(w')^2}{4}\\Bigl(\\frac1w + \\frac14\\Bigr) + \\frac{w''}{2} \\ge 0", says: "For all k, together with d₊ → −∞ for k → ∞. Then, and only then, the slice has a law. For w above 0 with two continuous derivatives." },
    { name: "Test for calendar arbitrage", tex: "w(k, T_1) \\le w(k, T_2) \\quad\\text{for all } k,\\ T_1 < T_2", says: "At the same log-moneyness, each measured from its own forward. For known interest rates and dividends that are a known share of the price." },
    { name: "Lee's bound on the wings", tex: "\\limsup_{\\lvert k\\rvert\\to\\infty} \\frac{w(k)}{\\lvert k\\rvert} \\le 2", says: "Whenever the price at expiry has a finite mean. For SVI it means b(1 + |ρ|) ≤ 2. Necessary, not sufficient." },
  ],
};
