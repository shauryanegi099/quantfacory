import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "league-of-equals", title: "A league of equals", line: "Every match is a coin flip. The final table still picks 59% of the winners, because it already contains them." },
    { slug: "wrong-date-stamp", title: "One day early", line: "Two shares, no forecast anywhere. One file is dated a day too early, and noise earns 120% a year." },
    { slug: "who-is-still-here", title: "Who is still here", line: "Nobody gains on average. Look only at the shares that are still in the file, and everybody seems to." },
  ],
  terms: [
    { id: "turnover", term: "Turnover", meaning: "How many units are traded in a period, purchases and sales together. Costs grow with it." },
    { id: "date-stamp", term: "Date stamp", meaning: "The day or the time that a file writes next to a number. It may be the day it belongs to, the day it was published, or a mistake." },
    { id: "hold-out", term: "Hold-out", meaning: "Data that are locked away and play no part in any choice about the rule. A result on them is called out-of-sample, and there is one honest look." },
    { id: "walk-forward", term: "Walk-forward test", meaning: "Choosing with the data up to a date, trading the next stretch with that choice, and moving on. Only the stretches after each choice count." },
    { id: "overlapping", term: "Overlapping returns", meaning: "Returns over several days that start on every day, so that neighbours share most of their days." },
  ],
  formulas: [
    { name: "Net gain of a rule", tex: "g_{t+1} = H_t\\,r_{t+1} - c\\,|H_t - H_{t-1}|", says: "What the holding earns, minus the cost c for each unit traded to get there." },
    { name: "Noise pays the costs", tex: "\\mathbb E\\Bigl[\\sum_t g_t\\Bigr] = -c\\;\\mathbb E[\\text{units traded}]", says: "If the returns have mean zero given what is known, no bounded rule that uses only known things earns anything on average before costs." },
    { name: "What a wrong date earns", tex: "\\mathbb E[\\operatorname{sign}(B)\\,A] = \\rho\\,\\sigma\\sqrt{2/\\pi}", says: "The daily gain in A for someone who knows the direction of B on the same day. For normal moves with correlation ρ." },
    { name: "Overlapping returns", tex: "\\text{true error} \\approx \\sqrt h \\times \\text{naive error}", says: "For an average of h-day returns that start every day, if the daily returns are independent and the record is long." },
  ],
};
