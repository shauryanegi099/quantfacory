import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "soup-and-ice", title: "Soup on cold days, ice on hot ones", line: "A stall pays rent every day and earns on strange days only. It loses on 68 days out of 100, and the year is fair." },
    { slug: "mirror-of-the-bend", title: "The mirror of the bend", line: "What the clock takes is the bend, turned upside down. Interest bends the mirror, and some puts gain by waiting." },
    { slug: "twelve-rents-or-one", title: "Twelve rents or one", line: "One seller collects 16 in a year, the other 55. After the hedge both have nothing on average, and one of them swings three times as much." },
  ],
  terms: [
    { id: "break-even-move", term: "Break-even move", meaning: "The move of the share at which a delta-hedged option neither gains nor loses. For a short time it is the volatility times the root of the time: 1.26% a day at 20%." },
    { id: "time-decay", term: "Time decay", meaning: "The value an option loses while time passes and nothing else changes. Another word for a negative theta." },
  ],
  formulas: [
    { name: "Theta in two parts", tex: "\\Theta = -\\tfrac12\\sigma^2S^2\\Gamma + r\\,(V - S\\Delta)", says: "The rent for the bend, plus the interest on the money in the copy. The Black-Scholes equation, solved for theta." },
    { name: "Theta of a call and a put", tex: "\\begin{aligned} \\Theta_{\\text{call}} &= -\\frac{S\\varphi(d_1)\\sigma}{2\\sqrt\\tau} - rKe^{-r\\tau}N(d_2) \\\\ \\Theta_{\\text{put}} &= -\\frac{S\\varphi(d_1)\\sigma}{2\\sqrt\\tau} + rKe^{-r\\tau}N(-d_2) \\end{aligned}", says: "Per year, without dividends. Divide by 252 for a trading day." },
    { name: "One day of a hedged owner", tex: "\\tfrac12\\Gamma S^2\\Bigl[\\Bigl(\\frac{\\Delta S}{S}\\Bigr)^2 - \\sigma^2\\Delta t\\Bigr]", says: "Interest on the cash included. σ is the volatility in the price, and the seller has the opposite." },
    { name: "Break-even move", tex: "\\Bigl|\\frac{\\Delta S}{S}\\Bigr| = \\sigma\\sqrt{\\Delta t}", says: "1.26% a day for 20%. The same for every option with that volatility, as long as expiry is not near." },
  ],
};
