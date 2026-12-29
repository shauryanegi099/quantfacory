import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "behind-the-limit", title: "The loss behind the limit", line: "A rare loss grows four times as large, and the 99% limit does not move. The average of the worst days does." },
    { slug: "same-days", title: "Together they must choose the same days", line: "Each desk has its own worst days. The pair must agree on them, and so its average is never larger than the two added." },
    { slug: "wrong-limit-found-out", title: "How long until a wrong limit is found out?", line: "Breaks come twice as often as promised. Counting them finds the error after about five years." },
  ],
  terms: [
    { id: "coherent-measure", term: "Coherent risk measure", meaning: "A rule that turns a loss into one number and has four properties: a loss that is larger on every path never gets a smaller number, two risks together never get more than the two numbers added, twice the position gets twice the number, and sure cash lowers it by its amount." },
    { id: "subadditive", term: "Subadditive", meaning: "The number for two risks together is never larger than the two numbers added. Expected shortfall has this property, Value at Risk does not." },
    { id: "backtest-of-a-limit", term: "Backtest of a limit", meaning: "Comparing daily limits with the losses that followed: how many breaks there were, whether they came close together, and how deep they were." },
    { id: "zones", term: "Traffic-light zones", meaning: "The green, amber and red ranges for the number of breaks of a 99% limit in 250 days, in the rules of the Basel Committee." },
  ],
  formulas: [
    { name: "Expected shortfall", tex: "\\mathrm{ES}_\\alpha(L) = \\frac{1}{1-\\alpha}\\int_\\alpha^1 \\mathrm{VaR}_u(L)\\,du", says: "Average of the worst part 1 − α of the outcomes. L is the loss, and its average loss must be finite." },
    { name: "Expected shortfall from the limit", tex: "\\mathrm{ES}_\\alpha = q + \\frac{\\mathbb E[(L-q)^+]}{1-\\alpha}, \\qquad q = \\mathrm{VaR}_\\alpha", says: "Also right for lists and for losses with few values." },
    { name: "Expected shortfall of a normal loss", tex: "\\mathrm{ES}_\\alpha = -\\mu + \\sigma\\,\\frac{\\varphi(z_\\alpha)}{1-\\alpha}", says: "μ is the average profit, σ the standard deviation, z the normal quantile. The factor is 2.665 for 99% and 2.338 for 97.5%." },
    { name: "Expected shortfall as a search over weights", tex: "\\mathrm{ES}_\\alpha(L) = \\max\\Bigl\\{\\mathbb E[LZ] : 0 \\le Z \\le \\tfrac{1}{1-\\alpha},\\ \\mathbb E[Z] = 1\\Bigr\\}", says: "This form shows at once that expected shortfall is subadditive." },
    { name: "Breaks in a year", tex: "\\mathbb P(N \\ge k) = \\sum_{j \\ge k}\\binom nj(1-\\alpha)^j\\alpha^{n-j}", says: "For n independent days and a right limit at the level α." },
  ],
};
