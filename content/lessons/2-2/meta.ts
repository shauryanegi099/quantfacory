import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "rain-and-late-buses", title: "Look only at the late mornings", line: "200 mornings sort themselves by rain, and then the ones that do not count disappear." },
    { slug: "bayes-areas", title: "Bayes as areas", line: "Keep the part of a square that fits what you saw, and stretch it back to full size." },
    { slug: "belief-each-day", title: "How long until you believe it?", line: "Real strategies and lucky ones, with the belief in each updated every day." },
  ],
  terms: [
    { id: "conditional-probability", term: "Conditional probability", meaning: "The probability of A once you know that B has happened. Written P(A | B): of all the cases where B holds, the share where A holds too." },
    { id: "independent", term: "Independent events", meaning: "Events where knowing one does not change the probability of the other. Then the chance of both is the product of the two chances." },
    { id: "bayes-rule", term: "Bayes' rule", meaning: "The rule that turns P(evidence | claim) into P(claim | evidence). It needs the probability of the claim before the evidence." },
    { id: "prior", term: "Prior", meaning: "Your probability for a claim before you see the new evidence." },
    { id: "posterior", term: "Posterior", meaning: "Your probability for a claim after the evidence. It is the prior for the next piece of evidence." },
    { id: "false-alarm", term: "False alarm rate", meaning: "How often a test is positive when there is nothing to find. Also called the false positive rate." },
    { id: "power", term: "Power", meaning: "How often a test is positive when there is something to find. Also called the hit rate." },
    { id: "odds", term: "Odds", meaning: "The probability of a claim divided by the probability that it is false. A probability of 20% is odds of 1 to 4." },
    { id: "edge", term: "Edge", meaning: "A real advantage that makes money on average, as opposed to a lucky result." },
    { id: "backtest", term: "Backtest", meaning: "Running a trading rule on past data to see how it would have done." },
  ],
  formulas: [
    { name: "Conditional probability", tex: "\\mathbb P(A\\mid B) = \\frac{\\mathbb P(A\\cap B)}{\\mathbb P(B)}, \\qquad \\mathbb P(B) > 0", says: "Of all the cases where B holds, the share where A holds too." },
    { name: "Bayes' rule", tex: "\\mathbb P(H\\mid E) = \\frac{\\mathbb P(E\\mid H)\\,\\mathbb P(H)}{\\mathbb P(E\\mid H)\\,\\mathbb P(H) + \\mathbb P(E\\mid H^c)\\,\\mathbb P(H^c)}", says: "True positives over all positives." },
    { name: "Bayes with odds", tex: "\\frac{\\mathbb P(H\\mid E)}{\\mathbb P(H^c\\mid E)} = \\frac{\\mathbb P(H)}{\\mathbb P(H^c)} \\times \\frac{\\mathbb P(E\\mid H)}{\\mathbb P(E\\mid H^c)}", says: "Odds before, times how much better the claim explains the evidence." },
    { name: "Independence", tex: "\\mathbb P(A\\cap B) = \\mathbb P(A)\\,\\mathbb P(B)", says: "Multiply only when one event says nothing about the other." },
  ],
};
