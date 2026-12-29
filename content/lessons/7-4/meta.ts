import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "wander-on-a-bend", title: "Wandering on a bend", line: "The wind speed has no direction. Its power has one, because the curve bends." },
    { slug: "same-gap-every-path", title: "The same gap on every path", line: "Stocks that end at 55 or at 190 leave the same gap between two ways of counting a gain." },
  ],
  terms: [
    { id: "ito-process", term: "Itô process", meaning: "A random path built from two parts: a drift part added up over time, and a noise part added up over the moves of a Brownian motion." },
    { id: "log-growth", term: "Growth of the logarithm", meaning: "The change of the log of a price. It decides where the middle outcome ends, and it lies below the average return by half the squared volatility." },
    { id: "local-time", term: "Local time", meaning: "A clock that runs only while a path is at one level. It takes the place of the second derivative when a function has a kink there." },
  ],
  formulas: [
    { name: "Itô's lemma for Brownian motion", tex: "df(B_t) = f'(B_t)\\,dB_t + \\tfrac12 f''(B_t)\\,dt", says: "Slope times move, as in school, plus half the bend times the time that passes." },
    { name: "Itô's lemma for dX = a dt + b dB", tex: "df(X_t) = \\bigl(a\\,f' + \\tfrac12 b^2 f''\\bigr)dt + b\\,f'\\,dB_t", says: "The drift of X times the slope, plus half the squared noise times the bend. The noise is stretched by the slope." },
    { name: "The logarithm of a price", tex: "d\\log S_t = \\bigl(\\mu - \\tfrac12\\sigma^2\\bigr)dt + \\sigma\\,dB_t", says: "The logarithm bends downwards, so half the squared volatility is taken away from the trend." },
    { name: "Drift from a bend", tex: "\\frac{d}{dt}\\,\\mathbb E[f(B_t)] = \\tfrac12\\,\\mathbb E[f''(B_t)]", says: "The dB part has mean zero, if slope and bend do not grow too fast. So the average moves only because of the bend." },
  ],
};
