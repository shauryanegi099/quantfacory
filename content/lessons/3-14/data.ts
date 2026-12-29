import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "What are the two lines of a state-space model?",
      options: [
        { text: "How the readings move from day to day, and how large their average is", why: "The readings do not follow a rule of their own. They come from the hidden state plus an error." },
        { text: "How the hidden state moves, and how a reading of it comes about", correct: true, why: "One line for the thing you want to know, one for what you see. Everything else follows from these two." },
        { text: "The belief before a reading and the belief after it", why: "These are the two steps of the filter. The model comes first and says nothing about beliefs." },
      ],
    },
    {
      question: "The scale is replaced by an exact one, with an error of nearly 0. What happens to the gain?",
      options: [
        { text: "It goes to 1: believe the reading", correct: true, why: "$K = P^-/(P^- + r^2)$, and $r^2$ is nearly 0. The old belief is no longer needed." },
        { text: "It goes to 0: the belief is already good", why: "It goes to 0 when the belief is much more certain than the reading. Here it is the other way round." },
        { text: "It stays the same, because the hive moves as before", why: "The gain depends on both noises, that of the hive and that of the scale." },
      ],
    },
    {
      question: "The hidden level never moves ($q = 0$), and at the start you know nothing. What does the filter compute?",
      options: [
        { text: "The last reading", why: "That would be right if the scale had no error." },
        { text: "An average that forgets old readings", why: "Forgetting is right only for a level that moves. Here the first reading is as good as the last." },
        { text: "The plain average of all readings so far", correct: true, why: "The gains are 1, 1/2, 1/3 and so on. That is the running average, and the belief becomes narrower for ever." },
      ],
    },
    {
      question: "The noises are not normal, but their variances are known and they are uncorrelated. What is still true about the Kalman filter?",
      options: [
        { text: "No other rule has a smaller mean squared error", why: "That needs the normal distribution. With rare large jumps, for example, a rule that treats small and large surprises differently can be better." },
        { text: "It has the smallest mean squared error among all rules that are linear in the readings", correct: true, why: "The error of a linear rule depends on variances and covariances only, and these are the same as in the normal case." },
        { text: "Its 95% band still holds the truth on 95% of days", why: "The variance is right, but 1.96 standard deviations belong to the normal distribution." },
      ],
    },
    {
      question: "You run the filter on a history of ten years and draw a beautiful line with a smoother, which uses later readings as well. May a backtest trade on that line?",
      options: [
        { text: "No, on each day it knows readings from the future", correct: true, why: "Only the filtered belief before the day's reading was available at the time." },
        { text: "Yes, because it is closer to the truth", why: "It is closer because it looks ahead. Nobody could have traded on it." },
        { text: "Yes, if the noises were learned from the first year only", why: "That is needed too. But the line itself still uses later readings." },
      ],
    },
  ],
  cards: [
    { id: "3.14/model", front: "Write down a state-space model in one dimension.", back: "$x_t = a\\,x_{t-1} + w_t$ (hidden, noise variance $q^2$) and $y_t = h_t\\,x_t + v_t$ (seen, noise variance $r^2$)." },
    { id: "3.14/predict", front: "What happens to a belief $(m, P)$ in the prediction step?", back: "$m^- = a\\,m$ and $P^- = a^2P + q^2$. It becomes less certain, because the state moves." },
    { id: "3.14/gain", front: "Kalman gain and update in one dimension?", back: "$K = \\dfrac{hP^-}{h^2P^- + r^2}$, then $m = m^- + K(y - hm^-)$ and $P = (1 - Kh)P^-$." },
    { id: "3.14/long", front: "Random level: where does the gain settle, and what is the filter then?", back: "At $K = \\frac{P^-}{P^- + r^2}$ with $P^- = \\frac12(q^2 + \\sqrt{q^4 + 4q^2r^2})$. The belief is then an exponentially weighted average of the readings." },
    { id: "3.14/best", front: "When is the Kalman filter the best of all rules, and when only the best linear one?", back: "Best of all (mean squared error) if start and noises are independent and **normal**, with known variances. If they are only uncorrelated with known variances: best among linear rules." },
    { id: "3.14/check", front: "How do you test a Kalman filter on data?", back: "Divide each surprise by its own spread. The results should have variance 1 and no link from day to day. A positive link means that the gain is too low." },
  ],
  model: {
    title: "Kalman filter for a moving level or ratio",
    decision: "How much of an index to sell tomorrow against a share whose link to it changes.",
    equation: "K = \\frac{hP^-}{h^2P^- + r^2}, \\qquad m = m^- + K(y - hm^-), \\qquad P = (1-Kh)P^-",
    assumptions: "The ratio changes in small independent steps (doubtful). The noises have constant, known variances (false, they are learned and they change). Normal noises (doubtful, without them the filter is only the best linear rule).",
    check: "The belief of every day equals the one from a single large covariance matrix, to ten digits.",
    matters: "The size of the assumed daily move against the size of the noise. Only their ratio sets the gain.",
    trust: "The belief when small steps are a fair picture, and the order of the weights: more for days with large index moves.",
    doubt: "The band, and the first weeks after a sudden break.",
  },
};
