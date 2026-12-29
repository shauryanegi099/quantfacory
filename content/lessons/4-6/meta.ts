import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "martingale-fan", title: "Freeze the path, see the futures", line: "Stop a fair price anywhere, let hundreds of futures burst out, and watch their average stay level." },
    { slug: "waiting-for-the-moment", title: "Waiting for a better moment", line: "Buy your ticket only when the chances look good. Then count how often you win over all evenings." },
    { slug: "rules-and-shapes", title: "A rule changes the shape", line: "Take profits early, cut losses, buy the fall: many shapes of risk, and one average." },
  ],
  terms: [
    { id: "martingale", term: "Martingale", meaning: "A fair game: given all that is known now, the average of the next value is the value of now." },
    { id: "submartingale", term: "Submartingale", meaning: "A game that favours you: given what is known, the next value is on average at least the value of now." },
    { id: "supermartingale", term: "Supermartingale", meaning: "A game against you: given what is known, the next value is on average at most the value of now." },
    { id: "fair-walk", term: "Fair random walk", meaning: "A walk whose independent steps have an average of 0." },
  ],
  formulas: [
    { name: "Martingale", tex: "\\mathbb E[M_{t+1} \\mid \\mathcal F_t] = M_t", says: "And M is adapted, with finite averages. It follows that E[M_t | F_s] = M_s for every s ≤ t." },
    { name: "Gain of a rule", tex: "G_n = \\sum_{t=0}^{n-1} H_t\\,(M_{t+1} - M_t), \\qquad \\mathbb E[G_n] = 0", says: "For a martingale M, stakes H that are known at time t and have an upper limit, and a fixed number of rounds." },
    { name: "Known part and fair part", tex: "X_t = X_0 + A_t + M_t, \\qquad A_{t+1} - A_t = \\mathbb E[X_{t+1} - X_t \\mid \\mathcal F_t]", says: "Every adapted process with finite averages splits in this way, and only in one way, if A starts at 0 and is known one step ahead." },
    { name: "Movement of a forecast", tex: "\\mathbb E\\Bigl[\\sum_{t}(M_{t+1} - M_t)^2\\Bigr] = p\\,(1-p)", says: "For the chance of an event that starts at p and ends at 0 or 1." },
    { name: "Fair price that cannot go below zero", tex: "\\mathbb P\\bigl(\\max_{t \\le n} M_t \\ge c\\bigr) \\le \\frac{M_0}{c}", says: "For a martingale with M ≥ 0 and a known start." },
  ],
};
