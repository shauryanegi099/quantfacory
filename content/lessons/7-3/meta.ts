import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "any-rule-zero", title: "Any rule, average zero", line: "Change the rule and the fan of gains changes its width and shape. Its average stays where it is." },
    { slug: "what-survives", title: "What survives the average", line: "Sixty-four products, averaged over more and more paths. Only the diagonal is left." },
    { slug: "always-wins-late", title: "The rule that always wins in the end", line: "Nearly eight traders in ten are up by one. The average of all is still zero, because of the others." },
  ],
  terms: [
    { id: "ito-isometry", term: "Itô isometry", meaning: "The average squared gain equals the average of the squared position, added up over time." },
    { id: "square-integrable", term: "Square-integrable", meaning: "The average of the square is finite. For a position held over time: the average of its square, added up over time, is finite." },
  ],
  formulas: [
    { name: "Martingale property", tex: "\\mathbb E\\Bigl[\\int_0^t H\\,dB \\;\\Big|\\; \\text{past up to } s\\Bigr] = \\int_0^s H\\,dB", says: "No rule that uses only the past, with a finite average squared position over time, has an expected gain on a price without direction." },
    { name: "Itô isometry", tex: "\\mathbb E\\Bigl[\\Bigl(\\int_0^T H\\,dB\\Bigr)^2\\Bigr] = \\mathbb E\\int_0^T H_t^2\\,dt", says: "The variance of the gain is the average squared position, added up over time." },
    { name: "Covariance of two gains", tex: "\\mathbb E\\Bigl[\\int_0^T G\\,dB\\int_0^T H\\,dB\\Bigr] = \\mathbb E\\int_0^T G_tH_t\\,dt", says: "Two strategies on one price share risk where they hold positions at the same time." },
    { name: "A plan fixed in advance", tex: "\\int_0^T h(t)\\,dB_t \\sim N\\Bigl(0, \\int_0^T h(t)^2\\,dt\\Bigr)", says: "If the position does not depend on chance, the gain is normal. If it does, only mean and variance are certain." },
  ],
};
