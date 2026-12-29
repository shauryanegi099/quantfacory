import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "place-before-the-theatre", title: "A place before the theatre", line: "Take this free parking place, or drive on? The answer comes from the end, or from many evenings." },
    { slug: "sixty-years-of-practice", title: "Sixty years of practice", line: "Four learners sell the same position thousands of times. Whether they learn depends on what they are shown." },
    { slug: "wrong-teacher", title: "The best pupil of a wrong teacher", line: "A perfect rule for a simulator meets the real market. One error in the simulator is harmless, another is not." },
  ],
  terms: [
    { id: "decision-problem", term: "Decision problem", meaning: "States, actions, costs, and the chance of each next state. The next state may depend on the past only through the present state and action. Also called Markov decision process." },
    { id: "bellman-equation", term: "Bellman equation", meaning: "The value of a state is the smallest sum of the cost now and the average value of the next state." },
    { id: "action-value", term: "Action value (Q)", meaning: "Average cost of taking one action now and acting in the best way afterwards. The best action has the smallest one." },
    { id: "q-learning", term: "Q-learning", meaning: "Learning action values from tries: after each step the old note moves a little towards the cost just seen plus the best note of the next state." },
    { id: "exploration", term: "Exploration", meaning: "Sometimes taking an action that does not look best, in order to learn what it brings." },
    { id: "reinforcement-learning", term: "Reinforcement learning", meaning: "Finding a good policy from the costs or rewards of tried actions, without knowing the chances in advance." },
  ],
  formulas: [
    { name: "Bellman equation", tex: "V_i(s) = \\min_a\\Bigl\\{c_i(s,a) + \\mathbb E\\bigl[V_{i+1}(s')\\mid s,a\\bigr]\\Bigr\\}", says: "For finitely many days, states and actions. Start with the last day and go back. The action that gives the minimum is best." },
    { name: "Q-learning", tex: "Q(s,a) \\leftarrow (1-\\alpha)\\,Q(s,a) + \\alpha\\Bigl[C + \\min_{a'}Q(s',a')\\Bigr]", says: "C is the cost just seen, s′ the next state and α a weight that falls with the number of tries." },
    { name: "Tries for one decision", tex: "n \\approx \\Bigl(\\frac{s}{\\Delta}\\Bigr)^2", says: "So many tries make the error of an average as small as the gap Δ. s is the spread of one bill." },
    { name: "Best sale if every day is alike", tex: "a = \\frac{r+p}{\\eta+r+p}\\,x, \\qquad p' = \\frac{\\eta\\,(r+p)}{\\eta+r+p}", says: "Impact η a², overnight risk r(x − a)², and p x² is the value one day later. On the last day p = η. Parts of lots are allowed." },
  ],
};
