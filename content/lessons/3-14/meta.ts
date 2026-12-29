import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "hive-on-a-scale", title: "A beehive on a swinging scale", line: "The weight moves, the scale errs, and a good belief takes a quarter of every surprise." },
    { slug: "predict-weigh-update", title: "Predict, weigh, update", line: "Three evenings, step by step: the belief widens, meets a reading, and comes out narrower." },
    { slug: "chasing-a-ratio", title: "Chasing a hedge ratio", line: "A ratio wanders. The filter learns most on the days when the index moves." },
  ],
  terms: [
    { id: "state-space-model", term: "State-space model", meaning: "A model in two lines: how a hidden quantity moves, and how a reading of it comes about." },
    { id: "hidden-state", term: "Hidden state", meaning: "The quantity you want to know and never see directly, such as a true level or a true hedge ratio." },
    { id: "kalman-filter", term: "Kalman filter", meaning: "A rule that keeps a belief about a hidden state up to date: predict, compare with the reading, move by a share of the surprise." },
    { id: "kalman-gain", term: "Kalman gain", meaning: "The factor between a surprise and the change of the belief. It is large if the belief is uncertain and the reading exact." },
    { id: "innovation", term: "Surprise (innovation)", meaning: "The reading less what was expected just before it." },
    { id: "smoother", term: "Smoother", meaning: "An estimate of a past hidden state that also uses later readings. It is better than the filter, and of no use for decisions in real time." },
  ],
  formulas: [
    { name: "Model", tex: "x_t = a\\,x_{t-1} + w_t, \\qquad y_t = h_t\\,x_t + v_t", says: "The hidden state x moves with noise of variance q², the reading y has an error of variance r²." },
    { name: "Predict", tex: "m^- = a\\,m, \\qquad P^- = a^2 P + q^2", says: "The belief moves with the state and becomes less certain." },
    { name: "Gain", tex: "K = \\frac{h\\,P^-}{h^2 P^- + r^2}", says: "How far to move for each unit of surprise." },
    { name: "Update", tex: "m = m^- + K\\,(y - h\\,m^-), \\qquad P = (1 - K h)\\,P^-", says: "Move towards the reading, and become more certain." },
    { name: "Random level in the long run", tex: "P^- = \\tfrac12\\bigl(q^2 + \\sqrt{q^4 + 4q^2r^2}\\bigr), \\qquad K = \\frac{P^-}{P^- + r^2}", says: "For a = h = 1 and q > 0 the gain settles here. Then the filter is an exponentially weighted average." },
  ],
};
