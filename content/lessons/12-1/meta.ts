import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "next-hundred", title: "How much of the next hundred is yours?", line: "The amount to put aside for tax changes gently in January and jumps in December, if the year is still open." },
    { slug: "gamma-ridge", title: "A hill turns into a ridge", line: "The gamma of an option over price and time. As expiry comes closer, a low hill draws together and rises at the strike." },
    { slug: "two-hedgers", title: "Two hedgers, one share", line: "Same share, same strike, two expiries. In the last days one of the hedges runs back and forth between 100 shares and 900." },
  ],
  terms: [
    { id: "position-greek", term: "Position Greek", meaning: "The Greek of a whole book: the number of each contract times its Greek, added up. Sold contracts count as negative." },
    { id: "cash-gamma", term: "Cash gamma", meaning: "Gamma times the squared share price, S²Γ. Divided by 100, it is the change of the share position in money when the price moves by 1%." },
    { id: "delta-neutral", term: "Delta-neutral", meaning: "A book whose deltas add up to zero. A small move of the share hardly changes its value. A larger one still does." },
  ],
  formulas: [
    { name: "Delta", tex: "\\Delta_{\\text{call}} = N(d_1), \\qquad \\Delta_{\\text{put}} = N(d_1) - 1", says: "The slope of the value in the share price, and the shares in the copy. Black-Scholes, no dividends." },
    { name: "Gamma", tex: "\\Gamma = \\frac{\\varphi(d_1)}{S\\sigma\\sqrt\\tau}", says: "How many shares the copy changes by when the price moves by 1. The same for call and put. τ is the time left." },
    { name: "Gamma at the strike", tex: "\\Gamma \\approx \\frac{0.4}{S\\sigma\\sqrt\\tau} \\quad (S = K,\\ \\tau \\to 0)", says: "It grows without limit as expiry comes closer. Away from the strike it goes to zero." },
    { name: "Area under the gamma", tex: "\\int_0^\\infty \\Gamma\\,dS = 1", says: "Without dividends, because the delta of a call then climbs from 0 to 1. A narrower hill must be a higher one." },
    { name: "A whole book", tex: "\\Delta_{\\text{book}} = \\sum_i n_i\\Delta_i, \\qquad \\Gamma_{\\text{book}} = \\sum_i n_i\\Gamma_i", says: "Sold contracts count as negative. Shares have delta 1 and gamma 0." },
  ],
};
