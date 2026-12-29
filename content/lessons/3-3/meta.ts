import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "ranges-that-miss", title: "What a 95% range promises", line: "Survey after survey draws its bar. Count how many hold the truth, and how many the next average." },
    { slug: "tests-of-nothing", title: "Twenty tests of nothing", line: "Useless displays on twenty streets, and town after town that tests them all." },
    { slug: "a-real-edge", title: "A real edge, tested on a short record", line: "A strategy that works, five years of returns, and thousands of tests that look for it." },
  ],
  terms: [
    { id: "null-hypothesis", term: "Null hypothesis", meaning: "The claim that a test puts on trial, usually that nothing happened. The test asks how surprising the data would be if it were true." },
    { id: "p-value", term: "p-value", meaning: "The chance of a result at least as far out as yours, if the claim under test were true. It is not the chance that the claim is true." },
    { id: "significant", term: "Significant", meaning: "Said of a result whose p-value is below a limit chosen in advance, often 5%. It does not mean large or important." },
    { id: "bonferroni", term: "Bonferroni correction", meaning: "With m tests, demand a p-value below 5% divided by m. The chance of any false alarm is then at most 5%, however the tests are linked." },
    { id: "false-discovery-rate", term: "False discovery rate", meaning: "The average share of the reported finds that are false. The Benjamini-Hochberg rule keeps it below a limit you choose." },
  ],
  formulas: [
    { name: "95% confidence interval", tex: "\\hat\\theta \\pm 1.96\\,\\mathrm{SE}(\\hat\\theta)", says: "For an estimate that is close to normal, with an honest standard error. The rule holds the truth in 95% of samples." },
    { name: "z and the two-sided p-value", tex: "z = \\frac{\\hat\\theta - \\theta_0}{\\mathrm{SE}(\\hat\\theta)}, \\qquad p = 2\\,\\bigl(1 - \\Phi(|z|)\\bigr)", says: "How many standard errors the estimate lies from the claim, and how often luck alone goes at least as far." },
    { name: "Power of a two-sided test at 5%", tex: "\\Phi(\\delta - 1.96) + \\Phi(-\\delta - 1.96), \\qquad \\delta = \\frac{\\theta}{\\mathrm{SE}}", says: "The chance of finding a real effect. It reaches 80% when the effect is 2.8 standard errors large." },
    { name: "Any false alarm in m independent tests", tex: "1 - (1-\\alpha)^m \\;\\le\\; m\\,\\alpha", says: "At 5% and 20 tests of nothing it is 64%. Testing each at α/m brings it back to at most α." },
  ],
};
