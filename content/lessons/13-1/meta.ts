import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "last-day-at-the-strike", title: "The last day at the strike", line: "One trading day, one strike, and a hedge that trades more shares with every hour." },
    { slug: "cliff-out-of-a-slope", title: "A curve that wants to be a cliff", line: "The value steepens as time runs out. Its slope becomes a spike with the same area." },
    { slug: "who-gets-the-extra", title: "Who gets the extra money?", line: "A cover that pays a little too much costs more. Now and then the difference comes back." },
  ],
  terms: [
    { id: "overhedge", term: "Overhedge", meaning: "A hedge that pays at least what is owed in every case, and sometimes a little more. It costs more than the claim and is easier to carry out." },
    { id: "pin-risk", term: "Pin risk", meaning: "The trouble of a seller when the price ends very close to the strike: a tiny move decides what is owed, and the right hedge changes all the time." },
  ],
  formulas: [
    { name: "Digital from calls", tex: "D(K) = -\\frac{\\partial C}{\\partial K} \\approx \\frac{C(K-h) - C(K)}{h}", says: "Pays 1 above K. No model is needed, only prices of calls and no weight exactly on K." },
    { name: "Digital in the Black-Scholes model", tex: "D = e^{-r\\tau}N(d_2), \\qquad \\Delta = \\frac{e^{-r\\tau}\\varphi(d_2)}{S\\sigma\\sqrt\\tau}, \\qquad \\Gamma = -\\frac{d_1\\,\\Delta}{S\\sigma\\sqrt\\tau}", says: "One volatility, no dividends. At the strike the delta grows like one over the root of the time left." },
    { name: "What a cover of width h costs extra", tex: "\\frac{C(K-h)-C(K)}{h} - D \\approx \\frac h2\\,e^{-rT}f(K)", says: "f is the pricing density of the final price. Half of the chance to end on the ramp." },
    { name: "Digital with a smile", tex: "D = e^{-rT}N(d_2) - \\mathcal V\\,\\frac{\\partial\\sigma}{\\partial K}", says: "The vega at the strike times the slope of the smile. A falling smile makes a digital call dearer." },
  ],
};
