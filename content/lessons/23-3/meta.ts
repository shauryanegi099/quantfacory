import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "a-clock-that-runs-unevenly", title: "A clock that runs unevenly", line: "The same daily spread, and moves above 4% are 55 times as frequent, only because the clock of the market runs far on some days." },
    { slug: "a-path-of-jumps", title: "A path of jumps", line: "Put in the jumps from the largest down. Thirty of them nearly make the path, and the rest have no end." },
    { slug: "heavy-tails-that-fade", title: "Heavy tails that fade", line: "Independent days forget their heavy tails. The smile of a week is deep, and that of a year is nearly flat." },
  ],
  terms: [
    { id: "levy-process", term: "Lévy process", meaning: "A random path whose moves over separate periods are independent, and whose moves over equally long periods follow the same law. Brownian motion and the Poisson process are both of this kind." },
    { id: "levy-density", term: "Lévy density", meaning: "For each size of jump, how many such jumps are expected per unit of time. It may add up to infinity for very small jumps." },
    { id: "random-clock", term: "Random clock", meaning: "A time that runs forward by random amounts. A Brownian motion read on it has heavy tails, because some days are longer than others." },
    { id: "infinite-activity", term: "Infinite activity", meaning: "The property of a path that makes infinitely many jumps in any period, nearly all of them very small." },
  ],
  formulas: [
    { name: "Time in a Lévy process", tex: "\\mathbb E\\bigl[e^{iuX_t}\\bigr] = e^{t\\,\\psi(u)}", says: "One function ψ describes all horizons. The mean, the variance and all higher cumulants grow in proportion to t." },
    { name: "Fading tails", tex: "\\text{skew}(t) = \\frac{\\text{skew}(1)}{\\sqrt t}, \\qquad \\text{excess kurtosis}(t) = \\frac{\\text{excess kurtosis}(1)}{t}", says: "For independent and equal days. An excess of 3 for one day is 0.14 for a month of 21 days." },
    { name: "Variance gamma", tex: "\\varphi_t(u) = \\Bigl(1 - iu\\theta\\nu + \\tfrac12\\sigma^2\\nu u^2\\Bigr)^{-t/\\nu}", says: "σ is the spread, θ the lean and ν the variance of the clock, each per unit of time." },
    { name: "Lévy density of variance gamma", tex: "k(x) = \\frac{1}{\\nu|x|}\\,e^{-a|x|}, \\qquad a = \\sqrt{\\frac{2}{\\nu\\sigma^2}}", says: "Without lean (θ = 0). The factor 1/|x| gives infinitely many small jumps. Their share in the variance is tiny." },
  ],
};
