import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "there-and-back", title: "Up 10%, down 10%", line: "Equal moves up and down, and the money still drains away." },
    { slug: "compounding", title: "Interest on interest", line: "Pay interest more and more often, and the end value settles on e." },
    { slug: "two-returns", title: "Two ways to count one move", line: "Simple and log returns agree for a day and part company in a crash." },
  ],
  terms: [
    { id: "simple-return", term: "Simple return", meaning: "The change in a price as a share of where it started. From 100 to 110 is a simple return of 10%." },
    { id: "log-return", term: "Log return", meaning: "The natural logarithm of the new price over the old one. Log returns add up over time." },
    { id: "compounding", term: "Compounding", meaning: "Earning a return on earlier returns, because each one is a share of what you hold by then." },
    { id: "natural-logarithm", term: "Natural logarithm", meaning: "The power to which e = 2.718… must be raised to give a number. It turns multiplying into adding." },
    { id: "geometric-mean", term: "Geometric average return", meaning: "The one steady return that would have led to the same end value as the returns that happened." },
    { id: "leveraged-fund", term: "Leveraged fund", meaning: "A fund that aims to return a multiple, such as three times, of what an index does each day." },
  ],
  formulas: [
    { name: "Simple and log return", tex: "R_t = \\frac{P_t}{P_{t-1}} - 1, \\qquad r_t = \\log\\frac{P_t}{P_{t-1}} = \\log(1+R_t)", says: "Two ways to count the same move. They agree for small moves." },
    { name: "Log returns add up over time", tex: "\\log\\frac{P_T}{P_0} = r_1 + r_2 + \\cdots + r_T", says: "Everything between the first and the last price cancels." },
    { name: "Simple returns add up across holdings", tex: "R_{\\text{portfolio}} = \\sum_i w_i R_i", says: "The weights are shares of the money at the start of the period." },
    { name: "Continuous compounding", tex: "\\lim_{n\\to\\infty}\\left(1+\\frac rn\\right)^{n} = e^{r}", says: "Interest paid at every instant. True for every rate r." },
  ],
};
