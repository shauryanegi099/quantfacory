import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "gust-and-compass", title: "One gust, or a compass that is off", line: "A gust pushes a boat once. A wrong compass pushes it on every kilometre that is left. Which one matters depends on the way to go." },
    { slug: "two-hills", title: "Two hills that move against each other", line: "As expiry comes closer the hill of the gamma grows, and the hill of the vega sinks into the ground." },
    { slug: "same-vega-other-gamma", title: "The same vega and twelve times the gamma", line: "A book with a vega of zero looks safe on one screen. The other screen shows what the hedge has brought in." },
  ],
  terms: [
    { id: "rho", term: "Rho", meaning: "The slope of an option's price in the interest rate, with the share price held fixed. Quoted here per 1.00, so one percentage point is one hundredth of it." },
    { id: "calendar-spread", term: "Calendar spread", meaning: "Two options with the same strike and different expiries, one bought and one sold." },
    { id: "vega-by-expiry", term: "Vega by expiry", meaning: "The vega of a book, added up separately for each expiry, because the quotes of different expiries do not move together." },
  ],
  formulas: [
    { name: "Vega from the bend", tex: "\\mathcal V = \\frac{\\partial V}{\\partial\\sigma} = \\sigma\\,\\tau\\,S^2\\,\\Gamma", says: "European claims, one constant volatility, no dividends. Also right with a constant dividend yield, if Γ is the gamma with that yield." },
    { name: "Vega of a call or a put", tex: "\\mathcal V = S\\,\\varphi(d_1)\\sqrt\\tau", says: "Without dividends. At the strike about 0.004·S·√τ for one point of volatility." },
    { name: "Rho from the copy", tex: "\\rho = \\frac{\\partial V}{\\partial r} = \\tau\\,(S\\Delta - V)", says: "The time left times what the copy owes the bank. Positive for a call, negative for a put. The share price is held fixed." },
    { name: "Three Greeks on one line", tex: "\\Theta = -\\frac{1}{\\tau}\\Bigl(\\tfrac12\\,\\sigma\\,\\mathcal V + r\\,\\rho\\Bigr)", says: "Theta is what vega and rho lose because less time is left." },
  ],
};
