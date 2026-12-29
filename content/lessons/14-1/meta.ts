import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "fair-quote-wrong-month", title: "The right quote, the wrong month", line: "The option is priced perfectly, and the month that follows still disagrees by three points." },
    { slug: "four-prices-one-scale", title: "Four prices on one scale", line: "Each price runs into the curve of its own option and drops onto the volatility axis. The order changes." },
    { slug: "windows-that-overlap", title: "Neighbours share their days", line: "A year of daily gaps between quoted and measured volatility holds only about twelve separate numbers." },
  ],
  terms: [
    { id: "realised-volatility", term: "Realised volatility", meaning: "The volatility of a past stretch of days, measured from the squares of its log returns and written per year." },
    { id: "measurement-window", term: "Measurement window", meaning: "The stretch of days that a measured number covers. Two windows that overlap are not two separate measurements." },
    { id: "vol-point", term: "Volatility point", meaning: "One percentage point of yearly volatility. From 20% to 23% are three points." },
  ],
  formulas: [
    { name: "Realised volatility", tex: "\\hat\\sigma = \\sqrt{\\frac{252}{n}\\sum_{i=1}^{n} r_i^2}", says: "From n daily log returns. No average is subtracted, and 252 trading days make a year." },
    { name: "Its typical error", tex: "\\operatorname{SE}(\\hat\\sigma) \\approx \\frac{\\sigma}{2}\\sqrt{\\frac{\\kappa-1}{n}}", says: "κ is the kurtosis of the daily returns, 3 for a bell curve. For independent returns with one distribution, mean 0 and a finite fourth moment, and large n." },
    { name: "Implied volatility", tex: "V^{\\text{BS}}(\\sigma_{\\text{imp}}) = \\text{market price}", says: "The one volatility at which the Black-Scholes price of this contract equals its market price." },
    { name: "Implied volatility when volatility is known", tex: "\\sigma_{\\text{imp}}^2 = \\frac1T\\int_0^T \\sigma(t)^2\\,dt", says: "Only if the volatility is known in advance and the price does not jump. Then it is the same at every strike." },
    { name: "Where a gap comes from", tex: "\\begin{aligned}\\sigma_{\\text{imp}}^2 - \\hat\\sigma^2 = {}&\\bigl(\\sigma_{\\text{imp}}^2 - \\mathbb E^{\\mathbb Q}[\\hat\\sigma^2]\\bigr) \\\\ &+ \\bigl(\\mathbb E^{\\mathbb Q}[\\hat\\sigma^2] - \\mathbb E^{\\mathbb P}[\\hat\\sigma^2]\\bigr) \\\\ &+ \\bigl(\\mathbb E^{\\mathbb P}[\\hat\\sigma^2] - \\hat\\sigma^2\\bigr)\\end{aligned}", says: "One strike is not the whole average, pricing is not forecasting, and what comes is not what was expected. The last part has mean 0 under P." },
    { name: "At the forward, with random volatility", tex: "\\sigma_{\\text{imp}} \\le \\mathbb E^{\\mathbb Q}\\bigl[\\sqrt{\\bar V}\\bigr] \\le \\sqrt{\\mathbb E^{\\mathbb Q}[\\bar V]}, \\qquad \\bar V = \\frac1T\\int_0^T\\sigma_t^2\\,dt", says: "For a strike at the forward price, no jumps, and a volatility that is independent of the moves of the price under Q." },
  ],
};
