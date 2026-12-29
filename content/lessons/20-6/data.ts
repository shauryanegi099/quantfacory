import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "k-means with two centres takes away 64% of the variance of your 500 monthly numbers. What does this show?",
      options: [
        { text: "There are two groups, because more than half is explained", why: "One bell curve without any groups gives 64% as well." },
        { text: "Nothing yet. One single hill gives the same number", correct: true, why: "For a normal distribution the share is $2/\\pi$, which is 64%. Two real groups must do better than that." },
        { text: "There must be more than two groups, because 36% is left", why: "Some variance always stays inside the groups. More centres lower it for any data." },
      ],
    },
    {
      question: "A model says: \"On 3 March the chance of a storm was 90%.\" It was computed in December from all days of the year. Which chance is this?",
      options: [
        { text: "The filtered one, because it is about 3 March", why: "What counts is the information and not the day it speaks about. In March nobody had the later days." },
        { text: "The smoothed one", correct: true, why: "It uses days after 3 March. On that day the filtered chance may have been 20%." },
        { text: "Both are the same for a day in the past", why: "They agree only on the last day of the data, where no future is left to use." },
      ],
    },
    {
      question: "A rule uses the smoothed mood of yesterday for the position of today. The returns are pure noise. What does the backtest show?",
      options: [
        { text: "A ratio near zero, because the rule waits a day", why: "The wait does not help. The label of yesterday was made with the return of today." },
        { text: "A small loss from trading back and forth", why: "Without costs, noise gives zero on average to an honest rule. This rule is not honest." },
        { text: "A high ratio, around 3", correct: true, why: "If today brings a gain, yesterday looks more like a rising day. The rule has seen the answer." },
      ],
    },
    {
      question: "The market was calm for weeks. Then it moves by 3 calm spreads in a day. Why does the filter say only 22%?",
      options: [
        { text: "Because storms begin rarely, on 1 calm day in 100", correct: true, why: "The move is 18 times more likely in a storm, but a storm was 65 times less likely than calm. Together that is 18 to 65." },
        { text: "Because the filter averages over the last weeks", why: "It does not average moves. It carries one chance forward and updates it each day." },
        { text: "Because it does not know the future", why: "True, but this is not the reason for the number. With storms on every second day it would say about 95% on the same information." },
      ],
    },
    {
      question: "What does a step of Baum-Welch promise?",
      options: [
        { text: "The best possible numbers after enough steps", why: "It climbs to a peak, and this may be a lower one. Several starts help." },
        { text: "A better forecast on new days", why: "It looks only at the data it learns from. New days are another question." },
        { text: "The likelihood of the data does not fall", correct: true, why: "This follows from Jensen's inequality. It says nothing about how high the peak is." },
      ],
    },
    {
      question: "The fitted model says that a storm ends with 15% ± 3% a day. The truth in the made-up market is 5%. What went wrong?",
      options: [
        { text: "Nothing, such misses happen by luck", why: "The miss is almost four standard errors. Luck hardly ever does this." },
        { text: "The shocks have fatter tails than the model allows, and single big days pass for storms", correct: true, why: "With normal shocks in the same cell the model finds about 5%. The standard error assumes that the model is right." },
        { text: "The model needs more rounds", why: "More rounds bring it closer to the peak of the likelihood. The peak itself is in the wrong place." },
      ],
    },
  ],
  cards: [
    { id: "20.6/one-hill", front: "k-means cuts one bell curve in two. How much of the variance is left inside the groups?", back: "$1 - 2/\\pi = 36\\%$. A fall by 64% is what you get from nothing." },
    { id: "20.6/forward", front: "One step of the forward pass, in words", back: "Let the night pass (times $P$), read the day (times the density of the reading in each state), divide by the sum. The divisors multiply to the likelihood." },
    { id: "20.6/two-chances", front: "Filtered and smoothed probability: what is the difference?", back: "The filtered one uses readings up to day $t$, the smoothed one all readings. $\\gamma_t = \\alpha_t\\,\\beta_t$. Only the first may enter a decision on day $t$." },
    { id: "20.6/delay", front: "Why does it not help to use the smoothed mood with a delay of one day?", back: "Yesterday's label was made with today's return and later ones. In pure noise such a rule shows a yearly ratio near 3." },
    { id: "20.6/baum-welch", front: "What does Baum-Welch do in one step?", back: "It computes the smoothed chances with the old numbers and counts with them as weights: new transition chances, averages and variances. The likelihood never falls." },
    { id: "20.6/roof", front: "When does the likelihood of a hidden Markov model grow without limit?", back: "When one state sits on a single day and its spread goes to zero. Set a lowest spread, and look for states with very few days." },
  ],
  model: {
    title: "Two hidden moods",
    decision: "How large a move to prepare for tomorrow.",
    equation: "\\alpha_t(j) = \\tfrac{1}{L_t}\\,f_j(y_t)\\sum_i \\alpha_{t-1}(i)\\,p_{ij}, \\qquad \\gamma_t(i) = \\alpha_t(i)\\,\\beta_t(i)",
    assumptions: "Two moods that come back unchanged (doubtful). No memory of how long a mood has lasted (doubtful). Normal, independent returns within a mood (false). Wild days come in spells (reasonable).",
    check: "The two passes equal the sum over all 1,024 paths of ten days. With equal rows they equal scikit-learn's mixture.",
    matters: "How different the moods are, and how long they last. Fat tails make storms look shorter than they are.",
    trust: "The filtered chance as a slow alarm for the size of moves.",
    doubt: "The labels, the averages of the moods, and every chart in which the moods were drawn with hindsight.",
  },
};
