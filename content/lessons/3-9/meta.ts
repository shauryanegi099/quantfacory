import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "pond-with-a-memory", title: "A pond with a memory", line: "Each day keeps 90% of yesterday's distance from the usual level. What are 100 measurements worth?" },
    { slug: "shifted-copy", title: "A series and its shifted copy", line: "Slide a series over itself day by day. The bars of correlation show how it was made." },
    { slug: "will-it-come-back", title: "Will the gap close?", line: "A gap that keeps 90% a day closes step by step. One that keeps all of it has no level to come back to." },
  ],
  terms: [
    { id: "stationary", term: "Stationary", meaning: "A series whose average and spread stay the same over time, and whose links depend only on how far apart two days are." },
    { id: "white-noise", term: "White noise", meaning: "A series with average zero, constant spread and no correlation between different days." },
    { id: "ar-model", term: "AR(1) model", meaning: "Autoregression: each day keeps a fixed share of yesterday's distance from the usual level, plus a fresh shock." },
    { id: "ma-model", term: "MA(1) model", meaning: "Moving average: each day is a fresh shock plus a share of yesterday's shock. Its memory ends after one day." },
    { id: "arma-model", term: "ARMA model", meaning: "A series that both keeps a share of its last value and shares shocks with it. Its first correlation is not tied to that share, and later ones fade by it." },
    { id: "half-life", term: "Half-life", meaning: "The time after which half of a distance from the usual level is gone, on average." },
    { id: "effective-days", term: "Effective number of days", meaning: "How many independent days would give an equally exact average as the linked days that you have." },
  ],
  formulas: [
    { name: "AR(1)", tex: "X_t - \\mu = \\varphi\\,(X_{t-1} - \\mu) + \\varepsilon_t", says: "Each day keeps the share φ of yesterday's distance from the usual level. The rest is news." },
    { name: "Spread and memory of an AR(1)", tex: "\\sigma^2 = \\frac{s^2}{1-\\varphi^2},\\qquad \\rho_\\ell = \\varphi^\\ell", says: "s is the spread of the daily shocks. The correlation fades by the same factor each day." },
    { name: "Effective number of days", tex: "n_{\\text{eff}} \\approx n\\,\\frac{1-\\varphi}{1+\\varphi}", says: "With φ = 0.9, nineteen linked days are worth one independent day. It holds for an AR(1) and long records." },
    { name: "Half-life", tex: "h = \\frac{\\ln 2}{-\\ln \\varphi}", says: "Days until half of a gap is gone. For φ = 0.9 it is 6.6 days, for 0.97 it is 22.8." },
    { name: "Forecast", tex: "\\hat X_{t+h} = \\mu + \\varphi^h (X_t - \\mu)", says: "The distance shrinks each day. Far ahead, the forecast is the usual level." },
  ],
};
