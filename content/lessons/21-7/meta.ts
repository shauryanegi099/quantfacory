import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "corner-you-forget", title: "The corner you forget", line: "Add two percentages and you count one corner of a square wrongly. Watch how fast it grows." },
    { slug: "how-far-a-shortcut-carries", title: "How far a shortcut carries", line: "Three rules for the head beside the true curves, and the point at which each of them lets go." },
    { slug: "a-market-in-sweets", title: "A market in sweets", line: "Twelve visitors, two prices and a number that you do not know. Watch three rules play, then play yourself." },
  ],
  terms: [
    { id: "two-sided-quote", term: "Two-sided quote", meaning: "A bid and an ask from the same person at the same time. The other side chooses whether to sell, to buy or to walk on." },
    { id: "rule-of-70", term: "Rule of 70", meaning: "Money that grows by p percent a year doubles in about 70/p years. It is exact near 2%, and too short above that." },
    { id: "break-even-quote", term: "Break-even quote", meaning: "The price at which an average trade earns nothing, once you have counted what the trade itself tells you." },
  ],
  formulas: [
    { name: "Two changes one after the other", tex: "(1+a)(1+b) = 1 + a + b + ab", says: "Adding two percentages is wrong by their product. Exact." },
    { name: "Products near 100", tex: "(100+a)(100+b) = 100\\,(100+a+b) + ab", says: "Exact for all a and b, also negative ones." },
    { name: "Division in the head", tex: "\\frac1{1+x} \\approx 1-x", says: "The result is too small by the share x² of the true value, exactly." },
    { name: "Doubling time", tex: "T = \\frac{\\ln 2}{\\ln(1+R)} \\approx \\frac{69.3 + 0.35\\,p}{p}", says: "Growth R = p percent a year. The top is 70 at 2% and 72 at 8%." },
    { name: "Option at the forward, in the head", tex: "C \\approx 0.4\\,S\\,\\sigma\\sqrt T", says: "Strike at the forward price, no interest or dividends before expiry, Black-Scholes. Too large by about 0.27% + σ²T/24." },
    { name: "Break-even ask for a first visitor", tex: "a_0 = \\frac{100}{2-\\pi}, \\qquad a^\\ast = \\frac{100 + a_0}2", says: "Number uniform on 0 to 100. A share π of the visitors knows it, and the others go by a uniform guess of their own. Neutral to risk, one visitor, no rival." },
  ],
};
