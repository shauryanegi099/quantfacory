import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "shared-days", title: "Rows that share days with the test", line: "Each bar is the time span of one label. Every bar that touches the test period has seen part of the answers." },
    { slug: "copy-the-neighbour", title: "Copying the neighbour", line: "On pure noise, the average of two neighbouring labels explains 95%. Move the neighbours away, and the skill is gone." },
    { slug: "memory-after-the-purge", title: "What memory leaves behind", line: "Past the last shared day, only the memory of the data can still leak. That is what an embargo is for." },
  ],
  terms: [
    { id: "cross-validation", term: "Cross-validation", meaning: "Cut the rows into parts. Each part is the test once, while the others train the model. The score is taken over all parts." },
    { id: "label", term: "Label", meaning: "The result that a model learns to forecast, such as the return over the next 20 days." },
    { id: "purging", term: "Purging", meaning: "Taking those rows out of the training data whose labels share time with a label of the test." },
    { id: "embargo", term: "Embargo", meaning: "Leaving out some more training rows right after the test period, because the data have memory." },
  ],
  formulas: [
    { name: "Which rows are purged", tex: "a - h + 1 \\;\\le\\; i \\;\\le\\; b + h - 1", says: "The test rows are a to b, and the label of row i uses the returns i + 1 to i + h. These rows leave the training data: h − 1 on each side, beside the test rows themselves." },
    { name: "Embargo", tex: "b + h \\;\\le\\; i \\;\\le\\; b + h + e - 1", says: "These e further rows leave the training data too. An embargo is needed only after the test." },
    { name: "Copying two neighbours", tex: "R^2 = 1 - \\frac1h", says: "The score of the average of the labels just before and just after, for labels over h ≥ 2 independent returns with equal variance. There is nothing to forecast in them." },
  ],
};
