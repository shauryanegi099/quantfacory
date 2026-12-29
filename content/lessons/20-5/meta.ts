import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "answer-in-the-average", title: "The answer inside the average", line: "An average that contains the row's own result knows a part of it, however harmless the average looks." },
    { slug: "first-wall", title: "The first wall that is reached", line: "Labels that end when a wall is reached last longer than you expect, and each one has its own last day." },
    { slug: "rewritten-prices", title: "A price list that knows the winners", line: "Later splits are worked into old prices. So a low old price tells you who did well afterwards." },
  ],
  terms: [
    { id: "feature", term: "Feature", meaning: "An input that a model may use for a forecast. For each row it must be known at the moment of the decision." },
    { id: "leakage", term: "Leakage", meaning: "Something in the training or the features that would not be known at the moment of the forecast. The score in the test is then better than it will be in use." },
    { id: "triple-barrier", term: "Triple-barrier label", meaning: "A label that says which came first: a gain of a set size, a loss of a set size, or the end of a time limit." },
  ],
  formulas: [
    { name: "The own answer in an average", tex: "\\operatorname{corr}(\\bar y, y_i) = \\frac{1}{\\sqrt k}", says: "For k uncorrelated results with equal variance. Without the row's own result the correlation is zero." },
    { name: "A price in an adjusted file", tex: "A_t = P_t\\,\\frac{C_t}{C_T}", says: "P is the price paid on day t. C at t counts the shares that one share of the first day has become by day t, and T is the last day of the file. So the splits after day t are in the old price too." },
    { name: "Average wait for one of two walls", tex: "E[\\tau] = w^2", says: "For a walk with fair steps of one, starting in the middle between walls at w and −w, without a time limit." },
  ],
};
