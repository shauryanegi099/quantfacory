import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "best-price-in-hindsight", title: "The best price in hindsight", line: "Buy at the lowest price of the year, chosen when the year is over. What is that worth today?" },
    { slug: "same-today-different-tomorrow", title: "Same today, different tomorrow", line: "Two worlds agree on every option that trades today. They disagree on an option that starts in a year." },
    { slug: "cap-hides-the-volatility", title: "A cap hides the volatility", line: "A capped rise hardly cares how high the volatility is. It cares a lot about the slope of the smile." },
  ],
  terms: [
    { id: "lookback-option", term: "Lookback option", meaning: "An option whose payoff uses the lowest or the highest price of its life, such as the right to buy at the lowest price." },
    { id: "forward-start-option", term: "Forward-start option", meaning: "An option that is paid for today and whose strike is set later, as a fixed share of the price on that later day." },
    { id: "cliquet", term: "Cliquet", meaning: "A row of forward-start options, one after the other. Each one locks in the rise of its own period, often with a cap. Also called a ratchet." },
    { id: "forward-smile", term: "Forward smile", meaning: "The smile that will hold on a later day, for options that start on that day. Today's option prices do not fix it." },
  ],
  formulas: [
    { name: "The right to buy at the lowest price", tex: "V = S - e^{-rT}\\,\\mathbb E^{\\mathbb Q}\\Bigl[\\min_{t \\le T} S_t\\Bigr]", says: "No dividends. The average of the minimum is S less the chances of a touch, added up over all levels below S." },
    { name: "Two options in one", tex: "\\mathbb E\\bigl[X_T - \\min_{t\\le T} X_t\\bigr] = 2\\,\\mathbb E\\bigl[\\max(X_T - X_0, 0)\\bigr]", says: "For a price X that is a Brownian motion without a trend: hindsight is worth two ordinary options at the money." },
    { name: "Option that starts later", tex: "V = S\\,\\mathbb E^{S}\\bigl[c_{t_1}(k)\\bigr]", says: "c is the price on day t₁ of a call with strike k, per unit of the share. The average is under the share measure. No dividends." },
    { name: "One piece of a ratchet", tex: "\\min\\bigl(\\max(R, 0), c\\bigr) = \\max(R, 0) - \\max(R - c, 0)", says: "The rise R of one period, never below 0 and never above the cap c, is a call spread that starts later." },
  ],
};
