import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "calm-and-wild", title: "Calm times and wild times", line: "The same daily moves, once in their order and once shuffled. Only one of the two has groups of wild days." },
    { slug: "one-wild-day", title: "One wild day", line: "A fall of 4% doubles the expected variance, and half of the jump is still there after 34 days." },
    { slug: "limits-that-move", title: "Limits that move", line: "A loss limit from the last 250 days is broken in groups. One that follows the model is not." },
  ],
  terms: [
    { id: "volatility-clustering", term: "Volatility clustering", meaning: "Large moves tend to be followed by large moves, and small ones by small ones, in either direction." },
    { id: "conditional-variance-model", term: "Expected variance (for the next day)", meaning: "The variance of the next return, given everything known today. In these models it changes every day." },
    { id: "ewma", term: "EWMA", meaning: "Exponentially weighted moving average: today's variance is a share λ of yesterday's variance plus the rest of yesterday's squared return. Old days fade out by the factor λ." },
    { id: "arch-model", term: "ARCH model", meaning: "The variance of the next day is a constant plus a share of recent squared returns." },
    { id: "garch-model", term: "GARCH(1,1) model", meaning: "The variance of the next day is a constant, plus a share α of the last squared return, plus a share β of the last variance." },
    { id: "persistence", term: "Persistence", meaning: "The sum α + β in a GARCH model: the share of a jump in variance that is left after one day." },
    { id: "asymmetry-of-volatility", term: "Leverage effect", meaning: "A fall raises the volatility more than a rise of the same size does." },
  ],
  formulas: [
    { name: "GARCH(1,1)", tex: "\\sigma_{t+1}^2 = \\omega + \\alpha\\, r_t^2 + \\beta\\,\\sigma_t^2", says: "Tomorrow's variance: a constant, a share of today's squared return, a share of today's variance." },
    { name: "Long-run variance", tex: "\\bar\\sigma^2 = \\frac{\\omega}{1-\\alpha-\\beta}", says: "Exists exactly if α + β < 1, for ω > 0." },
    { name: "Forecast", tex: "\\mathbb E_t[\\sigma_{t+h}^2] = \\bar\\sigma^2 + (\\alpha+\\beta)^{h-1}\\,(\\sigma_{t+1}^2 - \\bar\\sigma^2)", says: "The jump fades by the factor α + β each day." },
    { name: "EWMA", tex: "\\sigma_{t+1}^2 = \\lambda\\,\\sigma_t^2 + (1-\\lambda)\\,r_t^2", says: "GARCH with ω = 0 and α + β = 1. It has no long-run level, and its forecast is flat." },
    { name: "Log-likelihood", tex: "\\ell = -\\tfrac12\\sum_t\\Bigl(\\ln 2\\pi + \\ln\\sigma_t^2 + \\frac{r_t^2}{\\sigma_t^2}\\Bigr)", says: "For normal shocks. Each day is judged by the spread that was expected for it." },
  ],
};
