import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "arrival-updates", title: "The arrival time keeps changing", line: "Hundreds of estimates jump about as news comes in. Their average stays where it was." },
    { slug: "fair-price-now", title: "The fair price now", line: "A cone of possible futures shrinks day by day, and the price of a claim follows it." },
    { slug: "one-day-too-early", title: "One day too early", line: "A rule that peeks at today's close makes a fortune out of pure noise. Move it back a day and the fortune is gone." },
  ],
  terms: [
    { id: "conditional-expectation", term: "Conditional expectation", meaning: "The average over all outcomes that are still possible, given what you know. When the news changes, it changes." },
    { id: "tower-property", term: "Tower property", meaning: "The average of updated averages is the first average. You cannot expect your own best guess to move in one direction." },
    { id: "conditional-variance", term: "Conditional variance", meaning: "The variance that is still open once you know something." },
    { id: "total-variance", term: "Law of total variance", meaning: "Total variance is the average variance still open plus the variance of the updated guesses." },
    { id: "claim", term: "Claim", meaning: "A contract that pays an amount that depends on something not yet known, such as a price on a later day." },
    { id: "look-ahead", term: "Look-ahead", meaning: "The mistake of letting a test use information that was not yet known at the time. Its results are far too good." },
  ],
  formulas: [
    { name: "Conditional expectation", tex: "\\mathbb E[X \\mid Y = y] = \\sum_x x\\;\\mathbb P(X = x \\mid Y = y)", says: "Average over the outcomes that fit what you know." },
    { name: "Tower property", tex: "\\mathbb E\\bigl[\\,\\mathbb E[X \\mid Y]\\,\\bigr] = \\mathbb E[X]", says: "The average of the updated guesses is the first guess." },
    { name: "Known things come out", tex: "\\mathbb E[\\,h(Y)\\,X \\mid Y\\,] = h(Y)\\;\\mathbb E[X \\mid Y]", says: "Once Y is known, h(Y) is a plain number." },
    { name: "Total variance", tex: "\\operatorname{Var}(X) = \\mathbb E[\\operatorname{Var}(X \\mid Y)] + \\operatorname{Var}(\\mathbb E[X \\mid Y])", says: "Still open, plus already known." },
  ],
};
