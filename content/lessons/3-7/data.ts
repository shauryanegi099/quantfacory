import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "You have 9 delivery times. How is one resample made?",
      options: [
        { text: "Draw 9 of them, without putting any back", why: "Then every resample is the same nine numbers in another order, and the median never changes." },
        { text: "Draw 9 of them with replacement", correct: true, why: "The size must stay at 9, because the error bar depends on it. Putting the slips back lets some come up twice and others not at all." },
        { text: "Draw 10,000 of them with replacement", why: "10,000 is the number of *resamples*. A single sample of 10,000 slips would give a median that hardly moves, and an error bar that is far too short." },
      ],
    },
    {
      question: "You go from 1,000 to 1,000,000 resamples. What improves?",
      options: [
        { text: "The estimate itself", why: "It comes from the data, and those have not changed." },
        { text: "The error bar becomes shorter, by a factor of about 32", why: "The spread of the resampled estimates does not depend on how many there are. It is only measured more exactly." },
        { text: "Only the noise in the error bar", correct: true, why: "The error bar is itself a simulated number, off by about $1/\\sqrt{2B}$. Uncertainty from having few data stays as it is." },
      ],
    },
    {
      question: "Each day keeps most of the day before. You bootstrap the average by drawing single days. What do you get?",
      options: [
        { text: "An error bar that is much too short", correct: true, why: "Single draws cut the links, and the new series no longer wanders. In the animation only a third of the true error was found." },
        { text: "The right error bar, since the bootstrap needs no formula", why: "It needs no formula, but it does need independent pieces. Single linked days are not independent." },
        { text: "An error bar that is too long", why: "With days that resemble their neighbours, the average wanders more than independent days would. Missing that makes the bar short." },
      ],
    },
    {
      question: "Why do blocks of 125 days work badly with a record of 250 days?",
      options: [
        { text: "They cut too many links", why: "They cut hardly any. The longer the block, the fewer the seams." },
        { text: "Each new series has only two pieces, so all new series are alike", correct: true, why: "Two long pieces cover most of the record every time. The spread of the averages is then too small, and it changes a lot from record to record." },
        { text: "The computer needs too long", why: "The number of days to copy is the same for every block length." },
      ],
    },
    {
      question: "For which question is the ordinary bootstrap the wrong tool?",
      options: [
        { text: "The error of a median of 500 independent incomes", why: "That works well, if there are enough data near the median." },
        { text: "The error of a ratio of two averages", why: "A ratio is a smooth function of averages. This is where the bootstrap is at its best." },
        { text: "The largest loss to expect in the next ten years", correct: true, why: "No resample can hold a loss that is not in the data. In almost two resamples out of three the largest value is the same old one." },
      ],
    },
    {
      question: "You compare the Sharpe ratios of two funds over the same years. How do you draw?",
      options: [
        { text: "The same days for both funds in each round", correct: true, why: "The funds share the luck of the market, and it cancels in the difference only if both get the same days." },
        { text: "A separate set of days for each fund, to keep them independent", why: "They are not independent in reality. Making them so inflates the error of the difference, threefold in the animation." },
        { text: "It does not matter, because the averages come out the same", why: "The centre is the same, but the spread is not. And the spread is what you came for." },
      ],
    },
  ],
  cards: [
    { id: "3.7/idea", front: "Say the idea of the bootstrap in one sentence.", back: "Treat the sample as if it were the world, draw new samples from it, and see how much the estimate moves." },
    { id: "3.7/recipe", front: "How large is each resample, and how is it drawn?", back: "As large as the data, **with replacement**." },
    { id: "3.7/average", front: "What does the bootstrap give for the error of an average?", back: "$\\sqrt{\\tfrac1n\\sum(x_i-\\bar x)^2}\\,/\\sqrt n$, the usual formula with $n$ in place of $n-1$." },
    { id: "3.7/blocks", front: "Your days are linked. What do you draw?", back: "Whole **blocks** of neighbouring days: longer than the links, much shorter than the record." },
    { id: "3.7/weights", front: "Which weight does a pair of days at distance $\\ell$ keep with blocks of length $b$?", back: "$1-\\ell/b$. These are the Newey-West weights with $L = b-1$." },
    { id: "3.7/largest", front: "Why does the bootstrap fail for the largest value?", back: "It cannot show anything beyond the sample. It returns the same largest value in about 63% of the rounds." },
    { id: "3.7/pairs", front: "Two funds, one question: which is better? What must each round share?", back: "The same days for both. Shared luck then cancels in the difference." },
  ],
  model: {
    title: "Error bars by drawing from the data",
    decision: "Whether a number worked out from data is exact enough to act on, when no formula for its error is at hand.",
    equation: "\\mathrm{SE} \\approx \\text{spread of } T(x^*_1), \\dots, T(x^*_B),\\qquad x^*_r \\text{ drawn from the data with replacement}",
    assumptions: "The sample looks like the world it came from (doubtful for short samples). The pieces that are drawn are independent (false for single days with links, reasonable for long blocks).",
    check: "For an average the simulated error equals the exact one. In 20,000 made-up worlds the range holds the true average in about 93% of cases with 50 data points, and in only about 86% with 9.",
    matters: "What you draw. With linked days, single days find a third of the true error and blocks of 20 about four fifths.",
    trust: "Medians, ratios and differences from many independent pieces.",
    doubt: "Largest values, very short samples, and series whose links last longer than a block.",
  },
};
